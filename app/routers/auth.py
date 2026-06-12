from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security.oauth2 import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.campus import User
from app.core.security import verify_password, create_access_token

router = APIRouter(tags=["Authentication"])

@router.post("/login")
def login(user_credentials: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    # 1. Search the vault for the user
    # Note: OAuth2 strictly uses the word 'username', so we map it to our 'email' column
    user = db.query(User).filter(User.email == user_credentials.username).first()
    
    # 2. If user doesn't exist, or password fails the cryptographic check, reject them
    if not user or not verify_password(user_credentials.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid Credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # 3. If they pass, forge their digital badge containing their ID and Role
    access_token = create_access_token(data={"user_id": user.id, "role": user.role})
    
    # 4. Hand the badge to the frontend
    return {"access_token": access_token, "token_type": "bearer"}