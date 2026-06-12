from pydantic import BaseModel, EmailStr
from typing import Optional
from app.models.campus import UserRole
import datetime

# What we expect from the frontend when creating a user
class UserCreate(BaseModel):
    email: EmailStr
    password: str
    full_name: str
    role: UserRole = UserRole.STUDENT
    department_id: Optional[int] = None

# What we send back to the frontend (Notice: NO password here)
class UserOut(BaseModel):
    id: int
    email: EmailStr
    full_name: str
    role: UserRole
    is_active: bool = True

    class Config:
        from_attributes = True

# --- Department Schemas ---

class DepartmentBase(BaseModel):
    name: str
    code: str

class DepartmentCreate(DepartmentBase):
    pass

class DepartmentOut(DepartmentBase):
    id: int

    class Config:
        from_attributes = True

# --- Course Schemas ---

class CourseBase(BaseModel):
    name: str
    course_code: str
    department_id: int

class CourseCreate(CourseBase):
    pass

class CourseOut(CourseBase):
    id: int

    class Config:
        from_attributes = True

# --- Attendance Schemas ---

class AttendanceBase(BaseModel):
    user_id: int      # Who is attending?
    course_id: int    # What class is it?
    date: datetime.date        # When did it happen? (Format: YYYY-MM-DD)
    status: str       # "Present", "Absent", "Late"

class AttendanceCreate(AttendanceBase):
    pass

class AttendanceOut(AttendanceBase):
    id: int

    class Config:
        from_attributes = True

# --- AI Assistant Schemas ---

class ChatRequest(BaseModel):
    message: str

class ChatResponse(BaseModel):
    response: str