import asyncio
from pathlib import Path

from dotenv import load_dotenv

load_dotenv(Path(__file__).parent.parent / ".env")

from models.gemini import gemini_complete
from models.groq_client import groq_complete
from models.openrouter import openrouter_complete
import httpx
import os


async def test_openrouter_debug():
    key = os.getenv("OPENROUTER_API_KEY")
    if not key:
        print("OpenRouter key: NOT SET")
        return

    print("OpenRouter key: configured")

    payload = {
        "model": "openai/gpt-oss-120b:free",
        "messages": [{"role": "user", "content": "Say hello"}],
        "max_tokens": 50,
    }

    async with httpx.AsyncClient(timeout=60) as client:
        r = await client.post(
            "https://openrouter.ai/api/v1/chat/completions",
            headers={
                "Authorization": f"Bearer {key}",
                "Content-Type": "application/json",
                "HTTP-Referer": "https://github.com/the-council-ide",
                "X-Title": "The Council IDE",
            },
            json=payload,
        )
        print(f"Status: {r.status_code}")
        if r.status_code == 200:
            print(f"Response: {r.json()['choices'][0]['message']['content']}")
        else:
            print(f"Error: {r.text[:300]}")


async def test_all():
    print("=" * 50)
    print("TEST 1 — Gemini (Manager)")
    print("=" * 50)
    try:
        r = await gemini_complete("Say 'Gemini online' and nothing else")
        print(f"OK Gemini: {r.strip()}")
    except Exception as e:
        print(f"FAIL Gemini: {e}")

    print()
    print("=" * 50)
    print("TEST 2 — Groq (Reviewer)")
    print("=" * 50)
    try:
        r = await groq_complete("Say 'Groq online' and nothing else")
        print(f"OK Groq: {r.strip()}")
    except Exception as e:
        print(f"FAIL Groq: {e}")

    print()
    print("=" * 50)
    print("TEST 3 — OpenRouter debug")
    print("=" * 50)
    await test_openrouter_debug()

    print()
    print("=" * 50)
    print("TEST 4 — OpenRouter lead_dev")
    print("=" * 50)
    try:
        r = await openrouter_complete(
            "Say 'OpenRouter online' and nothing else",
            agent_role="lead_dev",
        )
        print(f"OK OpenRouter: {r.strip()}")
    except Exception as e:
        print(f"FAIL OpenRouter: {e}")


if __name__ == "__main__":
    asyncio.run(test_all())
