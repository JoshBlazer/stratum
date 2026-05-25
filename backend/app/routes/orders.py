from typing import Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import Order, User
from ..schemas import OrderSchema
from ..auth import get_current_user

router = APIRouter()

ACTIVE = {'pending', 'processing', 'in_transit'}


@router.get("/orders", response_model=list[OrderSchema], response_model_by_alias=True)
def list_orders(
    type: Optional[str] = Query(None, description="inbound | outbound"),
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    q = db.query(Order)
    if type in ('inbound', 'outbound'):
        q = q.filter(Order.type == type)
    return q.order_by(Order.created_at.desc()).all()


@router.get("/orders/summary")
def orders_summary(db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    orders = db.query(Order).all()
    active = [o for o in orders if o.status in ACTIVE]
    return {
        "active":        len(active),
        "inTransit":     sum(1 for o in orders if o.status == 'in_transit'),
        "pending":       sum(1 for o in orders if o.status == 'pending'),
        "pipelineValue": float(sum(o.value for o in active)),
    }
