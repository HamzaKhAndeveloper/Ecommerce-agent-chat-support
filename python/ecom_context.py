from dataclasses import dataclass

@dataclass
class UserContext:
    user_id: int
    name: str
    is_pro_user: bool

    async def fetch_purchases(self):
        db = SessionLocal()
        purchases = db.query(Order).filter(Order.user_id == self.user_id).all()
        db.close()
        return purchases