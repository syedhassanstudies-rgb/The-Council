import asyncio
from pathlib import Path
from dotenv import load_dotenv
load_dotenv(Path('..') / '.env')

from models.gemini import gemini_complete
from models.groq_client import groq_complete
from models.openrouter import openrouter_complete
import httpx, os

async def test_openrouter_debug():
    """Test OpenRouter with detailed error output"""
    key = os.getenv("OPENROUTER_API_KEY")
    print(f"OpenRouter key loaded: {bool(key)}")
    print(f"Key preview: {key[:8] if key else 'NONE'}...")

    # Test with simplest possible request first
    payload = {
        "model": "openai/gpt-oss-120b:free",
        "messages": [{"role": "user", "content": "Say hello"}],
        "max_tokens": 50
    }

    async with httpx.AsyncClient(timeout=60) as client:
        r = await client.post(
            "https://openrouter.ai/api/v1/chat/completions",
            headers={
                "Authorization": f"Bearer {key}",
                "Content-Type": "application/json",
                "HTTP-Referer": "https://github.com/the-council-ide",
                "X-Title": "The Council IDE"
            },
            json=payload
        )
        print(f"Status: {r.status_code}")
        if r.status_code == 200:
            print(f"Response: {r.json()['choices'][0]['message']['content']}")
        else:
            print(f"Full error: {r.text}")

async def test_all():
    print("=" * 50)
    print("TEST 1 — Gemini (Manager)")
    print("=" * 50)
    try:
        r = await gemini_complete("Say 'Gemini online' and nothing else")
        print(f"✅ Gemini: {r.strip()}")
    except Exception as e:
        print(f"❌ Gemini failed: {e}")

    print()
    print("=" * 50)
    print("TEST 2 — Groq (Reviewer)")
    print("=" * 50)
    try:
        r = await groq_complete("Say 'Groq online' and nothing else")
        print(f"✅ Groq: {r.strip()}")
    except Exception as e:
        print(f"❌ Groq failed: {e}")

    print()
    print("=" * 50)
    print("TEST 3 — OpenRouter debug")
    print("=" * 50)
    await test_openrouter_debug()

    print()
    print("=" * 50)
    print("TEST 4 — OpenRouter fallback (Llama via OR)")
    print("=" * 50)
    try:
        r = await openrouter_complete(
            "Say 'OpenRouter online' and nothing else",
            agent_role="reviewer"  # tries llama-4-scout:free
        )
        print(f"✅ OpenRouter: {r.strip()}")
    except Exception as e:
        print(f"❌ OpenRouter failed: {e}")

asyncio.run(test_all())
