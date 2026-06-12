from sqlalchemy import Column, Integer, String, Boolean, Date, ForeignKey
from database import Base

class Operator(Base):
    __tablename__ = "operators"
    
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    role = Column(String, default="Student") # <--- THIS MUST EXIST

class Student(Base):
    __tablename__ = "students"
    
    id = Column(Integer, primary_key=True, index=True)
    roll_number = Column(String, unique=True, index=True)
    name = Column(String)
    email = Column(String, unique=True)
    department = Column(String)
    year = Column(String)
    status = Column(String, default="Active")

class Faculty(Base):
    __tablename__ = "faculty"
    
    id = Column(Integer, primary_key=True, index=True)
    emp_id = Column(String, unique=True, index=True)
    name = Column(String)
    email = Column(String, unique=True)
    department = Column(String)
    role = Column(String)
    status = Column(String, default="Active")

class LeaveRequest(Base):
    __tablename__ = "leave_requests"
    
    id = Column(Integer, primary_key=True, index=True)
    requester = Column(String)
    type = Column(String) # 'Student' or 'Faculty'
    identifier = Column(String) # Roll number or Emp ID
    start_date = Column(String)
    end_date = Column(String)
    reason = Column(String)
    status = Column(String, default="Pending") # Pending, Approved, Denied

class Event(Base):
    __tablename__ = "events"
    
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, index=True)
    date = Column(String)
    time = Column(String)
    location = Column(String)
    description = Column(String)
    organizer = Column(String)
    status = Column(String, default="Upcoming") # Upcoming, Ongoing, Completed, Cancelled

class Attendance(Base):
    __tablename__ = "attendance"
    
    id = Column(Integer, primary_key=True, index=True)
    roll_number = Column(String, index=True)
    date = Column(String) # Format: YYYY-MM-DD
    status = Column(String) # 'Present' or 'Absent'