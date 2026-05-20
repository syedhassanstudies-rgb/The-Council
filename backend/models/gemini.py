import os
import httpx
from pathlib import Path
from dotenv import load_dotenv

# Explicitly load from root folder
load_dotenv(Path(__file__).parent.parent.parent / ".env")

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent"

async def gemini_complete(prompt: str, system: str = "") -> str:
    payload = {
        "contents": [
            {
                "role": "user",
                "parts": [{"text": prompt}]
            }
        ],
        "generationConfig": {
            "temperature": 0.3,
            "maxOutputTokens": 2048,
        }
    }

    # Gemini takes system prompt separately
    if system:
        payload["systemInstruction"] = {
            "parts": [{"text": system}]
        }

    async with httpx.AsyncClient(timeout=30) as client:
        response = await client.post(
            f"{GEMINI_URL}?key={GEMINI_API_KEY}",
            json=payload
        )

        if response.status_code != 200:
            print(f"Gemini error: status={response.status_code}, message={response.json().get('error', {}).get('message', 'unknown')}")

        response.raise_for_status()
        data = response.json()
        return data["candidates"][0]["content"]["parts"][0]["text"]
