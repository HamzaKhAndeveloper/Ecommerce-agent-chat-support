from fastapi import APIRouter, Depends
from agent import runagent
from schemas import MessageCreate, MessageResponse
from dependencies import get_db, get_current_user
from models import User
from database import SessionLocal
from models import message
from pydantic import BaseModel
from datetime import datetime
router = APIRouter(prefix="/chat", tags=["Chat"])

class context(BaseModel):
    user_id: int

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.post("/", response_model=MessageResponse)
async def chat_with_agent(request: MessageCreate, db: SessionLocal = Depends(get_db), current_user: User = Depends(get_current_user)):
    db_message1 = message(
        user_id=current_user.id,
        message=request.message,
        Datetime=datetime.now(),
        sender="user"
    )
    message1 = db.query(message).filter(message.user_id == current_user.id).limit(30).all()
    history = []
    for msg in message1:
        history.append({"role": "assistant" if msg.sender == "AI" else "user", "content": ([{"type": "output_text", "text": msg.message}] if msg.sender == "AI" else [{"type": "input_text", "text": msg.message}])})

    history.append({
    "role": "user",
    "content": [{"type": "input_text", "text": request.message}]
    })        
    response = await runagent(history,context(user_id=current_user.id))

    db_message2 = message(
        user_id=current_user.id,
        message=response,
        Datetime=datetime.now(),
        sender="AI"
    )
    db.add_all([db_message1, db_message2])
    db.commit()       
    # db.refresh(db_message2)

    return MessageResponse(
        message=db_message2.message,
    )

@router.get("/", response_model=list[MessageResponse])
def get_chat_history(db: SessionLocal = Depends(get_db), current_user: User = Depends(get_current_user)):
    return db.query(message).filter(message.user_id == current_user.id).all()
