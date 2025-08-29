from fastapi import FastAPI

from app.db import Base, engine
from app.routers import customers, documents

app = FastAPI(title="BaroTech Smart Agent API", version="0.1.0")

app.include_router(customers.router)
app.include_router(documents.router)

@app.on_event("startup")
def on_startup():
    Base.metadata.create_all(bind=engine)

@app.get("/")
async def root():
    return {"message": "BaroTech Smart Agent API is running"}