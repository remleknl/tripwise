from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .core.database import init_db
from .routers.auth import router as auth_router
from .routers.favorites import router as favorites_router
from .routers.health import router as health_router
from .routers.plan import router as plan_router
from .routers.saved_plans import router as saved_plans_router

app = FastAPI(title="TripWise API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def on_startup():
    init_db()

app.include_router(health_router)
app.include_router(auth_router)
app.include_router(favorites_router)
app.include_router(plan_router)
app.include_router(saved_plans_router)
