from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import Optional

class CustomerCreate(BaseModel):
    name: str
    email: EmailStr
    phone: str

class Customer(BaseModel):
    id: int
    name: str
    email: EmailStr
    phone: str
    class Config:
        orm_mode = True

class Document(BaseModel):
    id: int
    customer_id: int
    file_path: str
    upload_date: datetime
    class Config:
        orm_mode = True

class Form(BaseModel):
    id: int
    customer_id: int
    document_id: int
    form_data: str
    status: str
    class Config:
        orm_mode = True