from sqlalchemy.orm import Session
from models import Product
from models import Order
from schemas import OrderCreate
from models import User
def get_all_products(db: Session):
    return db.query(Product).all()



def create_order(db: Session, order: OrderCreate ,current_user: User):
    db_order = Order(
        user_id=current_user.id,
        product_id=order.product_id,
        quantity=order.quantity,
        status="Pending",
        phone=order.phone,
        address=order.address,
        total_price=order.total_price
    )
    db.add(db_order)
    db.commit()
    db.refresh(db_order)
    return db_order