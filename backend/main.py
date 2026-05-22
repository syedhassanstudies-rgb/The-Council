from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import logging
import uvicorn

from config import CORS_ORIGINS, API_PORT, validate_env
from routes import council

logging.getLogger("httpx").setLevel(logging.WARNING)


@asynccontextmanager
async def lifespan(_app: FastAPI):
    validate_env()
    yield


app = FastAPI(title="The Council API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type"],
)

app.include_router(council.router, prefix="/api/council")


@app.get("/")
def root():
    return {"status": "The Council is online"}


@app.get("/health")
def health():
    return {"ok": True}


if __name__ == "__main__":
    validate_env()
    uvicorn.run("main:app", host="127.0.0.1", port=API_PORT, reload=False)
