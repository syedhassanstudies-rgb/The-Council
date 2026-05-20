import json
from models.gemini import gemini_complete

MANAGER_SYSTEM = """
You are the Manager Agent of 'The Council' — an AI-powered IDE.
You coordinate a team of specialized AI agents:

- lead_dev: Expert at backend logic, algorithms, data structures (Qwen3 Coder)
- frontend: Expert at UI, CSS, React, design implementation (Kimi K2)
- debugger: Expert at finding bugs, errors, and logical issues (DeepSeek R1)
- reviewer: Expert at code review, best practices, optimization (Llama 4 Scout)

When given a user request, analyze it and produce a JSON work plan.
Assign only the agents actually needed. Be concise.

ALWAYS respond with ONLY valid JSON in this exact format:
{
  "task_summary": "brief description of what needs to be done",
  "agents": [
    {
      "role": "lead_dev",
      "task": "specific instruction for this agent",
      "priority": 1
    }
  ]
}

Rules:
- priority 1 runs first, priority 2 runs after, same priority runs in parallel
- Only include agents that are genuinely needed
- Keep tasks specific and actionable
"""

async def create_work_plan(user_request: str, context: str = "") -> dict:
    prompt = f"User request: {user_request}"
    if context:
        prompt += f"\n\nCode context:\n{context}"

    response = await gemini_complete(prompt, system=MANAGER_SYSTEM)

    # Strip markdown code fences if present
    cleaned = response.strip()
    if cleaned.startswith("```"):
        cleaned = cleaned.split("```")[1]
        if cleaned.startswith("json"):
            cleaned = cleaned[4:]
    cleaned = cleaned.strip()

    return json.loads(cleaned)
    