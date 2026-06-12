from fastapi import FastAPI
from app.core.database import engine, Base
from app.routers import users, auth, departments
from app.routers import courses, attendance, ai_assistant
from fastapi.middleware.cors import CORSMiddleware

# Swap out the old import for the new one that contains all 4 models
import app.models.campus as models  

# This drops the shields and auto-generates the database structures
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Smart Campus Management Platform API")
app.include_router(users.router)
app.include_router(auth.router)
app.include_router(departments.router)
app.include_router(courses.router)
app.include_router(attendance.router)
app.include_router(ai_assistant.router)  # The gateway to our AI Assistant
app.add_middleware(
       CORSMiddleware,
       allow_origins=["http://localhost:5173", "http://localhost:5174", "http://127.0.0.1:5173", "http://127.0.0.1:5174"],
       allow_credentials=True,
       allow_methods=["*"],
       allow_headers=["*"],
   )

@app.get("/")
def read_root():
    return {
        "status": "System Online",
        "architecture": "FastAPI + PostgreSQL",
        "phase": "Phase 2: Database Expansion" 
    }