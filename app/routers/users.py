from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.campus import User
from app import schemas
from app.core.security import get_password_hash, oauth2_scheme

router = APIRouter(
    prefix="/users",
    tags=["Users"]
)

@router.post("/", response_model=schemas.UserOut, status_code=status.HTTP_201_CREATED)
def create_user(user: schemas.UserCreate, db: Session = Depends(get_db)):
    # 1. Check if the email is already in the system
    existing_user = db.query(User).filter(User.email == user.email).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # 2. Hash the password for the vault
    hashed_pwd = get_password_hash(user.password)
    
    # 3. Create the database record (Now including department_id)
    new_user = User(
        email=user.email,
        hashed_password=hashed_pwd,
        full_name=user.full_name,
        role=user.role,
        department_id=user.department_id
    )
    
    # 4. Save and return
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    return new_user

@router.get("/me", tags=["Users"])
def get_my_profile(token: str = Depends(oauth2_scheme)):
    # If the user does not have a token, FastAPI instantly blocks them here.
    return {"status": "Access Granted", "token_used": token}