import asyncio
from manager import create_work_plan
from agents.base_agent import run_agent

async def run_council(user_request: str, context: str = ""):
    # Step 1 — Manager creates the work plan
    yield {
        "type": "manager",
        "message": "🧠 Manager is analyzing your request..."
    }

    work_plan = await create_work_plan(user_request, context)

    yield {
        "type": "plan",
        "message": f"📋 Plan ready: {work_plan['task_summary']}",
        "plan": work_plan
    }

    # Step 2 — Group agents by priority
    agents = work_plan.get("agents", [])
    priority_groups = {}
    for agent in agents:
        p = agent.get("priority", 1)
        priority_groups.setdefault(p, []).append(agent)

    # Step 3 — Run each priority group
    all_results = []
    for priority in sorted(priority_groups.keys()):
        group = priority_groups[priority]

        for agent in group:
            yield {
                "type": "agent_start",
                "role": agent["role"],
                "message": f"Starting {agent['role']}..."
            }

        # Run this priority group in parallel
        tasks = [
            run_agent(a["role"], a["task"], context)
            for a in group
        ]
        results = await asyncio.gather(*tasks)

        for result in results:
            all_results.append(result)
            yield {
                "type": "agent_done",
                "role": result["role"],
                "name": result.get("name"),
                "emoji": result.get("emoji"),
                "output": result.get("output"),
                "status": result.get("status")
            }

    # Step 4 — Done
    yield {
        "type": "council_done",
        "message": "⚖️ The Council has finished.",
        "results": all_results
    }
    