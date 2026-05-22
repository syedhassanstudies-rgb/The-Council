import asyncio
import os

import httpx
from pathlib import Path
from dotenv import load_dotenv

from utils.llm_response import extract_gemini_text

load_dotenv(Path(__file__).parent.parent.parent / ".env")

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent"

MAX_RETRIES = 3


async def gemini_complete(prompt: str, system: str = "") -> str:
    if not GEMINI_API_KEY:
        raise RuntimeError("GEMINI_API_KEY is not set")

    payload = {
        "contents": [{"role": "user", "parts": [{"text": prompt}]}],
        "generationConfig": {
            "temperature": 0.3,
            "maxOutputTokens": 4096,
        },
    }

    if system:
        payload["systemInstruction"] = {"parts": [{"text": system}]}

    headers = {
        "Content-Type": "application/json",
        "x-goog-api-key": GEMINI_API_KEY,
    }

    last_error = None
    for attempt in range(MAX_RETRIES):
        async with httpx.AsyncClient(timeout=60) as client:
            response = await client.post(GEMINI_URL, headers=headers, json=payload)

            if response.status_code == 429:
                wait = 5 * (attempt + 1)
                await asyncio.sleep(wait)
                last_error = "Rate limited"
                continue

            if response.status_code != 200:
                try:
                    err_body = response.json()
                    msg = err_body.get("error", {}).get("message", response.text)
                except Exception:
                    msg = response.text
                raise RuntimeError(f"Gemini API error ({response.status_code}): {msg}")

            return extract_gemini_text(response.json())

    raise RuntimeError(f"Gemini failed after {MAX_RETRIES} retries: {last_error}")
