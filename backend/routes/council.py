import json
from fastapi import APIRouter, Request
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field

from orchestrator import run_council

router = APIRouter()


class CouncilRequest(BaseModel):
    request: str = Field(..., min_length=1, max_length=32000)
    context: str = Field(default="", max_length=200000)


@router.post("/run")
async def run(body: CouncilRequest, request: Request):
    async def event_stream():
        async for event in run_council(body.request, body.context):
            if await request.is_disconnected():
                break
            yield f"data: {json.dumps(event)}\n\n"
        yield "data: [DONE]\n\n"

    return StreamingResponse(
        event_stream(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )
