from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app.core.database import get_db
from app.models.campus import Attendance 
from app import schemas
from app.core.security import oauth2_scheme

router = APIRouter(prefix="/attendance", tags=["Attendance"])

@router.post("/", response_model=schemas.AttendanceOut, status_code=201)
def mark_attendance(
    attendance: schemas.AttendanceCreate, 
    db: Session = Depends(get_db), 
    token: str = Depends(oauth2_scheme) # Guarded by the Master Key
):
    # Log the attendance record into the vault
    new_record = Attendance(**attendance.model_dump())
    db.add(new_record)
    db.commit()
    db.refresh(new_record)
    return new_record

@router.get("/", response_model=List[schemas.AttendanceOut])
def get_all_attendance(db: Session = Depends(get_db)):
    # Retrieve all attendance records
    records = db.query(Attendance).all()
    return records