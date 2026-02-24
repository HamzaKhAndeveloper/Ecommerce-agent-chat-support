from fastapi import FastAPI
from database import engine, Base
from fastapi.middleware.cors import CORSMiddleware
from routes import users, products, orders, chat, auth,whatsapp,cart
import models
models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="FastAPI + PostgreSQL + Agent")

origins = [
    "http://localhost:5173",  # React / Vite frontend
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(users.router)
app.include_router(products.router)
app.include_router(orders.router)
app.include_router(chat.router)
app.include_router(cart.router)
app.include_router(whatsapp.router)


@app.get("/")
def root():
    return {"message": "PostgreSQL connected 🚀"}

