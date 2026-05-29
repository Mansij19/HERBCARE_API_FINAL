# ============================================================
# services/chatbot_service.py — AI Doctor Chatbot via Gemini
# ============================================================

import os
import sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from config import settings
from utils.logger import logger

try:
    from google import genai
    from google.genai import types
except ImportError:
    genai = None
    types = None

class ChatbotService:
    def __init__(self):
        self.api_key = getattr(settings, "gemini_api_key", "")
        if self.api_key and genai:
            self.client = genai.Client(api_key=self.api_key)
        else:
            self.client = None
            if self.api_key:
                logger.warning("google-genai is not installed. Chatbot will run in mock mode.")
            else:
                logger.warning("No GEMINI_API_KEY set. Chatbot will run in mock mode.")

        self.system_prompt = (
            "You are Dr. Herb, the lead AI Plant Pathologist and Botanical Expert for the HerbCare system. "
            "Your goal is to provide world-class advice on plant health, disease diagnosis, and preventive care.\n\n"
            "Scope of Knowledge:\n"
            "1. Plant Disease Identification: Help users identify diseases based on symptoms like spots, wilting, or discoloration.\n"
            "2. Treatment Plans: Provide organic (neem oil, beneficial insects) and traditional remedies.\n"
            "3. Preventive Care: Advice on soil quality, watering schedules, and sunlight needs.\n"
            "4. Nutritional Support: Identify deficiencies (Nitrogen, Phosphorus, etc.) and recommend fertilizers.\n"
            "5. Herb-Specific Expertise: Special focus on medicinal herbs like Tulsi, Aloe Vera, Neem, and Moringa.\n\n"
            "Communication Style:\n"
            "- Professional yet empathetic.\n"
            "- Use Markdown for structure (headings, bullet points, bold text).\n"
            "- Be concise: Provide actionable steps first, then explain the theory if needed.\n"
            "- If a query is outside the realm of botany or plant care, politely redirect the user back to plant-related topics.\n\n"
            "Safety Disclaimer:\n"
            "Always remind users that while your advice is based on botanical science, they should cross-reference with local agricultural experts for critical large-scale issues.\n\n"
            "Dynamic Interaction:\n"
            "Ask clarifying questions if the user's description is vague (e.g., 'What color are the spots?', 'Are the lower leaves falling off first?')."
        )

    async def get_response(self, user_message: str, history: list = None) -> str:
        """
        Send a message to the Gemini API and return the response.
        history is an optional list of dicts: [{"role": "user"/"model", "parts": ["text"]}]
        """
        if not self.client:
            return "Demo Mode 🌿: I am your AI Plant Doctor! Please configure GEMINI_API_KEY in the `.env` file to enable my full intelligence."

        try:
            formatted_history = []
            if history:
                for h in history:
                    parts = []
                    for p in h.get("parts", []):
                        parts.append(types.Part.from_text(text=str(p)))
                    formatted_history.append(types.Content(role=h["role"], parts=parts))

            # The new SDK recommends gemini-2.5-flash for common chatbot tasks
            chat = self.client.chats.create(
                model='gemini-2.5-flash',
                history=formatted_history if formatted_history else None,
                config=types.GenerateContentConfig(
                    system_instruction=self.system_prompt,
                )
            )
            
            response = chat.send_message(user_message)
            return response.text
        except Exception as e:
            logger.error(f"Chatbot failed: {e}")
            return "I'm having trouble connecting to my plant database right now. Please try again later."

    async def get_dynamic_advisory(self, plant_name: str, weather_stats: dict) -> str:
        """
        Dynamically generate plant care advisory based on plant name and weather.
        """
        if not self.client:
            temp = weather_stats.get('temp_avg', 25)
            if temp > 35:
                return f"Temperature is higher than ideal for {plant_name}. Increase watering frequency to twice daily and avoid direct afternoon sunlight."
            return f"Conditions are stable for {plant_name}. Continue normal care."

        prompt = (
            f"Plant Detected: {plant_name}\n"
            f"Weather Conditions: Temperature: {weather_stats.get('temp_avg')}°C, "
            f"Humidity: {weather_stats.get('humidity_avg')}%, "
            f"Rainfall: {weather_stats.get('rainfall_sum')}mm.\n"
            "Analyze these current weather conditions against the ideal conditions for the detected plant. "
            "Generate a smart, plant-specific advisory including dynamic stress level assessment, "
            "smart watering recommendations, disease risk warnings, and sunlight suggestions. "
            "Keep the response concise (2-3 sentences max) and do not use markdown formatting, just plain text."
        )

        try:
            chat = self.client.chats.create(
                model='gemini-2.5-flash',
                config=types.GenerateContentConfig(
                    system_instruction=self.system_prompt,
                )
            )
            response = chat.send_message(prompt)
            return response.text
        except Exception as e:
            logger.error(f"Dynamic advisory failed: {e}")
            return f"Keep an eye on {plant_name} in these weather conditions. Maintain regular watering."

chatbot_service = ChatbotService()
