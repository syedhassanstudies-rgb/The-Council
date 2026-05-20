from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routes import council, files
import logging
logging.getLogger("httpx").setLevel(logging.WARNING)

app = FastAPI(title="The Council API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(council.router, prefix="/api/council")
app.include_router(files.router, prefix="/api/files")

@app.get("/")
def root():
    return {"status": "The Council is online"}
