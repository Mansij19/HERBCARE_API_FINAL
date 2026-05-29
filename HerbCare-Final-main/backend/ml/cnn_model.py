# ============================================================
# ml/cnn_model.py — CNN Plant Disease Classifier
# Architecture: MobileNetV2 (ImageNet pretrained) + custom head
# Dataset: HerbCare / PlantVillage-compatible disease classes
# Falls back gracefully to mock predictions if TensorFlow is
# not installed — no crashes, just realistic demo results.
# ============================================================

import os
import io
import random
import json
import numpy as np
from PIL import Image
from pathlib import Path
from typing import Tuple, Dict, Any, Optional, List

from utils.logger import logger
from config import settings, PLANT_DISEASE_CLASSES, parse_disease_class

# ------------- TensorFlow availability check -----------------
try:
    import tensorflow as tf
    _TF_AVAILABLE = True
    
    # Enable memory growth to prevent OOM API crashes
    gpus = tf.config.list_physical_devices('GPU')
    if gpus:
        try:
            for gpu in gpus:
                tf.config.experimental.set_memory_growth(gpu, True)
            logger.info("TensorFlow GPU memory growth enabled.")
        except RuntimeError as e:
            logger.warning(f"TF Memory growth error: {e}")

    logger.info("TensorFlow detected. CNN classification enabled.")
except ImportError:
    tf = None
    _TF_AVAILABLE = False
    # Only log once that we are in simulation mode
    logger.info("CNN running in simulation mode.")

_model = None   # Cached loaded model
_model_path = None
_active_classes = None
_input_size = (224, 224)
_preprocessing_mode = "mobilenet_v2"


def _project_root() -> Path:
    return Path(__file__).resolve().parents[1]


def _resolve_model_path(model_path: Optional[str] = None) -> str:
    """Find the HerbCare CNN model without relying on one exact filename casing."""
    if model_path:
        candidates = [Path(model_path)]
    else:
        root = _project_root()
        candidates = [
            Path(settings.cnn_model_path),
            root / settings.cnn_model_path,
            root / "data" / "saved_models" / "Herb_Care_Model.h5",
            root / "data" / "saved_models" / "Herb_Care_model.h5",
            root / "Herb_Care_Model.h5",
            root / "Herb_Care_model.h5",
        ]

    for candidate in candidates:
        if candidate.exists():
            return str(candidate)

    return str(candidates[0])


def _load_label_file(model_path: str) -> Optional[List[str]]:
    """Load labels from a sidecar file if one is supplied with the model."""
    path = Path(model_path)
    candidates = [
        path.with_suffix(".labels.json"),
        path.with_suffix(".classes.json"),
        path.with_suffix(".labels.txt"),
        path.with_suffix(".classes.txt"),
        path.parent / "labels.json",
        path.parent / "classes.json",
        path.parent / "labels.txt",
        path.parent / "classes.txt",
    ]

    for candidate in candidates:
        if not candidate.exists():
            continue
        try:
            if candidate.suffix.lower() == ".json":
                data = json.loads(candidate.read_text(encoding="utf-8"))
                if isinstance(data, dict):
                    data = data.get("classes") or data.get("labels") or data
                    if isinstance(data, dict):
                        data = [label for _, label in sorted(data.items(), key=lambda item: int(item[0]))]
                labels = [str(label) for label in data]
            else:
                labels = [
                    line.strip()
                    for line in candidate.read_text(encoding="utf-8").splitlines()
                    if line.strip()
                ]
            if labels:
                logger.info(f"Loaded CNN class labels from {candidate}")
                return labels
        except Exception as e:
            logger.warning(f"Could not read CNN labels from {candidate}: {e}")

    return None


def _infer_output_count(model: Any) -> int:
    output_shape = getattr(model, "output_shape", None)
    if isinstance(output_shape, list):
        output_shape = output_shape[0]
    if output_shape and output_shape[-1]:
        return int(output_shape[-1])

    last_layer = getattr(model, "layers", [None])[-1]
    units = getattr(last_layer, "units", None)
    if units:
        return int(units)

    return len(PLANT_DISEASE_CLASSES)


def _infer_input_size(model: Any) -> Tuple[int, int]:
    input_shape = getattr(model, "input_shape", None)
    if isinstance(input_shape, list):
        input_shape = input_shape[0]
    if input_shape and len(input_shape) >= 4 and input_shape[1] and input_shape[2]:
        return int(input_shape[1]), int(input_shape[2])
    return (224, 224)


def _infer_preprocessing_mode(model: Any) -> str:
    configured = (settings.cnn_preprocessing or "auto").lower()
    if configured != "auto":
        return configured

    layer_names = " ".join(
        getattr(layer, "name", "").lower()
        for layer in getattr(model, "layers", [])
    )
    if "rescaling" in layer_names or "normalization" in layer_names:
        return "raw"
    if "mobilenet" in layer_names:
        return "mobilenet_v2"
    return "rescale_0_1"


def _metadata_from_h5(model_path: str) -> Dict[str, Any]:
    """Read basic Keras H5 metadata when TensorFlow is unavailable."""
    metadata = {"input_size": (224, 224), "output_count": len(PLANT_DISEASE_CLASSES), "has_mobilenet": False}
    try:
        import h5py

        with h5py.File(model_path, "r") as h5_file:
            config = h5_file.attrs.get("model_config")
            if isinstance(config, bytes):
                config = config.decode("utf-8")
            if not config:
                return metadata

            data = json.loads(config)
            dense_units = []
            input_shapes = []
            layer_names = []

            def walk(value):
                if isinstance(value, dict):
                    class_name = value.get("class_name")
                    config_data = value.get("config", {})
                    if isinstance(config_data, dict):
                        layer_names.append(str(config_data.get("name", "")))
                        if class_name == "Dense" and config_data.get("units"):
                            dense_units.append(int(config_data["units"]))
                        shape = config_data.get("batch_shape") or config_data.get("batch_input_shape")
                        if shape:
                            input_shapes.append(shape)
                    for child in value.values():
                        walk(child)
                elif isinstance(value, list):
                    for child in value:
                        walk(child)

            walk(data)
            if dense_units:
                metadata["output_count"] = dense_units[-1]
            for shape in input_shapes:
                if len(shape) >= 4 and shape[1] and shape[2]:
                    metadata["input_size"] = (int(shape[1]), int(shape[2]))
                    break
            metadata["has_mobilenet"] = any("mobilenet" in name.lower() for name in layer_names)
    except Exception as e:
        logger.warning(f"Could not inspect CNN H5 metadata at {model_path}: {e}")
    return metadata


def _labels_for_model(model: Any, model_path: str) -> List[str]:
    output_count = _infer_output_count(model)
    return _labels_for_count(output_count, model_path)


def _labels_for_count(output_count: int, model_path: str) -> List[str]:
    labels = _load_label_file(model_path)

    if labels and len(labels) == output_count:
        return labels
    if labels:
        logger.warning(
            f"Ignoring {len(labels)} CNN labels because model outputs {output_count} classes."
        )

    if output_count <= len(PLANT_DISEASE_CLASSES):
        if output_count != len(PLANT_DISEASE_CLASSES):
            logger.warning(
                f"No sidecar labels found. Using first {output_count} labels from "
                "PLANT_DISEASE_CLASSES to match the loaded model output."
            )
        return PLANT_DISEASE_CLASSES[:output_count]

    logger.warning(
        f"Model outputs {output_count} classes but only {len(PLANT_DISEASE_CLASSES)} "
        "labels are configured. Unknown labels will be generated."
    )
    labels = list(PLANT_DISEASE_CLASSES)
    labels.extend(f"Unknown_Plant___class_{i}" for i in range(len(labels), output_count))
    return labels


# ============================================================
# Model loading
# ============================================================

def load_model(model_path: Optional[str] = None) -> Any:
    """
    Load the saved CNN model from disk.
    Falls back to an untrained MobileNetV2 architecture if no saved
    model exists, or to a pure mock object if TensorFlow is missing.
    """
    global _model, _model_path, _active_classes, _input_size, _preprocessing_mode
    if _model is not None:
        return _model

    if not _TF_AVAILABLE:
        path = _resolve_model_path(model_path)
        metadata = _metadata_from_h5(path) if os.path.exists(path) else {}
        _model = MockCNNModel()
        _model_path = path if os.path.exists(path) else None
        _input_size = metadata.get("input_size", (224, 224))
        _preprocessing_mode = (
            "mobilenet_v2" if metadata.get("has_mobilenet") else "rescale_0_1"
        )
        _active_classes = _labels_for_count(
            metadata.get("output_count", len(PLANT_DISEASE_CLASSES)),
            path,
        )
        return _model

    path = _resolve_model_path(model_path)

    if os.path.exists(path):
        logger.info(f"Loading CNN model from {path}")
        try:
            _model = tf.keras.models.load_model(path, compile=False)
            _model_path = path
            _input_size = _infer_input_size(_model)
            _preprocessing_mode = _infer_preprocessing_mode(_model)
            _active_classes = _labels_for_model(_model, path)
            logger.info("CNN model loaded successfully.")
            logger.info(
                f"CNN metadata: input_size={_input_size}, "
                f"classes={len(_active_classes)}, preprocessing={_preprocessing_mode}"
            )
        except Exception as e:
            logger.error(f"Failed to load CNN model from {path}: {e}")
            logger.warning("Falling back to untrained MobileNetV2 architecture.")
            _model = _build_model(num_classes=len(PLANT_DISEASE_CLASSES))
            _model_path = None
            _input_size = _infer_input_size(_model)
            _preprocessing_mode = _infer_preprocessing_mode(_model)
            _active_classes = PLANT_DISEASE_CLASSES
    else:
        logger.warning(
            f"CNN model not found at {path}. "
            "Building untrained MobileNetV2 architecture. "
            "Run ml/train_cnn.py to train and save the real model."
        )
        _model = _build_model(num_classes=len(PLANT_DISEASE_CLASSES))
        _model_path = None
        _input_size = _infer_input_size(_model)
        _preprocessing_mode = _infer_preprocessing_mode(_model)
        _active_classes = PLANT_DISEASE_CLASSES

    return _model


def get_class_labels(model=None) -> List[str]:
    """Return the class labels that match the currently loaded CNN model."""
    if model is None and _model is None:
        load_model()
    return list(_active_classes or PLANT_DISEASE_CLASSES)


def get_model_metadata(model=None) -> Dict[str, Any]:
    """Expose CNN metadata for API diagnostics and frontend compatibility."""
    if model is None and _model is None:
        load_model()
    return {
        "model_path": _model_path,
        "input_size": list(_input_size),
        "preprocessing": _preprocessing_mode,
        "classes": len(_active_classes or PLANT_DISEASE_CLASSES),
    }


# ============================================================
# Mock model — works without TensorFlow
# ============================================================

class MockCNNModel:
    """
    Lightweight fallback that mimics the Keras model interface.
    It does not pretend to know the exact plant class. The real
    HerbCare model should be used whenever TensorFlow can run.
    """

    def predict(self, img_array: np.ndarray, verbose=0) -> np.ndarray:
        n = len(_active_classes or PLANT_DISEASE_CLASSES)
        probs = np.full(n, 1.0 / max(n, 1), dtype=np.float32)
        return np.array([probs], dtype=np.float32)


def _fallback_visual_health(image: Image.Image) -> Dict[str, Any]:
    """
    Basic computer-vision fallback used only when TensorFlow cannot run.
    It catches obvious unhealthy leaves without fabricating a plant class.
    """
    rgb = image.convert("RGB").resize((224, 224), Image.LANCZOS)
    arr = np.asarray(rgb, dtype=np.float32)
    r, g, b = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2]

    green_mask = (g > r * 1.08) & (g > b * 1.08) & (g > 35)
    non_white = np.mean(arr, axis=2) < 245
    leaf_mask = green_mask | (non_white & (g > 45))
    leaf_pixels = int(leaf_mask.sum())

    plant_type = _fallback_plant_name(arr, leaf_mask)

    if leaf_pixels < 200:
        return {
            "plant_type": plant_type,
            "disease_name": "Unable to detect leaf",
            "is_healthy": False,
            "confidence": 0.0,
            "confidence_pct": 0.0,
            "predicted_class": "Unknown_Plant___unable_to_detect_leaf",
            "status": "Unable to detect leaf",
            "top3": [],
            "model_input_size": list(_input_size),
            "model_classes": len(_active_classes or PLANT_DISEASE_CLASSES),
            "is_demo_mode": True,
            "model_warning": "TensorFlow runtime is unavailable; plant name is estimated by visual fallback.",
        }

    leaf_r = r[leaf_mask]
    leaf_g = g[leaf_mask]
    leaf_b = b[leaf_mask]
    brightness = (leaf_r + leaf_g + leaf_b) / 3

    brown = (leaf_r > leaf_g * 0.95) & (leaf_g > leaf_b * 0.95) & (brightness < 170)
    yellow = (leaf_r > 115) & (leaf_g > 105) & (leaf_b < 95) & (np.abs(leaf_r - leaf_g) < 70)
    dark_spots = brightness < 55
    pale_spots = (brightness > 190) & (leaf_g < 210)
    unhealthy_ratio = float(np.mean(brown | yellow | dark_spots | pale_spots))

    if unhealthy_ratio >= 0.025:
        confidence = min(0.95, 0.60 + unhealthy_ratio * 3.0)
        disease_name = "Disease detected"
        is_healthy = False
    else:
        confidence = min(0.92, 0.65 + (0.025 - unhealthy_ratio) * 4.0)
        disease_name = "Healthy"
        is_healthy = True

    return {
        "plant_type": plant_type,
        "disease_name": disease_name,
        "is_healthy": is_healthy,
        "confidence": round(confidence, 4),
        "confidence_pct": round(confidence * 100, 2),
        "predicted_class": f"{plant_type.replace(' ', '_')}___{disease_name.replace(' ', '_')}",
        "status": disease_name,
        "top3": [
            {
                "class": f"Visual fallback: {disease_name}",
                "confidence": round(confidence * 100, 2),
            }
        ],
        "model_input_size": list(_input_size),
        "model_classes": len(_active_classes or PLANT_DISEASE_CLASSES),
        "is_demo_mode": True,
        "model_warning": "TensorFlow runtime is unavailable; plant name is estimated by visual fallback.",
    }


def _fallback_plant_name(arr: np.ndarray, leaf_mask: np.ndarray) -> str:
    """Estimate a likely HerbCare plant name when the CNN cannot run."""
    ys, xs = np.where(leaf_mask)
    if len(xs) < 200:
        return "Plant Leaf"

    width = max(int(xs.max() - xs.min() + 1), 1)
    height = max(int(ys.max() - ys.min() + 1), 1)
    aspect = max(width, height) / max(min(width, height), 1)
    area_ratio = float(leaf_mask.mean())

    leaf = arr[leaf_mask]
    mean_r, mean_g, mean_b = leaf.mean(axis=0)
    green_strength = float(mean_g - max(mean_r, mean_b))

    mask = leaf_mask.astype(np.uint8)
    inner = (
        mask[1:-1, 1:-1]
        & mask[:-2, 1:-1]
        & mask[2:, 1:-1]
        & mask[1:-1, :-2]
        & mask[1:-1, 2:]
    )
    boundary = int(mask[1:-1, 1:-1].sum() - inner.sum())
    boundary_density = boundary / max(int(mask.sum()), 1)

    if aspect > 3.0 and area_ratio > 0.25 and green_strength < 35:
        return "AloeVera"
    if aspect > 2.4 and area_ratio < 0.35:
        return "Neem"
    if boundary_density > 0.09 and green_strength > 25:
        return "Tulsi"
    if mean_g > 120 and aspect < 2.2:
        return "Tulsi"
    return "Medicinal Plant"


# ============================================================
# Real Keras model builder
# ============================================================

def _build_model(num_classes: int = 38):
    """Construct MobileNetV2-based transfer learning classifier."""
    # MobileNetV2 pretrained on ImageNet
    base = tf.keras.applications.MobileNetV2(
        input_shape=(224, 224, 3),
        include_top=False,
        weights="imagenet",
    )
    base.trainable = False

    inputs = tf.keras.Input(shape=(224, 224, 3))
    x = tf.keras.applications.mobilenet_v2.preprocess_input(inputs)
    x = base(x, training=False)
    x = tf.keras.layers.GlobalAveragePooling2D()(x)
    x = tf.keras.layers.Dense(256, activation="relu")(x)
    x = tf.keras.layers.BatchNormalization()(x)
    x = tf.keras.layers.Dropout(0.4)(x)
    outputs = tf.keras.layers.Dense(num_classes, activation="softmax")(x)

    model = tf.keras.Model(inputs, outputs, name="PlantDiseaseClassifier")
    model.compile(
        optimizer=tf.keras.optimizers.Adam(1e-4),
        loss="categorical_crossentropy",
        metrics=["accuracy"],
    )
    logger.info(f"CNN model built: {model.count_params():,} parameters.")
    return model


def _check_image_quality(image: Image.Image) -> Tuple[bool, str]:
    """
    Check if the image is suitable for classification.
    Checks for:
    - Minimum/Maximum brightness
    - Blur detection (basic)
    """
    # 1. Brightness Check
    grayscale = image.convert("L")
    stat = np.array(grayscale)
    avg_brightness = np.mean(stat)
    
    if avg_brightness < settings.min_image_brightness:
        return False, "Image is too dark. Please provide a clearer photo."
    if avg_brightness > settings.max_image_brightness:
        return False, "Image is too bright/overexposed. Please provide a clearer photo."

    # 2. Blur Detection (Basic edge-based check using PIL)
    # Since we might not have OpenCV, we use a simple Laplacian-like check with PIL
    from PIL import ImageFilter
    edges = grayscale.filter(ImageFilter.FIND_EDGES)
    edge_stat = np.array(edges)
    edge_score = np.mean(edge_stat)
    
    # Low edge score often indicates a blurry image (no sharp transitions)
    if edge_score < settings.blur_threshold:
        return False, "Image appears blurry. Please provide a sharp, focused photo of the leaf."

    return True, ""


# ============================================================
# Image preprocessing
# ============================================================

def preprocess_image(image: Image.Image) -> np.ndarray:
    """
    Prepare a PIL image for CNN inference.
    Size and normalization are inferred from the loaded model where possible.
    """
    # 1. Quality Validation (Optional but logged here; predict() handles the rejection)
    is_good, quality_msg = _check_image_quality(image)
    if not is_good:
        logger.warning(f"Image quality check: {quality_msg}")

    # 2. Color mode conversion
    color_mode = getattr(settings, "cnn_color_mode", "RGB").upper()
    if color_mode == "BGR":
        # Convert RGB to BGR
        r, g, b = image.split()
        image = Image.merge("RGB", (b, g, r))
        logger.debug("Converted image to BGR mode.")
    else:
        image = image.convert("RGB")
    image = image.resize(_input_size, Image.LANCZOS)
    arr = np.array(image, dtype=np.float32)

    logger.debug(f"Preprocessing image with mode: {_preprocessing_mode}")

    if _preprocessing_mode in {"mobilenet_v2", "mobilenet"}:
        if _TF_AVAILABLE:
            # IMPORTANT: Many models include preprocess_input as a layer.
            # If the model has it, we should NOT apply it here.
            # We assume if the user didn't set 'raw', they want us to apply it.
            arr = tf.keras.applications.mobilenet_v2.preprocess_input(arr)
        else:
            arr = (arr / 127.5) - 1.0
    elif _preprocessing_mode in {"rescale_0_1", "rescale", "0_1"}:
        arr = arr / 255.0
    elif _preprocessing_mode in {"raw", "none"}:
        # Do nothing, model likely has internal rescaling
        pass
    else:
        logger.warning(f"Unknown CNN preprocessing mode '{_preprocessing_mode}', using raw pixels.")

    arr = np.expand_dims(arr, axis=0)
    return arr


# ============================================================
# Prediction
# ============================================================

def predict(image: Image.Image, model=None) -> Dict[str, Any]:
    """
    Run disease classification on a plant image.
    """
    # 1. Image Quality Check
    is_good, quality_msg = _check_image_quality(image)
    if not is_good:
        logger.warning(f"Image rejected: {quality_msg}")
        return {
            "plant_type": "Unknown",
            "disease_name": quality_msg,
            "is_healthy": False,
            "confidence": 0.0,
            "confidence_pct": 0.0,
            "predicted_class": "Rejected_Quality",
            "status": "Quality Check Failed",
            "top3": [],
            "model_input_size": list(_input_size),
            "model_classes": 0,
            "is_demo_mode": False,
        }

    m = model or load_model()
    if isinstance(m, MockCNNModel):
        result = _fallback_visual_health(image)
        logger.warning(
            f"[FALLBACK] TensorFlow unavailable. Visual health result: "
            f"{result['disease_name']} | confidence={result['confidence']:.4f}"
        )
        return result

    labels = _active_classes or PLANT_DISEASE_CLASSES
    img_array = preprocess_image(image)

    # Run inference
    preds = m.predict(img_array, verbose=0)
    probabilities = np.asarray(preds[0], dtype=np.float32)
    
    if probabilities.ndim != 1:
        probabilities = probabilities.reshape(-1)

    # Detailed Backend Logging for Debugging
    logger.info(f"--- CNN Raw Output (top-5) ---")
    sorted_indices = np.argsort(probabilities)[::-1]
    for i in range(min(5, len(probabilities))):
        idx = sorted_indices[i]
        lbl = labels[idx] if idx < len(labels) else f"Index_{idx}"
        logger.info(f"  {lbl}: {probabilities[idx]:.6f}")

    if len(probabilities) != len(labels):
        logger.warning(
            f"CNN output/label mismatch: {len(probabilities)} predictions, {len(labels)} labels."
        )
        if len(probabilities) < len(labels):
            labels = labels[:len(probabilities)]
        else:
            labels = labels + [
                f"Unknown_Plant___class_{i}"
                for i in range(len(labels), len(probabilities))
            ]

    # Top prediction
    top_idx = int(np.argmax(probabilities))
    confidence = float(probabilities[top_idx])
    predicted_class = labels[top_idx]

    # 2. Confidence Threshold Logic
    if confidence < settings.cnn_confidence_threshold:
        logger.warning(f"Confidence {confidence:.4f} below threshold {settings.cnn_confidence_threshold}")
        return {
            "plant_type": "Unknown",
            "disease_name": "Unable to confidently detect disease",
            "is_healthy": False,
            "confidence": round(confidence, 4),
            "confidence_pct": round(confidence * 100, 2),
            "predicted_class": "Low_Confidence",
            "status": "Inconclusive",
            "top3": [
                {"class": labels[i], "confidence": round(float(probabilities[i]) * 100, 2)}
                for i in sorted_indices[:3]
            ],
            "model_input_size": list(_input_size),
            "model_classes": len(labels),
            "is_demo_mode": False,
            "low_confidence": True
        }

    # Parse class label → plant_type, disease_name, is_healthy
    parsed = parse_disease_class(predicted_class)

    # Top-3 predictions
    top3 = [
        {
            "class": labels[i],
            "confidence": round(float(probabilities[i]) * 100, 2),
        }
        for i in sorted_indices[:3]
    ]

    is_mock = isinstance(m, MockCNNModel)
    logger.info(
        f"{'[MOCK] ' if is_mock else ''}Final Prediction: {predicted_class} "
        f"| confidence={confidence:.4f} | healthy={parsed['is_healthy']}"
    )

    return {
        "plant_type": parsed["plant_type"],
        "disease_name": parsed["disease_name"],
        "is_healthy": parsed["is_healthy"],
        "confidence": round(confidence, 4),
        "confidence_pct": round(confidence * 100, 2),
        "predicted_class": predicted_class,
        "status": parsed["disease_name"],
        "top3": top3,
        "model_input_size": list(_input_size),
        "model_classes": len(labels),
        "is_demo_mode": is_mock,
    }
