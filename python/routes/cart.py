from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from dependencies import get_db, get_current_user
from models import Cart, Product, Order, User
from schemas import CartItemCreate, CartItemDetail, CheckoutRequest

router = APIRouter(
    prefix="/cart",
    tags=["Cart"]
)

@router.post("/", response_model=CartItemDetail)
def add_to_cart(cart_item: CartItemCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    # Check if product exists
    product = db.query(Product).filter(Product.id == cart_item.product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    # Check if item already in cart
    existing_item = db.query(Cart).filter(Cart.user_id == current_user.id, Cart.product_id == cart_item.product_id).first()
    if existing_item:
        existing_item.quantity += cart_item.quantity
        db.commit()
        db.refresh(existing_item)
        return CartItemDetail(
            id=existing_item.id,
            user_id=existing_item.user_id,
            product_id=existing_item.product_id,
            quantity=existing_item.quantity,
            name=product.name,
            price=product.price,
            image_url=product.image_url
        )

    new_item = Cart(
        user_id=current_user.id,
        product_id=cart_item.product_id,
        quantity=cart_item.quantity,
        name=cart_item.name,
        price=cart_item.price,
        image_url=cart_item.image_url
    )
    db.add(new_item)
    db.commit()
    db.refresh(new_item)
    
    return CartItemDetail(
        id=new_item.id,
        user_id=new_item.user_id,
        product_id=new_item.product_id,
        quantity=new_item.quantity,
        name=product.name,
        price=product.price,
        image_url=product.image_url
    )

@router.get("/", response_model=list[CartItemDetail])
def get_cart(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    cart_items = db.query(Cart).filter(Cart.user_id == current_user.id).all()
    results = []
    for item in cart_items:
        product = db.query(Product).filter(Product.id == item.product_id).first()
        if product:
             results.append(CartItemDetail(
                id=item.id,
                user_id=item.user_id,
                product_id=item.product_id,
                quantity=item.quantity,
                name=product.name,
                price=product.price,
                image_url=product.image_url
            ))
    return results

@router.delete("/{item_id}")
def remove_from_cart(item_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    item = db.query(Cart).filter(Cart.id == item_id, Cart.user_id == current_user.id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    db.delete(item)
    db.commit()
    return {"message": "Item removed"}

@router.post("/checkout")
def checkout(request: CheckoutRequest, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    cart_items = db.query(Cart).filter(Cart.user_id == current_user.id).all()
    if not cart_items:
        raise HTTPException(status_code=400, detail="Cart is empty")
    
    total_order_price = 0
    for item in cart_items:
        product = db.query(Product).filter(Product.id == item.product_id).first()
        if not product:
            continue
            
        item_total = item.price * item.quantity
        total_order_price += item_total
        
        new_order = Order(
            user_id=current_user.id,
            product_id=item.product_id,
            quantity=item.quantity,
            status="Confirmed",
            phone=request.phone,
            address=request.address,
            total_price=item_total
        )
        db.add(new_order)
        db.delete(item)
    
    db.commit()
    return {"message": "Order placed successfully", "total_price": total_order_price}
