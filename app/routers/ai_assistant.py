from fastapi import APIRouter, Depends
from app import schemas
from app.services.ai_service import generate_assistant_response
from app.core.security import oauth2_scheme

router = APIRouter(prefix="/ai", tags=["AI Assistant"])

@router.post("/chat", response_model=schemas.ChatResponse)
def chat_with_assistant(
    payload: schemas.ChatRequest,
    token: str = Depends(oauth2_scheme) # The Master Key is required to speak to the AI!
):
    """
    Inbound communication gateway for the Smart Campus AI Assistant.
    Requires a valid JWT Admin Token.
    """
    ai_analysis = generate_assistant_response(payload.message)
    return {"response": ai_analysis}