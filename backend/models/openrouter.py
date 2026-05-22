import asyncio
import os

import httpx
from pathlib import Path
from dotenv import load_dotenv

from utils.llm_response import extract_openai_style_content

load_dotenv(Path(__file__).parent.parent.parent / ".env")

OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY")
OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions"

MODELS = {
    "lead_dev": "openai/gpt-oss-120b:free",
    "debugger": "deepseek/deepseek-v4-flash:free",
    "frontend": "openai/gpt-oss-20b:free",
}


async def openrouter_complete(
    prompt: str,
    system: str = "",
    agent_role: str = "lead_dev",
    retries: int = 3,
) -> str:
    if not OPENROUTER_API_KEY:
        raise RuntimeError("OPENROUTER_API_KEY is not set")

    model = MODELS.get(agent_role, MODELS["lead_dev"])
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
    for attempt in range(retries):
        async with httpx.AsyncClient(timeout=90) as client:
            response = await client.post(
                OPENROUTER_URL,
                headers={
                    "Authorization": f"Bearer {OPENROUTER_API_KEY}",
                    "Content-Type": "application/json",
                    "HTTP-Referer": "https://github.com/the-council-ide",
                    "X-Title": "The Council IDE",
                },
                json=payload,
            )

            if response.status_code == 429:
                wait = 5 * (attempt + 1)
                await asyncio.sleep(wait)
                last_error = "Rate limited"
                continue

            if response.status_code != 200:
                raise RuntimeError(
                    f"OpenRouter error ({response.status_code}): {response.text[:500]}"
                )

            return extract_openai_style_content(response.json())

    raise RuntimeError(f"OpenRouter failed after {retries} retries for model {model}: {last_error}")
