import math
from datetime import date
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import InventoryItem, User
from ..schemas import Insight, InsightsResponse
from ..auth import get_current_user

router = APIRouter()


def _reorder(items: list) -> list[Insight]:
    results = []
    for item in items:
        if item.quantity < item.reorder_point:
            deficit = item.reorder_point - item.quantity
            ratio = deficit / item.reorder_point
            suggested = item.reorder_point * 2 - item.quantity
            results.append(Insight(
                id=f"reorder-{item.sku}",
                category="reorder",
                severity="critical" if ratio > 0.5 else "warning",
                title=item.name,
                sku=item.sku,
                detail=f"{item.quantity:,} units in stock — {deficit:,} below reorder threshold of {item.reorder_point:,}",
                action=f"Order {suggested:,} units",
            ))
    return sorted(results, key=lambda x: 0 if x.severity == "critical" else 1)


def _expiry(items: list) -> list[Insight]:
    today = date.today()
    order = {"critical": 0, "warning": 1, "info": 2}
    results = []
    for item in items:
        days = (item.expiry - today).days
        if days >= 90:
            continue
        if days < 0:
            sev, action = "critical", "Quarantine batch"
            detail = f"Lot {item.lot} expired {abs(days)} days ago — {item.quantity:,} units at risk"
        elif days < 30:
            sev, action = "critical", "Prioritise dispatch"
            detail = f"Lot {item.lot} expires in {days} days — {item.quantity:,} units"
        elif days < 60:
            sev, action = "warning", "Prioritise dispatch"
            detail = f"Lot {item.lot} expires in {days} days — {item.quantity:,} units"
        else:
            sev, action = "info", "Monitor stock rotation"
            detail = f"Lot {item.lot} expires in {days} days — {item.quantity:,} units"
        results.append(Insight(
            id=f"expiry-{item.sku}",
            category="expiry",
            severity=sev,
            title=item.name,
            sku=item.sku,
            detail=detail,
            action=action,
        ))
    return sorted(results, key=lambda x: order[x.severity])


def _anomaly(items: list) -> list[Insight]:
    quantities = [i.quantity for i in items]
    mean = sum(quantities) / len(quantities)
    stddev = math.sqrt(sum((q - mean) ** 2 for q in quantities) / len(quantities))
    results = []
    for item in items:
        z = (item.quantity - mean) / stddev
        if z < -1.2:
            results.append(Insight(
                id=f"anomaly-{item.sku}",
                category="anomaly",
                severity="critical" if z < -2 else "warning",
                title=item.name,
                sku=item.sku,
                detail=f"Stock is {abs(z):.1f}σ below portfolio mean — potential supply disruption signal",
                action="Review supply chain",
            ))
    return sorted(results, key=lambda x: 0 if x.severity == "critical" else 1)


@router.get("/insights", response_model=InsightsResponse)
def get_insights(db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    items = db.query(InventoryItem).all()
    return InsightsResponse(
        reorder=_reorder(items),
        expiry=_expiry(items),
        anomaly=_anomaly(items),
    )
