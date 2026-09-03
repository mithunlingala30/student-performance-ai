import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .database import Base, engine
from .seed import seed
from .routers import dashboard, students, predictions, insights, assistant, reports, auth

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Prognosis API",
    description="FastAPI backend powering the AI Student Performance Prediction platform.",
    version="1.0.0",
)

origins = os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(dashboard.router)
app.include_router(students.router)
app.include_router(predictions.router)
app.include_router(insights.router)
app.include_router(assistant.router)
app.include_router(reports.router)


@app.on_event("startup")
def on_startup():
    seed()


@app.get("/")
def root():
    return {"status": "ok", "service": "Prognosis API", "docs": "/docs"}


@app.get("/health")
def health():
    return {"status": "healthy"}
