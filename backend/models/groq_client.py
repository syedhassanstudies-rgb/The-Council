import asyncio
import os

import httpx
from dotenv import load_dotenv
from pathlib import Path

from utils.llm_response import extract_openai_style_content

load_dotenv(Path(__file__).parent.parent.parent / ".env")

GROQ_API_KEY = os.getenv("GROQ_API_KEY")
GROQ_URL = "https://api.groq.com/openai/v1/chat/completions"

MAX_RETRIES = 3


async def groq_complete(
    prompt: str,
    system: str = "",
    model: str = "llama-3.3-70b-versatile",
) -> str:
    if not GROQ_API_KEY:
        raise RuntimeError("GROQ_API_KEY is not set")

    messages = []
    if system:
        messages.append({"role": "system", "content": system})
    messages.append({"role": "user", "content": prompt})

    payload = {
        "model": model,
        "messages": messages,
        "temperature": 0.3,
        "max_tokens": 4096,
    }

    last_error = None
    for attempt in range(MAX_RETRIES):
        async with httpx.AsyncClient(timeout=60) as client:
            response = await client.post(
                GROQ_URL,
                headers={
                    "Authorization": f"Bearer {GROQ_API_KEY}",
                    "Content-Type": "application/json",
                },
                json=payload,
            )

            if response.status_code == 429:
                wait = 5 * (attempt + 1)
                await asyncio.sleep(wait)
                last_error = "Rate limited"
                continue

            response.raise_for_status()
            return extract_openai_style_content(response.json())

    raise RuntimeError(f"Groq failed after {MAX_RETRIES} retries: {last_error}")
