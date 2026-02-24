from operator import imod
from fastapi import Query
from fastapi import APIRouter
from fastapi import Request
from fastapi.responses import PlainTextResponse
from models import User,message
from pydantic import BaseModel
from agent import runagent
from database import SessionLocal
from datetime import datetime
import os
from dotenv import load_dotenv
import requests
load_dotenv()
router = APIRouter(prefix="/webhook", tags=["Webhook"])

class context(BaseModel):
    user_id: int

@router.get("/")
def verify_webhook(
    hub_mode: str = Query(None, alias="hub.mode"),
    hub_challenge: str = Query(None, alias="hub.challenge"),
    hub_verify_token: str = Query(None, alias="hub.verify_token"),
):
    if hub_mode == "subscribe" and hub_verify_token == os.getenv("Verify_token") :
        return PlainTextResponse(content=hub_challenge,status_code=200)
    return PlainTextResponse(content="Invalid verification token",status_code=400)


# 🔹 Incoming Message Handle
@router.post("/")
async def receive_message(request: Request):
    data = await request.json()

    try:
        in_message = data["entry"][0]["changes"][0]["value"]["messages"][0]
        user_number = in_message["from"]
        user_text = in_message["text"]["body"]
        
        user_num = user_number[-5:]

        db = SessionLocal()
        message1 = db.query(message).filter(message.user_id == user_num).limit(30).all()

        db_message1 = message(
            user_id=user_num,
            message=user_text,
            Datetime=datetime.now(),
            sender="user"
        )

        history = []
        for msg in message1:
            history.append({"role": "assistant" if msg.sender == "AI" else "user", "content": ([{"type": "output_text", "text": msg.message}] if msg.sender == "AI" else [{"type": "input_text", "text": msg.message}])})

        
        history.append({"role": "user", "content": [{"type": "input_text", "text": user_text}]})

        response = await runagent(history,context(user_id=user_num))
        

        db_message2 = message(
            user_id=user_num,
            message=response,
            Datetime=datetime.now(),
            sender="AI"
        )

        db.add_all([db_message1,db_message2])
        db.commit()
        db.close()
        reply = response
        

        send_whatsapp_message(user_number, reply)

    except Exception as e:
        print("ERROR:", e)


    return {"status": "ok"}


def send_whatsapp_message(to, text):
    url = f"https://graph.facebook.com/v18.0/{os.getenv('PHONE_NUMBER_ID')}/messages"

    headers = {
        "Authorization": f"Bearer {os.getenv('WHATSAPP_TOKEN')}",
        "Content-Type": "application/json"
    }

    payload = {
        "messaging_product": "whatsapp",
        "to": to,
        "type": "text",
        "text": {"body": text}
    }

    requests.post(url, headers=headers, json=payload)
