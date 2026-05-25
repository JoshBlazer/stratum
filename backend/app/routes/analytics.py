from datetime import date
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import InventoryItem, StockHistory, User
from ..schemas import KPIData, StockPoint
from ..auth import get_current_user

router = APIRouter()


@router.get("/analytics/kpis", response_model=KPIData, response_model_by_alias=True)
def get_kpis(db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    items = db.query(InventoryItem).all()
    today = date.today()
    total_units = sum(i.quantity for i in items)

    if total_units >= 1_000_000:
        units_str = f"{total_units / 1_000_000:.2f}M"
    else:
        units_str = f"{total_units:,}"

    return KPIData(
        total_skus=len(items),
        total_units=units_str,
        low_stock_alerts=sum(1 for i in items if i.quantity < i.reorder_point),
        expiring_in_30_days=sum(1 for i in items if 0 <= (i.expiry - today).days <= 30),
        fill_rate="99.4%",
    )


@router.get("/analytics/stock-movement", response_model=list[StockPoint])
def get_stock_movement(db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    return db.query(StockHistory).order_by(StockHistory.id).all()


@router.get("/analytics/categories")
def get_categories(db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    items = db.query(InventoryItem).all()
    cat_map: dict = {}
    for item in items:
        c = cat_map.setdefault(item.category, {"category": item.category, "units": 0, "skus": 0, "value": 0.0})
        c["units"] += item.quantity
        c["skus"]  += 1
        c["value"] += item.quantity * float(item.unit_cost)
    return sorted(cat_map.values(), key=lambda x: x["units"], reverse=True)


@router.get("/analytics/warehouses")
def get_warehouses(db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    items = db.query(InventoryItem).all()
    result = []
    for wh in ("WH-A", "WH-B", "WH-C"):
        subset = [i for i in items if i.location.startswith(wh)]
        result.append({
            "warehouse": wh,
            "units": sum(i.quantity for i in subset),
            "skus":  len(subset),
            "value": round(sum(i.quantity * float(i.unit_cost) for i in subset), 2),
        })
    return result


@router.get("/analytics/summary")
def get_analytics_summary(db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    items = db.query(InventoryItem).all()
    total_units = sum(i.quantity for i in items)
    total_value = sum(i.quantity * float(i.unit_cost) for i in items)
    at_risk     = sum(i.quantity * float(i.unit_cost) for i in items if i.status in ("Critical", "Expired"))
    categories  = len({i.category for i in items})
    avg_per_sku = total_units // len(items) if items else 0
    return {
        "totalValue":  round(total_value, 2),
        "categories":  categories,
        "avgPerSku":   avg_per_sku,
        "valueAtRisk": round(at_risk, 2),
    }
