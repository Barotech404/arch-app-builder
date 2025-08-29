from fastapi import APIRouter, UploadFile, File, Depends, HTTPException
from sqlalchemy.orm import Session
import os
from uuid import uuid4
import json

from app import schemas, models
from app.db import get_db

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

router = APIRouter(prefix="/documents", tags=["documents"])

@router.post("/upload", response_model=schemas.Document)
async def upload_document(customer_id: int, file: UploadFile = File(...), db: Session = Depends(get_db)):
    customer = db.query(models.Customer).get(customer_id)
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")

    ext = os.path.splitext(file.filename)[1]
    file_name = f"{uuid4().hex}{ext}"
    file_path = os.path.join(UPLOAD_DIR, file_name)

    with open(file_path, "wb") as f:
        f.write(await file.read())

    doc = models.Document(customer_id=customer_id, file_path=file_path)
    db.add(doc)
    db.commit()
    db.refresh(doc)

    # AI processing stub
    from app.ai_processing import process_document
    form_data = process_document(file_path)
    form = models.Form(customer_id=customer_id, document_id=doc.id, form_data=json.dumps(form_data), status="processed")
    db.add(form)
    db.commit()

    return doc

@router.get("/{doc_id}", response_model=schemas.Document)
def get_document(doc_id: int, db: Session = Depends(get_db)):
    doc = db.query(models.Document).get(doc_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    return doc