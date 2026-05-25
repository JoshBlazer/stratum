from sqlalchemy import Column, String, Integer, Numeric, Date
from .database import Base


class User(Base):
    __tablename__ = "users"

    id              = Column(Integer, primary_key=True, autoincrement=True)
    email           = Column(String, unique=True, index=True, nullable=False)
    name            = Column(String, nullable=False)
    hashed_password = Column(String, nullable=False)
    role            = Column(String, nullable=False, default="admin")


class InventoryItem(Base):
    __tablename__ = "inventory"

    sku          = Column(String,       primary_key=True)
    name         = Column(String,       nullable=False)
    category     = Column(String,       nullable=False)
    quantity     = Column(Integer,      nullable=False)
    location     = Column(String,       nullable=False)
    lot          = Column(String,       nullable=False)
    expiry       = Column(Date,         nullable=False)
    reorder_point= Column(Integer,      nullable=False)
    status       = Column(String,       nullable=False)
    unit_cost    = Column(Numeric(10, 4), nullable=False)


class Order(Base):
    __tablename__ = "orders"

    id          = Column(String,          primary_key=True)
    type        = Column(String,          nullable=False)
    sku         = Column(String,          nullable=False)
    product     = Column(String,          nullable=False)
    quantity    = Column(Integer,         nullable=False)
    status      = Column(String,          nullable=False)
    origin      = Column(String,          nullable=False)
    destination = Column(String,          nullable=False)
    created_at  = Column(Date,            nullable=False)
    eta         = Column(Date,            nullable=False)
    value       = Column(Numeric(12, 2),  nullable=False)


class StockHistory(Base):
    __tablename__ = "stock_history"

    id           = Column(Integer, primary_key=True, autoincrement=True)
    month        = Column(String,  nullable=False)
    year         = Column(Integer, nullable=False)
    paracetamol  = Column(Integer, nullable=False)
    amoxicillin  = Column(Integer, nullable=False)
    metformin    = Column(Integer, nullable=False)
    atorvastatin = Column(Integer, nullable=False)
