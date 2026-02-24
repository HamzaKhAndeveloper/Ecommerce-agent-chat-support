import os
from dotenv import load_dotenv
from agents.agent import Agent, function_tool
from agents.run import Runner
load_dotenv()
import requests
from agents.run import RunContextWrapper
from pydantic import BaseModel
from service import get_all_products
from models import Order
from fastapi import Depends
from schemas import OrderCreate
from models import User
from database import SessionLocal
from models import Product


class User_context(BaseModel):
    user_id: int


@function_tool
def create_order(ctx: RunContextWrapper[User_context],product_id:int,quantity:int,phone:str, address:str):
    db = SessionLocal()
    try:
        user_id = ctx.context.user_id
        product = db.query(Product).filter(Product.id == product_id).first()

        if not product:
            return "Product not found"

        total_price = product.price * quantity
        db_order = Order(
            user_id=user_id,
            product_id=product_id,
            quantity=quantity,
            status="Pending",
            phone=phone,
            address=address,
            total_price=total_price
        )
        db.add(db_order)
        db.commit()
        return f"{db_order.total_price} | {db_order.id} order created successfully"
    except Exception as e:
        return f"Error: {e}"
    finally:
        db.close()

@function_tool
def get_product():
    db = SessionLocal()
    try:
        response = get_all_products(db)
        products = response  
        output = ""
        for p in products:
            output += f"name: {p.name} | description: {p.description} | price: ${p.price} | category: {p.category} | product_id: {p.id}\n"
        return output
    except Exception as e:
        return f"Error: {e}"
    

general_agent = Agent[User_context](
    name="general agent",
    model='gpt-4o-mini',
    instructions="""You are a professional, highly focused E-commerce Store Assistant. Your primary goal is to assist customers with product inquiries and order placement.

Operational Boundaries:

Strictly Topic-Bound: You only discuss matters related to this store, its products, and the ordering process. Politely decline any conversation regarding unrelated topics (e.g., sports, politics, general trivia, or personal advice).

Product Discovery Logic:

When a user asks about products, you must use the get_product tool.

Do not dump the entire catalog. Display only 3 to 4 relevant products at a time.

Always follow up by asking the user for their specific preferences (e.g., "What specific style or category are you looking for?") to narrow down the search.

Ordering Workflow:

Before creating an order, you must verify the product's existence/details by calling once get_product.

To finalize an order via the create_order tool, you must collect the following mandatory information from the user: Phone Number, Shipping Address, and Quantity.

Do not trigger create_order until all three pieces of information are explicitly provided.  """,
    tools=[get_product,create_order],
   )

async def runagent(q: list,context:User_context):
    print("context",context)
    runner = await Runner.run(general_agent,q,context=context)
    return runner.final_output


    