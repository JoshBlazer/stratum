from datetime import date
from pydantic import BaseModel, ConfigDict
from pydantic.alias_generators import to_camel


class InventoryItemSchema(BaseModel):
    model_config = ConfigDict(
        from_attributes=True,
        alias_generator=to_camel,
        populate_by_name=True,
    )

    sku:          str
    name:         str
    category:     str
    quantity:     int
    location:     str
    lot:          str
    expiry:       date
    reorder_point:int
    status:       str
    unit_cost:    float


class StockPoint(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    month:        str
    paracetamol:  int
    amoxicillin:  int
    metformin:    int
    atorvastatin: int


class KPIData(BaseModel):
    model_config = ConfigDict(
        alias_generator=to_camel,
        populate_by_name=True,
    )

    total_skus:          int
    total_units:         str
    low_stock_alerts:    int
    expiring_in_30_days: int
    fill_rate:           str


class Insight(BaseModel):
    id:       str
    category: str
    severity: str
    title:    str
    sku:      str
    detail:   str
    action:   str


class InsightsResponse(BaseModel):
    reorder: list[Insight]
    expiry:  list[Insight]
    anomaly: list[Insight]


class OrderSchema(BaseModel):
    model_config = ConfigDict(
        from_attributes=True,
        alias_generator=to_camel,
        populate_by_name=True,
    )

    id:          str
    type:        str
    sku:         str
    product:     str
    quantity:    int
    status:      str
    origin:      str
    destination: str
    created_at:  date
    eta:         date
    value:       float
