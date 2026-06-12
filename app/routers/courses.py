from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app.core.database import get_db
from app.models.campus import Course 
from app import schemas
from app.core.security import oauth2_scheme

router = APIRouter(prefix="/courses", tags=["Courses"])

@router.post("/", response_model=schemas.CourseOut, status_code=201)
def create_course(
    course: schemas.CourseCreate, 
    db: Session = Depends(get_db), 
    token: str = Depends(oauth2_scheme) # Guarded by the Master Key
):
    # Construct the new course and save it to the vault
    new_course = Course(**course.model_dump())
    db.add(new_course)
    db.commit()
    db.refresh(new_course)
    return new_course

@router.get("/", response_model=List[schemas.CourseOut])
def get_all_courses(db: Session = Depends(get_db)):
    # Retrieve all courses
    courses = db.query(Course).all()
    return courses