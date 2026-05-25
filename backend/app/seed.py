from datetime import date
from .database import SessionLocal
from .models import InventoryItem, StockHistory, Order, User
from .auth import hash_password

INVENTORY = [
    {"sku": "STR-AMOX-500",  "name": "Amoxicillin 500mg Capsules",    "category": "Antibiotic",      "quantity": 24850, "location": "WH-A · A3-R2", "lot": "LOT-24-08-001", "expiry": date(2026, 8, 31), "reorder_point": 5000, "status": "In Stock",  "unit_cost": 0.18},
    {"sku": "STR-LISIN-10",  "name": "Lisinopril 10mg Tablets",       "category": "Cardiovascular",  "quantity": 3200,  "location": "WH-A · B1-R5", "lot": "LOT-24-06-014", "expiry": date(2026, 7, 10), "reorder_point": 4000, "status": "Low Stock", "unit_cost": 0.12},
    {"sku": "STR-METF-500",  "name": "Metformin 500mg Tablets",       "category": "Diabetes",        "quantity": 18400, "location": "WH-B · C2-R1", "lot": "LOT-24-11-003", "expiry": date(2027, 11,30), "reorder_point": 3000, "status": "In Stock",  "unit_cost": 0.09},
    {"sku": "STR-IBUP-400",  "name": "Ibuprofen 400mg Tablets",       "category": "Analgesic",       "quantity": 890,   "location": "WH-B · A1-R3", "lot": "LOT-24-03-007", "expiry": date(2026, 5, 28), "reorder_point": 2000, "status": "Critical",  "unit_cost": 0.07},
    {"sku": "STR-OMEP-20",   "name": "Omeprazole 20mg Capsules",      "category": "Gastrointestinal","quantity": 9640,  "location": "WH-A · D4-R2", "lot": "LOT-24-09-022", "expiry": date(2026, 9, 15), "reorder_point": 2500, "status": "In Stock",  "unit_cost": 0.22},
    {"sku": "STR-ATOR-20",   "name": "Atorvastatin 20mg Tablets",     "category": "Cardiovascular",  "quantity": 12100, "location": "WH-C · B3-R4", "lot": "LOT-24-07-011", "expiry": date(2026, 7, 20), "reorder_point": 3000, "status": "In Stock",  "unit_cost": 0.31},
    {"sku": "STR-SALB-100",  "name": "Salbutamol Inhaler 100mcg",     "category": "Respiratory",     "quantity": 2100,  "location": "WH-A · E1-R1", "lot": "LOT-24-05-004", "expiry": date(2026, 7, 22), "reorder_point": 3000, "status": "Low Stock", "unit_cost": 2.40},
    {"sku": "STR-PARA-500",  "name": "Paracetamol 500mg Tablets",     "category": "Analgesic",       "quantity": 48300, "location": "WH-B · A2-R6", "lot": "LOT-24-10-009", "expiry": date(2027, 10,28), "reorder_point": 5000, "status": "In Stock",  "unit_cost": 0.05},
    {"sku": "STR-CIPR-500",  "name": "Ciprofloxacin 500mg Tablets",   "category": "Antibiotic",      "quantity": 6700,  "location": "WH-C · A4-R2", "lot": "LOT-24-12-002", "expiry": date(2026, 12,15), "reorder_point": 2000, "status": "In Stock",  "unit_cost": 0.28},
    {"sku": "STR-AMLO-5",    "name": "Amlodipine 5mg Tablets",        "category": "Cardiovascular",  "quantity": 4500,  "location": "WH-A · B2-R3", "lot": "LOT-24-08-018", "expiry": date(2026, 8, 10), "reorder_point": 2500, "status": "In Stock",  "unit_cost": 0.15},
    {"sku": "STR-FLUC-150",  "name": "Fluconazole 150mg Capsules",    "category": "Antifungal",      "quantity": 720,   "location": "WH-B · C1-R2", "lot": "LOT-24-02-005", "expiry": date(2026, 6, 18), "reorder_point": 1500, "status": "Critical",  "unit_cost": 0.44},
    {"sku": "STR-DIAZ-5",    "name": "Diazepam 5mg Tablets",          "category": "CNS",             "quantity": 1840,  "location": "WH-C · D1-R1", "lot": "LOT-24-04-013", "expiry": date(2027, 4, 20), "reorder_point": 1000, "status": "In Stock",  "unit_cost": 0.19},
    {"sku": "STR-AZITH-250", "name": "Azithromycin 250mg Tablets",    "category": "Antibiotic",      "quantity": 5300,  "location": "WH-A · A5-R1", "lot": "LOT-24-09-007", "expiry": date(2026, 9, 30), "reorder_point": 2000, "status": "In Stock",  "unit_cost": 0.52},
    {"sku": "STR-CETR-10",   "name": "Cetirizine 10mg Tablets",       "category": "Antihistamine",   "quantity": 380,   "location": "WH-B · B4-R3", "lot": "LOT-23-12-021", "expiry": date(2024, 12,31), "reorder_point": 1000, "status": "Expired",   "unit_cost": 0.11},
    {"sku": "STR-LEVO-500",  "name": "Levofloxacin 500mg Tablets",    "category": "Antibiotic",      "quantity": 3900,  "location": "WH-C · A2-R4", "lot": "LOT-24-11-019", "expiry": date(2026, 11,22), "reorder_point": 2000, "status": "In Stock",  "unit_cost": 0.63},
]

CHART_DATA = [
    {"month": "Jan", "year": 2025, "paracetamol": 41000, "amoxicillin": 22000, "metformin": 16000, "atorvastatin": 9000},
    {"month": "Feb", "year": 2025, "paracetamol": 38000, "amoxicillin": 28000, "metformin": 18000, "atorvastatin": 11000},
    {"month": "Mar", "year": 2025, "paracetamol": 44000, "amoxicillin": 24000, "metformin": 21000, "atorvastatin": 10000},
    {"month": "Apr", "year": 2025, "paracetamol": 46000, "amoxicillin": 19000, "metformin": 17000, "atorvastatin": 13000},
    {"month": "May", "year": 2025, "paracetamol": 42000, "amoxicillin": 31000, "metformin": 20000, "atorvastatin": 12000},
    {"month": "Jun", "year": 2025, "paracetamol": 39000, "amoxicillin": 27000, "metformin": 22000, "atorvastatin": 14000},
    {"month": "Jul", "year": 2025, "paracetamol": 50000, "amoxicillin": 23000, "metformin": 19000, "atorvastatin": 11000},
    {"month": "Aug", "year": 2025, "paracetamol": 48300, "amoxicillin": 24850, "metformin": 18400, "atorvastatin": 12100},
    {"month": "Sep", "year": 2025, "paracetamol": 45000, "amoxicillin": 22000, "metformin": 20000, "atorvastatin": 13000},
    {"month": "Oct", "year": 2025, "paracetamol": 43000, "amoxicillin": 26000, "metformin": 21000, "atorvastatin": 12000},
    {"month": "Nov", "year": 2025, "paracetamol": 47000, "amoxicillin": 25000, "metformin": 19500, "atorvastatin": 11500},
    {"month": "Dec", "year": 2025, "paracetamol": 46000, "amoxicillin": 24000, "metformin": 18000, "atorvastatin": 12500},
]


ORDERS = [
    # Inbound purchase orders
    {"id": "PO-26-0041", "type": "inbound",  "sku": "STR-AMOX-500",  "product": "Amoxicillin 500mg Capsules",   "quantity": 50000, "status": "in_transit",  "origin": "Pfizer UK",       "destination": "WH-A", "created_at": date(2026, 4, 28), "eta": date(2026, 5, 15), "value": 9000.00},
    {"id": "PO-26-0040", "type": "inbound",  "sku": "STR-METF-500",  "product": "Metformin 500mg Tablets",      "quantity": 30000, "status": "processing",  "origin": "Teva Germany",    "destination": "WH-B", "created_at": date(2026, 4, 30), "eta": date(2026, 5, 20), "value": 2700.00},
    {"id": "PO-26-0039", "type": "inbound",  "sku": "STR-PARA-500",  "product": "Paracetamol 500mg Tablets",    "quantity":100000, "status": "completed",   "origin": "GSK London",      "destination": "WH-B", "created_at": date(2026, 4, 18), "eta": date(2026, 4, 28), "value": 5000.00},
    {"id": "PO-26-0038", "type": "inbound",  "sku": "STR-IBUP-400",  "product": "Ibuprofen 400mg Tablets",      "quantity": 20000, "status": "pending",     "origin": "Bayer AG",        "destination": "WH-B", "created_at": date(2026, 5,  2), "eta": date(2026, 5, 28), "value": 1400.00},
    {"id": "PO-26-0037", "type": "inbound",  "sku": "STR-FLUC-150",  "product": "Fluconazole 150mg Capsules",   "quantity": 10000, "status": "pending",     "origin": "Pfizer UK",       "destination": "WH-B", "created_at": date(2026, 5,  3), "eta": date(2026, 5, 25), "value": 4400.00},
    {"id": "PO-26-0036", "type": "inbound",  "sku": "STR-SALB-100",  "product": "Salbutamol Inhaler 100mcg",    "quantity":  5000, "status": "in_transit",  "origin": "AstraZeneca",     "destination": "WH-A", "created_at": date(2026, 4, 29), "eta": date(2026, 5, 12), "value":12000.00},
    {"id": "PO-26-0035", "type": "inbound",  "sku": "STR-LISIN-10",  "product": "Lisinopril 10mg Tablets",      "quantity": 15000, "status": "processing",  "origin": "Teva Germany",    "destination": "WH-A", "created_at": date(2026, 5,  1), "eta": date(2026, 5, 22), "value": 1800.00},
    # Outbound distribution orders
    {"id": "DO-26-0028", "type": "outbound", "sku": "STR-PARA-500",  "product": "Paracetamol 500mg Tablets",    "quantity": 12000, "status": "completed",   "origin": "WH-B",            "destination": "St. Mary's Hospital",  "created_at": date(2026, 4, 22), "eta": date(2026, 4, 30), "value":  600.00},
    {"id": "DO-26-0027", "type": "outbound", "sku": "STR-AMOX-500",  "product": "Amoxicillin 500mg Capsules",   "quantity":  5000, "status": "in_transit",  "origin": "WH-A",            "destination": "Royal London Hospital","created_at": date(2026, 5,  1), "eta": date(2026, 5,  8), "value":  900.00},
    {"id": "DO-26-0026", "type": "outbound", "sku": "STR-METF-500",  "product": "Metformin 500mg Tablets",      "quantity":  3000, "status": "in_transit",  "origin": "WH-B",            "destination": "NHS Wales",            "created_at": date(2026, 5,  2), "eta": date(2026, 5, 10), "value":  270.00},
    {"id": "DO-26-0025", "type": "outbound", "sku": "STR-ATOR-20",   "product": "Atorvastatin 20mg Tablets",    "quantity":  8000, "status": "pending",     "origin": "WH-C",            "destination": "Barts Health NHS",    "created_at": date(2026, 5,  4), "eta": date(2026, 5, 18), "value": 2480.00},
    {"id": "DO-26-0024", "type": "outbound", "sku": "STR-CIPR-500",  "product": "Ciprofloxacin 500mg Tablets",  "quantity":  2000, "status": "pending",     "origin": "WH-C",            "destination": "UCLH",                "created_at": date(2026, 5,  4), "eta": date(2026, 5, 20), "value":  560.00},
    {"id": "DO-26-0023", "type": "outbound", "sku": "STR-OMEP-20",   "product": "Omeprazole 20mg Capsules",     "quantity":  4000, "status": "in_transit",  "origin": "WH-A",            "destination": "King's College Hospital","created_at": date(2026, 4, 30), "eta": date(2026, 5,  9), "value":  880.00},
]


def seed():
    db = SessionLocal()
    try:
        if db.query(User).count() == 0:
            db.add(User(
                email="admin@stratum.com",
                name="Admin",
                hashed_password=hash_password("stratum2026"),
                role="admin",
            ))
            db.commit()

        if db.query(InventoryItem).count() > 0:
            return
        for row in INVENTORY:
            db.add(InventoryItem(**row))
        for row in CHART_DATA:
            db.add(StockHistory(**row))
        for row in ORDERS:
            db.add(Order(**row))
        db.commit()
    finally:
        db.close()
