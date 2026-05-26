# ============================================================
# services/image_service.py — Plant Image Processing Service
# Handles image validation, preprocessing, CNN inference
# ============================================================

import io
from typing import Dict, Any, Optional, Tuple
from PIL import Image
from sqlalchemy.ext.asyncio import AsyncSession

from ml import cnn_model
from services.kindwise_service import kindwise_service
from utils.logger import logger
from utils.helpers import encode_image_base64
from config import settings, parse_disease_class


class ImageService:
    """
    Manages plant image uploads, preprocessing, and CNN classification.
    Optionally computes Grad-CAM explanations.
    """

    ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".jfif", ".png", ".webp", ".bmp"}
    MAX_FILE_SIZE_MB = 10

    def validate_image(self, file_bytes: bytes, filename: str) -> Tuple[bool, str]:
        """
        Validate file type and size before processing.

        Returns:
            (is_valid, error_message)
        """
        import os
        ext = os.path.splitext(filename.lower())[1]
        if ext not in self.ALLOWED_EXTENSIONS:
            return False, f"Unsupported file type: {ext}. Allowed: {self.ALLOWED_EXTENSIONS}"

        size_mb = len(file_bytes) / (1024 * 1024)
        if size_mb > self.MAX_FILE_SIZE_MB:
            return False, f"File too large: {size_mb:.1f}MB. Max: {self.MAX_FILE_SIZE_MB}MB"

        try:
            img = Image.open(io.BytesIO(file_bytes))
            img.verify()  # Verify it's a valid image
        except Exception as e:
            return False, f"Invalid image file: {e}"

        return True, ""

    async def classify_plant(
        self,
        file_bytes: bytes,
        filename: str,
        include_explanation: bool = True,
        db: Optional[AsyncSession] = None,
        user_id: Optional[int] = None,
    ) -> Dict[str, Any]:
        """
        Full pipeline: validate → preprocess → classify → explain → persist.

        Args:
            file_bytes: Raw image bytes from upload
            filename: Original file name (for validation)
            include_explanation: Whether to run Grad-CAM
            db: Optional DB session to save prediction

        Returns:
            {
                plant_type, disease_name, is_healthy,
                confidence, confidence_pct,
                predicted_class, top3,
                gradcam_image (base64 or None),
                image_preview (base64),
                advice_hints
            }
        """
        # Validate
        is_valid, err = self.validate_image(file_bytes, filename)
        if not is_valid:
            raise ValueError(err)

        # Load image
        pil_image = Image.open(io.BytesIO(file_bytes)).convert("RGB")

        # Run classification
        logger.info(f"Classifying image: {filename}")
        
        if settings.kindwise_api_key:
            try:
                result = await kindwise_service.identify_and_diagnose(pil_image)
                if "error" in result:
                    logger.warning(f"Kindwise API failed: {result['error']}. Falling back to local model.")
                    model = cnn_model.load_model()
                    result = cnn_model.predict(pil_image, model=model)
            except Exception as e:
                logger.error(f"Kindwise Service exception: {e}. Falling back to local model.")
                model = cnn_model.load_model()
                result = cnn_model.predict(pil_image, model=model)
        else:
            model = cnn_model.load_model()
            result = cnn_model.predict(pil_image, model=model)

        # Confidence as percentage
        result["confidence_pct"] = round(result["confidence"] * 100, 2)
        result["image_preview"] = encode_image_base64(pil_image.resize((300, 300)))

        # Grad-CAM explanation
        gradcam_image = None
        if include_explanation and not result.get("is_demo_mode"):
            # Skip Grad-CAM if prediction was rejected or is low confidence
            if result.get("predicted_class") not in {"Rejected_Quality", "Low_Confidence"}:
                try:
                    from ml.explainability import compute_gradcam
                    preprocessed = cnn_model.preprocess_image(pil_image)
                    labels = cnn_model.get_class_labels(model)
                    class_idx = next(
                        i for i, c in enumerate(labels)
                        if c == result["predicted_class"]
                    )
                    gradcam_image = compute_gradcam(model, preprocessed, class_idx)
                except Exception as e:
                    logger.warning(f"Grad-CAM skipped: {e}")
            else:
                logger.info(f"Grad-CAM skipped due to result status: {result.get('predicted_class')}")

        result["gradcam_image"] = gradcam_image

        # Basic advisory hints based on disease
        result["advice_hints"] = self._generate_disease_hints(
            result["disease_name"], result["is_healthy"]
        )

        # Persist prediction to DB if session provided
        if db:
            try:
                await self._save_prediction(db, result, filename, user_id)
                logger.info("Prediction saved to database.")
            except Exception as e:
                logger.warning(f"Prediction history save skipped: {e}")
                await db.rollback()

        return result

    def _generate_disease_hints(self, disease_name: str, is_healthy: bool) -> list:
        """
        Generate quick actionable hints based on identified disease.
        These augment the full advisory from the advisory service.
        """
        if is_healthy:
            return ["Plant appears healthy. Continue regular care routine."]

        disease_lower = disease_name.lower()
        hints = []

        if "blight" in disease_lower:
            hints += [
                "Remove infected leaves immediately to prevent spread.",
                "Apply copper-based fungicide weekly.",
                "Avoid overhead watering to reduce humidity.",
            ]
        elif "rust" in disease_lower:
            hints += [
                "Apply sulfur-based fungicide as early as possible.",
                "Improve air circulation around plants.",
                "Remove and destroy all infected plant material.",
            ]
        elif "mold" or "mildew" in disease_lower:
            hints += [
                "Apply potassium bicarbonate or neem oil spray.",
                "Reduce humidity and improve ventilation.",
                "Water at the base, not on leaves.",
            ]
        elif "spot" in disease_lower:
            hints += [
                "Remove affected leaves and sanitize pruning tools.",
                "Apply a broad-spectrum fungicide/bactericide.",
                "Avoid splashing water on leaves.",
            ]
        elif "mosaic" in disease_lower or "virus" in disease_lower:
            hints += [
                "No chemical cure for viral diseases — remove infected plants.",
                "Control aphid and whitefly populations (virus vectors).",
                "Plant resistant varieties in future seasons.",
            ]
        elif "bad_quality" in disease_lower or "bad quality" in disease_lower:
            hints += [
                "🌿 Tulsi leaf quality is poor — check for overwatering or root rot.",
                "Prune yellowed, wilted, or discoloured leaves immediately.",
                "Apply neem oil spray to prevent fungal infection.",
                "Ensure well-drained soil and avoid waterlogging.",
                "Place in direct sunlight (6+ hours/day) for recovery.",
            ]
        else:
            hints += [
                f"Detected: {disease_name}. Consult a local agronomist.",
                "Isolate affected plants to prevent spread.",
                "Document symptoms for accurate diagnosis.",
            ]

        return hints

    async def _save_prediction(
        self, db: AsyncSession, result: dict, filename: str, user_id: Optional[int] = None
    ):
        """Persist prediction result to the predictions table."""
        from models.prediction import Prediction
        record = Prediction(
            image_filename=filename,
            plant_type=result["plant_type"],
            disease_name=result["disease_name"],
            confidence=result["confidence"],
            is_healthy=result["is_healthy"],
            predicted_class=result["predicted_class"],
            user_id=user_id,
        )
        db.add(record)
        await db.commit()

    async def get_prediction_history(
        self, db: AsyncSession, limit: int = 20, user_id: Optional[int] = None
    ) -> list:
        """Retrieve past predictions from DB."""
        from sqlalchemy import select, desc
        from models.prediction import Prediction
        query = select(Prediction)
        if user_id is not None:
            query = query.where(Prediction.user_id == user_id)
        
        result = await db.execute(
            query.order_by(desc(Prediction.created_at)).limit(limit)
        )
        return [p.to_dict() for p in result.scalars().all()]


# Singleton
image_service = ImageService()
