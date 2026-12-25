from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import check_production_settings, settings
from app.routers import auth, checkin, events, health

check_production_settings(settings)

app = FastAPI(
    title="Zutro API",
    description="Scan. Zutro. You're in. Events, registration, waitlist, tickets and check-in.",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router)
app.include_router(auth.router)
app.include_router(events.router)
app.include_router(checkin.router)
