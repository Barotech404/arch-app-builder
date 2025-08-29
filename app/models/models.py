from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from datetime import datetime

from app.db import Base

class Customer(Base):
    __tablename__ = "customers"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, index=True)
    phone = Column(String, unique=True, index=True)
    documents = relationship("Document", back_populates="customer")
    forms = relationship("Form", back_populates="customer")

class Document(Base):
    __tablename__ = "documents"
    id = Column(Integer, primary_key=True, index=True)
    customer_id = Column(Integer, ForeignKey("customers.id"))
    file_path = Column(String, nullable=False)
    upload_date = Column(DateTime, default=datetime.utcnow)

    customer = relationship("Customer", back_populates="documents")
    form = relationship("Form", back_populates="document", uselist=False)

class Form(Base):
    __tablename__ = "forms"
    id = Column(Integer, primary_key=True, index=True)
    customer_id = Column(Integer, ForeignKey("customers.id"))
    document_id = Column(Integer, ForeignKey("documents.id"))
    form_data = Column(Text)  # JSON string
    status = Column(String, default="pending")

    customer = relationship("Customer", back_populates="forms")
    document = relationship("Document", back_populates="form")

class Log(Base):
    __tablename__ = "logs"
    id = Column(Integer, primary_key=True, index=True)
    action = Column(String)
    timestamp = Column(DateTime, default=datetime.utcnow)
    user_type = Column(String)