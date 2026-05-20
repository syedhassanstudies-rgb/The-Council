import os
import httpx
import asyncio
from pathlib import Path
from dotenv import load_dotenv

load_dotenv(Path(__file__).parent.parent.parent / ".env")

OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY")
OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions"

MODELS = {
    "lead_dev":  "openai/gpt-oss-120b:free",        # fallback from qwen, very capable
    "debugger":  "deepseek/deepseek-v4-flash:free",
    "frontend":  "meta-llama/llama-3.3-70b-instruct:free",
    "reviewer":  "openai/gpt-oss-120b:free",
}

async def openrouter_complete(prompt: str, system: str = "", agent_role: str = "lead_dev", retries: int = 3) -> str:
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

    for attempt in range(retries):
        async with httpx.AsyncClient(timeout=90) as client:
            response = await client.post(
                OPENROUTER_URL,
                headers={
                    "Authorization": f"Bearer {OPENROUTER_API_KEY}",
                    "Content-Type": "application/json",
                    "HTTP-Referer": "https://github.com/the-council-ide",
                    "X-Title": "The Council IDE"
                },
                json=payload
            )

            if response.status_code == 429:
                wait = 5 * (attempt + 1)
                print(f"OpenRouter rate limited, retrying in {wait}s... (attempt {attempt + 1}/{retries})")
                await asyncio.sleep(wait)
                continue

            response.raise_for_status()
            data = response.json()
            return data["choices"][0]["message"]["content"]

    raise Exception(f"OpenRouter failed after {retries} retries for model {model}")
