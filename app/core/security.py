from passlib.context import CryptContext
import jwt
from datetime import datetime, timedelta, timezone
from passlib.context import CryptContext
from fastapi.security import OAuth2PasswordBearer

# This tells Swagger exactly which endpoint generates the tokens
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="login")

# Define the hashing algorithm
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# ... (keep your existing verify_password and get_password_hash functions below)

# 1. Cryptographic Setup
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# 2. JWT Configuration (In production, the SECRET_KEY goes in a secure .env file)
SECRET_KEY = "batcave-super-secret-key-change-this-in-production"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60

# --- Existing Password Logic ---
def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)

# --- New JWT Logic ---
def create_access_token(data: dict):
    to_encode = data.copy()
    
    # Calculate exactly when this badge expires
    expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    
    # Forge the token
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt