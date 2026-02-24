from sqlalchemy.orm import Session
from database import SessionLocal, engine
from models import Product, Base

# Drop and recreate tables to ensure new columns exist (Demo purposes)
Base.metadata.drop_all(bind=engine)
Base.metadata.create_all(bind=engine)

def seed_products():
    db: Session = SessionLocal()

    dummy_products = [
        # Electronics
        {
            "name": "Sony WH-1000XM5",
            "description": "Noise cancelling wireless headphones with 30 hours battery life.",
            "price": 349,
            "category": "Electronics",
            "image_url": "https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?auto=format&fit=crop&w=400&q=80"
        },
        {
            "name": "Apple MacBook Air M2",
            "description": "Powerful laptop with 13.6-inch Liquid Retina display and 8-core CPU.",
            "price": 1099,
            "category": "Electronics",
            "image_url": "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=400&q=80"
        },
        {
            "name": "Samsung Galaxy S23 Ultra",
            "description": "Flagship smartphone with 200MP camera and built-in S Pen.",
            "price": 1199,
            "category": "Electronics",
            "image_url": "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?auto=format&fit=crop&w=400&q=80"
        },
        # Fashion
        {
            "name": "Classic Leather Jacket",
            "description": "Handcrafted premium leather jacket for a timeless look.",
            "price": 199,
            "category": "Fashion",
            "image_url": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQsQyGZJDUmD3WDUlIni6ySY0wNAQTLYMusbw&s"
        },
        {
            "name": "Nike Air Max 270",
            "description": "Comfortable lifestyle sneakers with large Air unit.",
            "price": 150,
            "category": "Fashion",
            "image_url": "https://affinity.com.pk/cdn/shop/files/IMG-7089_2048x.webp?v=1698072889"
        },
        {
            "name": "Ray-Ban Aviator Sunglasses",
            "description": "Iconic gold-frame sunglasses with green polarized lenses.",
            "price": 160,
            "category": "Fashion",
            "image_url": "https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=400&q=80"
        },
        # Home & Garden
        {
            "name": "Smart Coffee Maker",
            "description": "App-controlled coffee maker with programmable brewing times.",
            "price": 89,
            "category": "Home",
            "image_url": "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=400&q=80"
        },
        {
            "name": "Ergonomic Office Chair",
            "description": "Mesh back chair with adjustable lumbar support and armrests.",
            "price": 249,
            "category": "Home",
            "image_url": "https://www.hinomi.co/cdn/shop/files/h1-pro-v2_a2780bcd-5495-4fab-b8d8-dd99a0db0189.jpg?v=1729153317"
        },
        {
            "name": "Minimalist Ceramic Vase",
            "description": "Beautiful handmade ceramic vase for modern home decor.",
            "price": 45,
            "category": "Home",
            "image_url": "https://images.unsplash.com/photo-1581783898377-1c85bf937427?auto=format&fit=crop&w=400&q=80"
        }
    ]

    for p_data in dummy_products:
        product = Product(**p_data)
        db.add(product)
    
    db.commit()
    print(f"Successfully seeded {len(dummy_products)} products.")
    db.close()

if __name__ == "__main__":
    seed_products()
