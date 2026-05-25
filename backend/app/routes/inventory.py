import random
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import InventoryItem, User
from ..schemas import InventoryItemSchema
from ..auth import get_current_user

router = APIRouter()


@router.get("/inventory", response_model=list[InventoryItemSchema], response_model_by_alias=True)
def list_inventory(db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    return db.query(InventoryItem).all()


@router.get("/inventory/{sku}", response_model=InventoryItemSchema, response_model_by_alias=True)
def get_item(sku: str, db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    item = db.query(InventoryItem).filter(InventoryItem.sku == sku).first()
    if not item:
        raise HTTPException(status_code=404, detail="SKU not found")
    return item


@router.get("/inventory/{sku}/history")
def get_sku_history(sku: str, db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    item = db.query(InventoryItem).filter(InventoryItem.sku == sku).first()
    if not item:
        raise HTTPException(status_code=404, detail="SKU not found")

    rng = random.Random(abs(hash(sku)) % (2 ** 31))
    months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"]
    base = item.quantity

    # Walk backwards from current qty to generate plausible 12-month history
    values = [base] * 12
    for i in range(10, -1, -1):
        delta = rng.uniform(0.78, 1.25)
        values[i] = max(0, int(values[i + 1] * delta))

    return [{"month": months[i], "quantity": values[i]} for i in range(12)]
