from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from passlib.context import CryptContext
import jwt
from datetime import datetime, timedelta
from google import genai

# Import our local architecture
import models
from database import engine, get_db

# 1. Initialize Database Tables
models.Base.metadata.create_all(bind=engine)

app = FastAPI()

# 2. CORS Perimeter Security
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 3. Cryptographic Settings
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
SECRET_KEY = "ORIONSHIFT_OMEGA_SECURE_KEY_DO_NOT_SHARE"
ALGORITHM = "HS256"

def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password):
    return pwd_context.hash(password)

def create_access_token(data: dict, expires_delta: timedelta = timedelta(hours=12)):
    to_encode = data.copy()
    expire = datetime.utcnow() + expires_delta
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

# 4. Master Operator Initialization (Runs on Startup)
@app.on_event("startup")
def seed_users():
    db = next(get_db())
    
    # 1. System Architect (You)
    if not db.query(models.Operator).filter(models.Operator.username == "nihanth@smartcampus.com").first():
        hashed_pw = get_password_hash("batman2026") 
        db.add(models.Operator(username="nihanth@smartcampus.com", hashed_password=hashed_pw, role="System Architect"))
        
    # 2. Faculty Test Profile
    if not db.query(models.Operator).filter(models.Operator.username == "faculty@smartcampus.com").first():
        hashed_pw = get_password_hash("faculty123") 
        db.add(models.Operator(username="faculty@smartcampus.com", hashed_password=hashed_pw, role="Faculty"))
        
    # 3. Student Test Profile
    if not db.query(models.Operator).filter(models.Operator.username == "student@smartcampus.com").first():
        hashed_pw = get_password_hash("student123") 
        db.add(models.Operator(username="student@smartcampus.com", hashed_password=hashed_pw, role="Student"))
        
    db.commit()

# --- SYSTEM ENDPOINTS ---

@app.get("/")
def read_root():
    return {"status": "OrionShift Backend Online", "database": "SQLite Operational", "cors": "Authorized for port 5173"}


# --- AI CORE (Preserved from yesterday) ---
from pydantic import BaseModel
from google import genai
import os
from dotenv import load_dotenv

load_dotenv()
ai_client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))

class ChatRequest(BaseModel):
    message: str

# 2. Keep your exact endpoint URL so your React frontend doesn't lose the signal
@app.post("/ai/chat")
def ai_chat_endpoint(request: ChatRequest):
    try:
        # 3. Use the NEW execution syntax
        response = ai_client.models.generate_content(
            model='gemini-2.5-flash', 
            contents=request.message,
        )
        # Keep your exact return key ("response") so React can parse it correctly
        return {"response": response.text}
    except Exception as e:
        print(f"AI Core Error: {e}")
        raise HTTPException(status_code=500, detail="Failed to communicate with AI core.")

from typing import List
from pydantic import BaseModel

# --- DATA VALIDATION SCHEMAS ---

class StudentBase(BaseModel):
    roll_number: str
    name: str
    email: str
    department: str
    year: str
    status: str = "Active"

class StudentResponse(StudentBase):
    id: int
    class Config:
        from_attributes = True

class FacultyBase(BaseModel):
    emp_id: str
    name: str
    email: str
    department: str
    role: str
    status: str = "Active"

class FacultyResponse(BaseModel):
    id: int
    emp_id: str
    name: str
    email: str
    department: str
    role: str
    status: str
    class Config:
        from_attributes = True

class LeaveRequestCreate(BaseModel):
    applicant: str
    type: str
    start_date: str
    end_date: str
    reason: str
    status: str = "Pending"

class LeaveStatusUpdate(BaseModel):
    status: str

class EventBase(BaseModel):
    title: str
    date: str
    time: str
    location: str
    description: str
    organizer: str
    status: str = "Upcoming"

class EventResponse(EventBase):
    id: int
    class Config:
        from_attributes = True

class AttendanceBase(BaseModel):
    roll_number: str
    date: str
    status: str

class Token(BaseModel):
    access_token: str
    token_type: str
    role: str
    username: str

class OperatorCreate(BaseModel):
    username: str
    password: str
    role: str

class PasswordUpdate(BaseModel):
    new_password: str

class RoleUpdate(BaseModel):
    role: str

# --- PERSONNEL PIPELINES ---

@app.get("/students", response_model=List[StudentResponse])
def get_students(db: Session = Depends(get_db)):
    """Retrieves the complete student roster from the database."""
    students = db.query(models.Student).all()
    return students

@app.post("/students", response_model=StudentResponse)
def create_student(student: StudentBase, db: Session = Depends(get_db)):
    """Initializes a new student profile into the database."""
    # Check for existing roll number to prevent duplicates
    existing_student = db.query(models.Student).filter(models.Student.roll_number == student.roll_number).first()
    if existing_student:
        raise HTTPException(status_code=400, detail="Roll number already registered in the system.")
        
    db_student = models.Student(**student.model_dump())
    db.add(db_student)
    db.commit()
    db.refresh(db_student)
    return db_student

@app.get("/faculty", response_model=List[FacultyResponse])
def get_faculty(db: Session = Depends(get_db)):
    """Retrieves the complete faculty roster from the database."""
    faculty = db.query(models.Faculty).all()
    return faculty

@app.post("/faculty", response_model=FacultyResponse)
def create_faculty(faculty: FacultyBase, db: Session = Depends(get_db)):
    """Initializes a new faculty profile into the database."""
    existing_faculty = db.query(models.Faculty).filter(models.Faculty.emp_id == faculty.emp_id).first()
    if existing_faculty:
        raise HTTPException(status_code=400, detail="Employee ID already registered.")

    db_faculty = models.Faculty(**faculty.model_dump())
    db.add(db_faculty)
    db.commit()
    db.refresh(db_faculty)
    return db_faculty

# --- LEAVE MANAGEMENT WORKFLOW ---

@app.get("/leave-requests")
def get_leave_requests(db: Session = Depends(get_db)):
    """Retrieves all leave requests and maps snake_case to frontend camelCase."""
    requests = db.query(models.LeaveRequest).all()
    return [
        {
            "id": req.id,
            "requester": req.requester,
            "type": req.type,
            "identifier": req.identifier,
            "startDate": req.start_date,
            "endDate": req.end_date,
            "reason": req.reason,
            "status": req.status
        } for req in requests
    ]

@app.patch("/leave-requests/{req_id}/status")
def update_leave_status(req_id: int, update: LeaveStatusUpdate, db: Session = Depends(get_db)):
    """Updates the workflow state of a specific leave request."""
    req = db.query(models.LeaveRequest).filter(models.LeaveRequest.id == req_id).first()
    if not req:
        raise HTTPException(status_code=404, detail="Request not located in database.")
    
    req.status = update.status
    db.commit()
    return {"message": "Status updated successfully", "new_status": req.status}

# --- GLOBAL ANALYTICS AGGREGATOR ---

@app.get("/analytics/summary")
def get_analytics(db: Session = Depends(get_db)):
    """Aggregates telemetry from all database tables for the UI charting engine."""
    
    # 1. Calculate Live KPIs
    total_students = db.query(models.Student).count()
    active_faculty = db.query(models.Faculty).filter(models.Faculty.status == "Active").count()
    pending_leaves = db.query(models.LeaveRequest).filter(models.LeaveRequest.status == "Pending").count()

    # 2. Dynamic Department Distribution
    cs_count = db.query(models.Student).filter(models.Student.department == "Computer Science").count()
    ds_count = db.query(models.Student).filter(models.Student.department == "Data Science").count()
    cyb_count = db.query(models.Student).filter(models.Student.department == "Cybersecurity").count()

    # 3. Compile the JSON Payload
    return {
        "kpi": {
            "totalStudents": total_students,
            "activeFaculty": active_faculty,
            "pendingLeaves": pending_leaves,
            "systemHealth": 99.8
        },
        "attendance": [
            {"day": "Mon", "present": 1150, "absent": 90},
            {"day": "Tue", "present": 1180, "absent": 60},
            {"day": "Wed", "present": 1175, "absent": 65},
            {"day": "Thu", "present": 1190, "absent": 50},
            {"day": "Fri", "present": total_students, "absent": 0}, # Dynamic live metric
        ],
        "departments": [
            {"name": "Computer Science", "value": cs_count if cs_count > 0 else 1, "color": "#3b82f6"},
            {"name": "Data Science", "value": ds_count if ds_count > 0 else 1, "color": "#8b5cf6"},
            {"name": "Cybersecurity", "value": cyb_count if cyb_count > 0 else 1, "color": "#10b981"},
        ]
    }

# --- EVENT MANAGEMENT PIPELINES ---

@app.get("/events", response_model=List[EventResponse])
def get_events(db: Session = Depends(get_db)):
    """Retrieves the complete campus event schedule."""
    events = db.query(models.Event).order_by(models.Event.date).all()
    return events

@app.post("/events", response_model=EventResponse)
def create_event(event: EventBase, db: Session = Depends(get_db)):
    """Schedules a new event into the database."""
    db_event = models.Event(**event.model_dump())
    db.add(db_event)
    db.commit()
    db.refresh(db_event)
    return db_event


@app.post("/attendance")
def mark_attendance(attendance: AttendanceBase, db: Session = Depends(get_db)):
    """Commits attendance record to the database."""
    # Check if record exists for this student on this date
    existing = db.query(models.Attendance).filter(
        models.Attendance.roll_number == attendance.roll_number,
        models.Attendance.date == attendance.date
    ).first()
    
    if existing:
        # Update if it exists
        existing.status = attendance.status
        db.commit()
        return {"message": "Attendance updated"}
    
    # Create new record
    db_record = models.Attendance(**attendance.model_dump())
    db.add(db_record)
    db.commit()
    return {"message": "Attendance marked"}

@app.get("/attendance/{roll_number}")
def get_student_attendance(roll_number: str, db: Session = Depends(get_db)):
    """Retrieves all attendance records for a specific student."""
    return db.query(models.Attendance).filter(models.Attendance.roll_number == roll_number).all()

from fastapi.security import OAuth2PasswordRequestForm
from fastapi import Depends, HTTPException, status

# --- THE AUTHENTICATION VAULT ---

@app.post("/login")
def login_for_access_token(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    """Authenticates an operator and transmits their security clearance."""
    
    # 1. Verify Operator Exists
    user = db.query(models.Operator).filter(models.Operator.username == form_data.username).first()
    
    # 2. Verify Passcode (assuming you have a verify_password utility function)
    if not user or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
        
    # 3. Generate Cryptographic Token
    access_token = create_access_token(
        data={"sub": user.username, "role": user.role}
    )
    
    # 4. Transmit Token + Clearance Data to Frontend
    return {
        "access_token": access_token, 
        "token_type": "bearer",
        "role": user.role,           # CRITICAL: Sending the clearance level
        "username": user.username    # CRITICAL: Sending the operator ID
    }

@app.post("/leaves")
def create_leave_request(leave: LeaveRequestCreate, db: Session = Depends(get_db)):
    db_leave = models.Leave(**leave.model_dump()) # Ensure you have a Leave model in models.py
    db.add(db_leave)
    db.commit()
    return {"message": "Leave request submitted successfully"}

# 2. Endpoint for Faculty to APPROVE or DENY a request
@app.put("/leaves/{leave_id}/status")
def update_leave_status(leave_id: int, update_data: LeaveStatusUpdate, db: Session = Depends(get_db)):
    leave = db.query(models.Leave).filter(models.Leave.id == leave_id).first()
    if not leave:
        raise HTTPException(status_code=404, detail="Request not found")
    
    leave.status = update_data.status
    db.commit()
    return {"message": f"Leave status updated to {update_data.status}"}

# --- IDENTITY PROVISIONING SYSTEM ---

@app.post("/register")
def register_operator(operator: OperatorCreate, db: Session = Depends(get_db)):
    """Allows the creation of new personnel in the system."""
    
    # 1. Check if the operator already exists
    existing_user = db.query(models.Operator).filter(models.Operator.username == operator.username).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="Operator ID already in use.")
        
    # 2. Encrypt the password (assuming you have your get_password_hash function)
    hashed_pw = get_password_hash(operator.password)
    
    # 3. Create the new record
    new_operator = models.Operator(
        username=operator.username, 
        hashed_password=hashed_pw, 
        role=operator.role
    )
    
    # 4. Commit to the database
    db.add(new_operator)
    db.commit()
    
    return {"message": f"Personnel {operator.username} provisioned successfully with {operator.role} clearance."}

# --- CRYPTOGRAPHIC KEY MANAGEMENT ---

@app.put("/operator/{username}/password")
def update_operator_password(username: str, update_data: PasswordUpdate, db: Session = Depends(get_db)):
    """Allows the System Architect to force-reset an operator's passcode."""
    
    # 1. Locate the exact operator in the vault
    user = db.query(models.Operator).filter(models.Operator.username == username).first()
    if not user:
        raise HTTPException(status_code=404, detail="Operator not found in the database.")
        
    # 2. Encrypt the new passcode
    new_hashed_pw = get_password_hash(update_data.new_password)
    
    # 3. Overwrite the old key and lock the database
    user.hashed_password = new_hashed_pw
    db.commit()
    
    return {"message": f"Cryptographic keys successfully updated for {username}."}

# --- CLEARANCE LEVEL MANAGEMENT ---

@app.put("/operator/{username}/role")
def update_operator_role(username: str, update_data: RoleUpdate, db: Session = Depends(get_db)):
    """Allows the System Architect to promote or demote an operator's clearance level."""
    
    # 1. Locate the operator in the vault
    user = db.query(models.Operator).filter(models.Operator.username == username).first()
    if not user:
        raise HTTPException(status_code=404, detail="Operator not found in the database.")
        
    # 2. Security Check: Validate the exact role spelling
    valid_roles = ["Student", "Faculty", "System Architect"]
    if update_data.role not in valid_roles:
        raise HTTPException(status_code=400, detail=f"Invalid clearance level. Must be exactly one of: {valid_roles}")
        
    # 3. Apply the new clearance and commit to the matrix
    user.role = update_data.role
    db.commit()
    
    return {"message": f"Clearance level for {username} successfully updated to {update_data.role}."}


