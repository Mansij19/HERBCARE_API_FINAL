# ============================================================
# services/kindwise_service.py — Kindwise (Plant.id) API Service
# Handles plant identification and disease detection via external API
# ============================================================

import base64
import httpx
import io
from typing import Dict, Any, Optional
from PIL import Image
from config import settings
from utils.logger import logger

class KindwiseService:
    """
    Service to interact with the Kindwise (Plant.id) API v3.
    Provides plant identification and disease detection.
    """

    def __init__(self):
        self.api_key = settings.kindwise_api_key
        self.base_url = settings.kindwise_base_url

    async def identify_and_diagnose(self, pil_image: Image.Image) -> Dict[str, Any]:
        """
        Identify a plant and detect diseases using the Kindwise API.
        """
        if not self.api_key or "your_kindwise_api_key" in self.api_key:
            logger.warning("Kindwise API key is missing or placeholder. Skipping external identification.")
            return {"error": "API key missing or invalid"}

        # Prepare the image as JPEG for the API
        buffer = io.BytesIO()
        pil_image.save(buffer, format="JPEG")
        image_b64 = base64.b64encode(buffer.getvalue()).decode("utf-8")

        headers = {
            "Api-Key": self.api_key,
            "Content-Type": "application/json",
        }

        # v3 API identification endpoint
        # Documentation: https://plant.id/api/v3/identification
        payload = {
            "images": [image_b64],
            "latitude": 0.0,
            "longitude": 0.0,
            "similar_images": True,
            "health": "all",
        }

        try:
            logger.info(f"Sending request to Kindwise API: {self.base_url}/identification")
            async with httpx.AsyncClient(timeout=30.0) as client:
                response = await client.post(
                    f"{self.base_url}/identification",
                    json=payload,
                    headers=headers,
                    params={
                        "language": "en", 
                        "details": "common_names,cause,treatment,description"
                    }
                )

                if response.status_code not in (200, 201):
                    logger.error(f"Kindwise API error: {response.status_code} - {response.text}")
                    return {"error": f"API returned {response.status_code}"}

                data = response.json()
                return self._parse_response(data)

        except Exception as e:
            logger.error(f"Kindwise API request failed: {e}")
            return {"error": str(e)}

    def _parse_response(self, data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Normalize Kindwise API response to match our internal format.
        """
        # Identification results
        # v3 structure: data['result']['classification']['suggestions']
        result_obj = data.get("result", {})
        classification = result_obj.get("classification", {})
        suggestions = classification.get("suggestions", [])
        
        if not suggestions:
            return {
                "plant_type": "Unknown", 
                "disease_name": "Unable to identify", 
                "is_healthy": False,
                "confidence": 0.0,
                "confidence_pct": 0.0,
                "predicted_class": "Unknown",
                "status": "Identification Failed",
                "top3": [],
                "advice_hints": ["Could not identify plant. Try a clearer photo."],
                "is_demo_mode": False
            }

        best_match = suggestions[0]
        plant_name = best_match.get("name", "Unknown Plant")
        
        # Health assessment
        health_obj = result_obj.get("is_healthy", {})
        is_healthy = health_obj.get("binary", True)
        
        disease_name = "Healthy"
        confidence = best_match.get("probability", 0.0)
        
        disease_suggestions = result_obj.get("disease", {}).get("suggestions", [])
        
        # Treatment details
        advice = []
        
        if not is_healthy and disease_suggestions:
            best_disease = disease_suggestions[0]
            disease_name = best_disease.get("name", "Unknown Disease")
            # If the disease is more "probable" than the plant identification being healthy, 
            # we use disease probability for the result's confidence
            if best_disease.get("probability", 0.0) > 0.0:
                confidence = best_disease.get("probability")
            
            # Extract treatment details
            details = best_disease.get("details", {})
            treatment = details.get("treatment", {})
            if treatment:
                # Treatment is often a dict with 'biological', 'chemical', 'prevention'
                for cat, steps in treatment.items():
                    if isinstance(steps, list):
                        advice.extend(steps)
                    elif isinstance(steps, str):
                        advice.append(steps)
            
            # Fallback if no specific treatment list
            if not advice:
                cause = details.get("cause")
                if cause:
                    advice.append(f"Possible cause: {cause}")
                desc = details.get("description")
                if desc:
                    advice.append(desc[:200] + "...")

        if is_healthy:
            advice = ["Plant appears healthy. Continue regular care."]

        return {
            "plant_type": plant_name,
            "disease_name": disease_name,
            "is_healthy": is_healthy,
            "confidence": round(confidence, 4),
            "confidence_pct": round(confidence * 100, 2),
            "predicted_class": f"{plant_name}___{disease_name}",
            "status": disease_name,
            "top3": [
                {
                    "class": s.get("name", "Unknown"), 
                    "confidence": round(s.get("probability", 0.0) * 100, 2)
                } for s in suggestions[:3]
            ],
            "advice_hints": advice,
            "is_demo_mode": False,
            "api_used": "Kindwise"
        }

kindwise_service = KindwiseService()
