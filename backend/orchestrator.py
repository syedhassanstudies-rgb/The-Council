import asyncio
from typing import AsyncIterator

from manager import create_work_plan
from agents.base_agent import run_agent
from utils.agent_result import normalize_agent_result


async def run_council(user_request: str, context: str = "") -> AsyncIterator[dict]:
    yield {
        "type": "manager",
        "message": "Manager is analyzing your request...",
    }

    try:
        work_plan = await create_work_plan(user_request, context)
    except Exception as e:
        yield {
            "type": "error",
            "message": f"Failed to create work plan: {e}",
        }
        return

    yield {
        "type": "plan",
        "message": f"Plan ready: {work_plan.get('task_summary', 'Task')}",
        "plan": work_plan,
    }

    agents = work_plan.get("agents", [])
    priority_groups: dict[int, list] = {}
    for agent in agents:
        role = agent.get("role")
        if not role:
            continue
        p = agent.get("priority", 1)
        priority_groups.setdefault(p, []).append(agent)

    all_results = []
    for priority in sorted(priority_groups.keys()):
        group = priority_groups[priority]

        for agent in group:
            yield {
                "type": "agent_start",
                "role": agent["role"],
                "message": f"Starting {agent['role']}...",
            }

        tasks = [run_agent(a["role"], a["task"], context) for a in group]
        results = await asyncio.gather(*tasks, return_exceptions=True)

        for agent, raw_result in zip(group, results):
            agent_result = normalize_agent_result(agent, raw_result)
            all_results.append(agent_result)
            yield {
                "type": "agent_done",
                "role": agent_result["role"],
                "name": agent_result.get("name"),
                "emoji": agent_result.get("emoji"),
                "output": agent_result.get("output"),
                "status": agent_result.get("status"),
            }

    yield {
        "type": "council_done",
        "message": "The Council has finished.",
        "results": all_results,
    }
