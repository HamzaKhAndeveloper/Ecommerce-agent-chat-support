from pydantic import BaseModel

class UserBase(BaseModel):
    name: str
    age: int
    email: str

class UserCreate(UserBase):
    password: str

class UserLogin(BaseModel):
    email: str
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str

class UserResponse(UserBase):
    id: int
    class Config:
        from_attributes = True

class ProductBase(BaseModel):
    name: str
    description: str | None = None
    price: int
    category: str = "General"
    image_url: str | None = None

class ProductCreate(ProductBase):
    pass

class ProductResponse(ProductBase):
    id: int
    class Config:
        from_attributes = True

class OrderBase(BaseModel):
    product_id: int
    quantity: int = 1

class OrderCreate(OrderBase):
    phone: str
    address: str
    total_price: int

class OrderResponse(OrderBase):
    id: int
    user_id: int
    status: str
    phone: str | None = None
    address: str | None = None
    total_price: int | None = None
    class Config:
        from_attributes = True

class CartItemBase(BaseModel):
    product_id: int
    quantity: int = 1
    name: str
    price: float
    image_url: str | None = None

class CartItemCreate(CartItemBase):
    pass

class CartItemResponse(CartItemBase):
    id: int
    user_id: int
    class Config:
        from_attributes = True

class CartItemDetail(CartItemResponse):
    name: str
    price: float
    image_url: str | None = None

class CheckoutRequest(BaseModel):
    phone: str
    address: str
class MessageCreate(BaseModel):
    # Optional text + optional image data URL. At least one should be provided.
    message: str | None = None
    # Expected format: data:<mime>;base64,<base64 string>
    image: str | None = None
    

class MessageResponse(BaseModel):
    message: str
    # Optional list of product image URLs the frontend should display.
    image_urls: list[str] = []
    class Config:
        from_attributes = True
