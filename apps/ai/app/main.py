from fastapi import Depends, FastAPI, Header, HTTPException
from app.config import settings
from app.routers import chat, ingest, questions


def verify_internal_key(x_internal_api_key: str = Header(default="")) -> None:
    if x_internal_api_key != settings.internal_api_key:
        raise HTTPException(status_code=401, detail="Invalid internal API key")


app = FastAPI(title="BloomIQ AI Service", version="2.0.0")


@app.get("/health")
def health():
    return {"status": "ok", "service": "bloomiq-ai"}


app.include_router(ingest.router, prefix="/ai", dependencies=[Depends(verify_internal_key)])
app.include_router(questions.router, prefix="/ai", dependencies=[Depends(verify_internal_key)])
app.include_router(chat.router, prefix="/ai", dependencies=[Depends(verify_internal_key)])
