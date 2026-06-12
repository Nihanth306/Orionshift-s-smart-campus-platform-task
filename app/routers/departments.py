from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app.core.database import get_db
# Ensure this matches where your SQLAlchemy models are stored:
from app.models.campus import Department 
from app import schemas
from app.core.security import oauth2_scheme

router = APIRouter(prefix="/departments", tags=["Departments"])

@router.post("/", response_model=schemas.DepartmentOut, status_code=201)
def create_department(
    department: schemas.DepartmentCreate, 
    db: Session = Depends(get_db), 
    token: str = Depends(oauth2_scheme) # The Master Key is required here!
):
    # Check if department already exists
    existing_dept = db.query(Department).filter(Department.name == department.name).first()
    if existing_dept:
        raise HTTPException(status_code=400, detail="Department already registered in the vault.")
    
    new_dept = Department(**department.model_dump())
    db.add(new_dept)
    db.commit()
    db.refresh(new_dept)
    return new_dept

@router.get("/", response_model=List[schemas.DepartmentOut])
def get_all_departments(db: Session = Depends(get_db)):
    departments = db.query(Department).all()
    return departments