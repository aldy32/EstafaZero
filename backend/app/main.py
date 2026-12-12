import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import router
from app.core.config import settings

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
)

app = FastAPI(
    title=settings.app_name,
    version="0.1.0",
    description="Backend de detección preventiva de fraudes digitales en Perú.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization"],
)

from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pathlib import Path

web_dir = Path(__file__).parent / "static"
if (web_dir / "index.html").is_file():
    app.mount("/assets", StaticFiles(directory=web_dir / "assets"), name="assets")

    @app.get("/", include_in_schema=False)
    async def estafazero_frontend():
        return FileResponse(web_dir / "index.html", headers={"Cache-Control": "no-cache"})

app.include_router(router)
