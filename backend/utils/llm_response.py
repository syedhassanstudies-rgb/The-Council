"""Safe extraction of text from provider JSON responses."""


def extract_openai_style_content(data: dict) -> str:
    choices = data.get("choices") or []
    if not choices:
        raise ValueError("No choices in model response")
    message = choices[0].get("message") or {}
    content = message.get("content")
    if not content:
        raise ValueError("Empty content in model response")
    return content


def extract_gemini_text(data: dict) -> str:
    candidates = data.get("candidates") or []
    if not candidates:
        raise ValueError("No candidates in Gemini response")
    content = candidates[0].get("content") or {}
    parts = content.get("parts") or []
    if not parts:
        raise ValueError("No parts in Gemini response")
    text = parts[0].get("text")
    if not text:
        raise ValueError("Empty text in Gemini response")
    return text
