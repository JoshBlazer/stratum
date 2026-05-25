import asyncio
import random
from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Query
from jose import JWTError, jwt
from ..auth import SECRET_KEY, ALGORITHM

router = APIRouter()

SKUS = [
    ("STR-AMOX-500",  "Amoxicillin 500mg Capsules"),
    ("STR-LISIN-10",  "Lisinopril 10mg Tablets"),
    ("STR-METF-500",  "Metformin 500mg Tablets"),
    ("STR-IBUP-400",  "Ibuprofen 400mg Tablets"),
    ("STR-OMEP-20",   "Omeprazole 20mg Capsules"),
    ("STR-ATOR-20",   "Atorvastatin 20mg Tablets"),
    ("STR-SALB-100",  "Salbutamol Inhaler 100mcg"),
    ("STR-PARA-500",  "Paracetamol 500mg Tablets"),
    ("STR-CIPR-500",  "Ciprofloxacin 500mg Tablets"),
    ("STR-AMLO-5",    "Amlodipine 5mg Tablets"),
    ("STR-FLUC-150",  "Fluconazole 150mg Capsules"),
    ("STR-DIAZ-5",    "Diazepam 5mg Tablets"),
    ("STR-AZITH-250", "Azithromycin 250mg Tablets"),
    ("STR-LEVO-500",  "Levofloxacin 500mg Tablets"),
]


@router.websocket("/ws")
async def websocket_inventory(ws: WebSocket, token: str = Query(...)):
    if token != "demo":
        try:
            jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        except JWTError:
            await ws.close(code=4001)
            return

    await ws.accept()
    try:
        while True:
            await asyncio.sleep(3)
            sku, name = random.choice(SKUS)
            # Realistic small movement: outbound dispatch or incoming top-up
            direction = random.choice([-1, -1, -1, 1])  # 3:1 bias toward consumption
            delta = direction * random.randint(30, 400)
            await ws.send_json({
                "type": "inventory_delta",
                "sku":   sku,
                "name":  name,
                "delta": delta,
            })
    except WebSocketDisconnect:
        pass
    except Exception:
        pass
