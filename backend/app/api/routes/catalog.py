from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.services.catalog_service import Source, catalog

router = APIRouter(prefix="/catalog", tags=["catalog"])


@router.get("/{source}")
async def read_catalog(source: Source, db: Session = Depends(get_db)):
    result = await catalog(db, source)
    if not result["items"]:
        raise HTTPException(status_code=503, detail="Catalog not available yet")
    return {"data": result}
