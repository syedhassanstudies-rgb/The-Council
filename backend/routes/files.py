from fastapi import APIRouter
from pydantic import BaseModel

router = APIRouter()

class FileContent(BaseModel):
    content: str

@router.get("/read")
async def read_file(path: str):
    try:
        with open(path, "r", encoding="utf-8") as f:
            return {"content": f.read()}
    except Exception as e:
        return {"error": str(e)}

@router.post("/write")
async def write_file(path: str, body: FileContent):
    try:
        with open(path, "w", encoding="utf-8") as f:
            f.write(body.content)
        return {"success": True}
    except Exception as e:
        return {"error": str(e)}
        