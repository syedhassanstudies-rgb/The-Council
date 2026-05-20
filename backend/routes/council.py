import json
from fastapi import APIRouter
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from orchestrator import run_council

router = APIRouter()

class CouncilRequest(BaseModel):
    request: str
    context: str = ""

@router.post("/run")
async def run(body: CouncilRequest):
    async def event_stream():
        async for event in run_council(body.request, body.context):
            yield f"data: {json.dumps(event)}\n\n"
        yield "data: [DONE]\n\n"

    return StreamingResponse(
        event_stream(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no"
        }
    )
    