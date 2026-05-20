from models.groq_client import groq_complete
from models.openrouter import openrouter_complete

AGENT_CONFIGS = {
    "lead_dev": {
        "name": "Lead Developer",
        "emoji": "👨‍💻",
        "provider": "openrouter",
        "role": "lead_dev",
        "system": "You are an expert software developer. Write clean, well-commented, production-ready code. Always explain what you built."
    },
    "frontend": {
        "name": "Frontend Specialist",
        "emoji": "🎨",
        "provider": "openrouter",
        "role": "frontend",
        "system": "You are an expert frontend developer specializing in React, CSS, and UI/UX. Write beautiful, responsive, accessible code."
    },
    "debugger": {
        "name": "Debugger",
        "emoji": "🔍",
        "provider": "openrouter",
        "role": "debugger",
        "system": "You are an expert debugger. Identify bugs, explain root causes clearly, and provide fixed code."
    },
    "reviewer": {
        "name": "Code Reviewer",
        "emoji": "✅",
        "provider": "groq",
        "groq_model": "llama-3.3-70b-versatile",
        "system": "You are a senior code reviewer. Review code for quality, security, performance, and best practices. Be constructive."
    },
}

async def run_agent(role: str, task: str, context: str = "") -> dict:
    config = AGENT_CONFIGS.get(role)
    if not config:
        return {"role": role, "error": f"Unknown agent role: {role}"}

    prompt = task
    if context:
        prompt += f"\n\nExisting code context:\n```\n{context}\n```"

    try:
        if config["provider"] == "groq":
            output = await groq_complete(
                prompt=prompt,
                system=config["system"],
                model=config.get("groq_model", "llama-3.3-70b-versatile")
            )
        else:
            output = await openrouter_complete(
                prompt=prompt,
                system=config["system"],
                agent_role=config["role"]
            )

        return {
            "role": role,
            "name": config["name"],
            "emoji": config["emoji"],
            "output": output,
            "status": "done"
        }

    except Exception as e:
        return {
            "role": role,
            "name": config["name"],
            "emoji": config["emoji"],
            "output": f"Error: {str(e)}",
            "status": "error"
        }
        