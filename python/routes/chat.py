import base64
import json
import mimetypes
import re
import uuid
from datetime import datetime
from pathlib import Path

from fastapi import APIRouter, Depends, HTTPException

from agent import runagent
from schemas import MessageCreate, MessageResponse
from dependencies import get_db, get_current_user
from models import Product, User
from database import SessionLocal
from models import message
from pydantic import BaseModel
router = APIRouter(prefix="/chat", tags=["Chat"])

class context(BaseModel):
    user_id: int

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


UPLOAD_DIR = Path(__file__).resolve().parents[1] / "uploads" / "chat_images"


def _parse_data_url_image(data_url: str) -> tuple[str, str]:
    """
    Returns (mime, base64_string) from a data URL like:
    data:image/png;base64,<base64>
    """
    if not data_url.startswith("data:") or ";base64," not in data_url:
        raise ValueError("image must be a base64 data URL (data:<mime>;base64,...)")

    mime_part, b64 = data_url.split(";base64,", 1)
    mime = mime_part[len("data:") :].strip() or "application/octet-stream"
    return mime, b64


def _save_data_url_image(data_url: str) -> tuple[str, str]:
    """
    Saves a data URL to disk and returns (relative_path, mime).
    """
    mime, b64 = _parse_data_url_image(data_url)
    raw = base64.b64decode(b64)

    ext = mimetypes.guess_extension(mime) or ".bin"
    ext = ext.lstrip(".")

    filename = f"{uuid.uuid4().hex}.{ext}"
    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    file_path = UPLOAD_DIR / filename
    file_path.write_bytes(raw)

    python_dir = Path(__file__).resolve().parents[1]
    rel_path = str(file_path.relative_to(python_dir))
    return rel_path, mime


def _try_parse_stored_user_message(raw: str) -> dict | None:
    """
    Stored image messages are JSON in the `messages.message` column:
    {"text": "...", "image_path": "...", "image_mime": "..."}
    """
    if not raw:
        return None
    stripped = raw.strip()
    if not (stripped.startswith("{") and stripped.endswith("}")):
        return None
    try:
        parsed = json.loads(stripped)
    except Exception:
        return None
    if not isinstance(parsed, dict):
        return None
    if "image_path" not in parsed:
        return None
    return parsed


def _build_agent_user_content_from_stored(raw: str) -> list[dict]:
    parsed = _try_parse_stored_user_message(raw)
    if not parsed:
        return [{"type": "input_text", "text": raw}]

    image_path = parsed.get("image_path")
    image_mime = parsed.get("image_mime")
    text = parsed.get("text") or ""

    python_dir = Path(__file__).resolve().parents[1]
    content: list[dict] = []

    if image_path:
        try:
            file_path = python_dir / str(image_path)
            data = file_path.read_bytes()

            inferred_mime = image_mime or mimetypes.guess_type(str(file_path))[0]
            mime = inferred_mime or "application/octet-stream"

            b64 = base64.b64encode(data).decode("utf-8")
            data_url = f"data:{mime};base64,{b64}"
            content.append({"type": "input_image", "image_url": data_url})
        except Exception:
            # If the image file is missing/unreadable, degrade gracefully.
            content.append({"type": "input_text", "text": text or "[Image]"})
            return content

    if text.strip():
        content.append({"type": "input_text", "text": text})

    # Ensure we always have at least one item.
    return content or [{"type": "input_text", "text": text or "[Image]"}]


def _build_agent_user_content_from_request(request: MessageCreate) -> list[dict]:
    user_text = request.message or ""
    if request.image:
        content: list[dict] = [{"type": "input_image", "image_url": request.image}]
        if user_text.strip():
            content.append({"type": "input_text", "text": user_text})
        return content
    return [{"type": "input_text", "text": user_text}]


def _extract_image_urls_from_agent_response(response_text: str) -> tuple[str, list[str]]:
    """
    Extract product image urls from the agent response and return:
    (cleaned_message_text, image_urls)
    """
    text = response_text or ""
    image_urls_set: set[str] = set()
    strip_chars = "\"' \t\r\n>,.;)]} "

    # 1) IMAGE_URL: <url>
    image_url_pattern = re.compile(r"^\s*IMAGE_URL\s*:\s*(\S+)\s*$", re.MULTILINE | re.IGNORECASE)
    for u in image_url_pattern.findall(text):
        cleaned = u.strip().strip(strip_chars)
        if cleaned and cleaned.startswith(("http://", "https://")):
            image_urls_set.add(cleaned)

    # 2) image_url: <url> (tool output / variations)
    image_url_colon_pattern = re.compile(r"image_url\s*:\s*(https?://[^\s\],)]+)", re.IGNORECASE)
    for u in image_url_colon_pattern.findall(text):
        image_urls_set.add(u.strip().strip(strip_chars))

    # 3) Markdown image: ![alt](url)
    markdown_pattern = re.compile(r"!\[[^\]]*\]\((https?://[^)\s]+)\)", re.IGNORECASE)
    for u in markdown_pattern.findall(text):
        image_urls_set.add(u.strip().strip(strip_chars))

    # Remove markdown images even if they have placeholders/non-http links.
    markdown_any_pattern = re.compile(r"!\[[^\]]*\]\([^\)]+\)", re.IGNORECASE)

    # Remove the extracted image lines from the message text.
    cleaned_message = text

    # Remove any `IMAGE_URL` lines even if markdown-formatted like `**IMAGE_URL:**`.
    cleaned_message = re.sub(
        r"(?im)^\s*[-*]?\s*\*\*IMAGE_URL:\*\*\s*\S*\s*$",
        "",
        cleaned_message,
    )
    cleaned_message = re.sub(
        r"(?im)^\s*[-*]?\s*(?:\*\*)?IMAGE_URL(?:\*\*)?\s*:\s*\S*\s*$",
        "",
        cleaned_message,
    )

    # Remove extracted/inline image url content.
    cleaned_message = image_url_colon_pattern.sub("", cleaned_message)
    cleaned_message = markdown_pattern.sub("", cleaned_message)
    cleaned_message = markdown_any_pattern.sub("", cleaned_message)
    cleaned_message = cleaned_message.replace("image_url_here", "").replace("Image_url_here", "")

    # Remove leftover empty IMAGE_URL keys that might appear without line breaks.
    cleaned_message = re.sub(r"(?i)\*\*?\s*IMAGE_URL\s*:?\s*\*\*?\s*", "", cleaned_message)

    # Normalize whitespace/blank lines.
    cleaned_message = re.sub(r"\n{3,}", "\n\n", cleaned_message).strip()

    cleaned_message = cleaned_message.strip()
    if not cleaned_message and image_urls_set:
        cleaned_message = "Here are the products I found:"

    return cleaned_message, sorted(image_urls_set)


def _fallback_product_images_from_text(db: SessionLocal, response_text: str) -> list[str]:
    """
    If the model didn't output any usable image urls, try to match product names in the
    assistant text and return those products' `image_url`.
    """
    text = response_text or ""
    products = db.query(Product).all()
    image_urls: list[str] = []
    seen: set[str] = set()
    for p in products:
        if not p.image_url or not p.name:
            continue
        # Simple substring match; your product names are mostly single words/phrases.
        if re.search(rf"\b{re.escape(p.name)}\b", text, re.IGNORECASE) or p.name.lower() in text.lower():
            if p.image_url not in seen:
                seen.add(p.image_url)
                image_urls.append(p.image_url)
    return image_urls

@router.post("/", response_model=MessageResponse)
async def chat_with_agent(request: MessageCreate, db: SessionLocal = Depends(get_db), current_user: User = Depends(get_current_user)):
    if not request.message and not request.image:
        raise HTTPException(status_code=400, detail="Either `message` or `image` must be provided.")

    previous_messages = (
        db.query(message)
        .filter(message.user_id == current_user.id)
        .order_by(message.id.desc())
        .limit(30)
        .all()
    )
    previous_messages.reverse()

    history = []
    for msg in previous_messages:
        role = "assistant" if msg.sender == "AI" else "user"
        if msg.sender == "AI":
            content = [{"type": "output_text", "text": msg.message}]
        else:
            content = _build_agent_user_content_from_stored(msg.message)
        history.append({"role": role, "content": content})

    # Append the current user input (text and/or image) to the agent history.
    history.append({"role": "user", "content": _build_agent_user_content_from_request(request)})

    response = await runagent(history, context(user_id=current_user.id))

    response_text = str(response or "")
    cleaned_message, image_urls = _extract_image_urls_from_agent_response(response_text)

    # Fallback: if the model didn't output any image urls, match product names and attach
    # their stored images instead.
    if not image_urls:
        image_urls = _fallback_product_images_from_text(db, response_text)

    # Persist the user's message:
    if request.image:
        image_rel_path, image_mime = _save_data_url_image(request.image)
        stored_user_message = {
            "text": request.message,
            "image_path": image_rel_path,
            "image_mime": image_mime,
        }
        user_message_payload = json.dumps(stored_user_message)
    else:
        user_message_payload = request.message or ""

    db_message1 = message(
        user_id=current_user.id,
        message=user_message_payload,
        Datetime=datetime.now(),
        sender="user",
    )
    db_message2 = message(
        user_id=current_user.id,
        message=(
            json.dumps({"text": cleaned_message, "image_urls": image_urls})
            if image_urls
            else cleaned_message
        ),
        Datetime=datetime.now(),
        sender="AI",
    )
    db.add_all([db_message1, db_message2])
    db.commit()
    print(cleaned_message)
    return MessageResponse(message=cleaned_message, image_urls=image_urls)

@router.get("/", response_model=list[MessageResponse])
def get_chat_history(db: SessionLocal = Depends(get_db), current_user: User = Depends(get_current_user)):
    rows = (
        db.query(message)
        .filter(message.user_id == current_user.id)
        .order_by(message.id.asc())
        .all()
    )

    history: list[MessageResponse] = []
    for row in rows:
        if row.sender == "AI":
            # Assistant messages may be stored as JSON with `text` and `image_urls`.
            if row.message:
                stripped = row.message.strip()
                if stripped.startswith("{") and stripped.endswith("}"):
                    try:
                        ai_parsed = json.loads(stripped)
                        if isinstance(ai_parsed, dict) and "text" in ai_parsed:
                            history.append(
                                MessageResponse(
                                    message=(ai_parsed.get("text") or "").strip(),
                                    image_urls=ai_parsed.get("image_urls") or [],
                                )
                            )
                            continue
                    except Exception:
                        pass

            history.append(MessageResponse(message=row.message))
            continue

        if row.sender != "AI":
            parsed = _try_parse_stored_user_message(row.message)
            if parsed:
                text = (parsed.get("text") or "").strip()
                history.append(MessageResponse(message=text or "[Image]"))
                continue
        history.append(MessageResponse(message=row.message))

    return history
