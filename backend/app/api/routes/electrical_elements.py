from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from datetime import datetime
from app.core.database import get_db
from app.models.models import ElectricalElement, ElementType

router = APIRouter()

class ElementCreate(BaseModel):
    project_id: int
    room_id: Optional[int] = None
    circuit_id: Optional[int] = None
    
    element_type: ElementType
    sub_type: Optional[str] = None
    reference: Optional[str] = None
    manufacturer: Optional[str] = None
    
    name: str
    description: Optional[str] = None
    
    position_x: float = 0.0
    position_y: float = 0.0
    height: float = 1.3
    rotation: float = 0.0
    
    specifications: Dict[str, Any] = {}
    electrical_properties: Dict[str, Any] = {}
    
    power_rating: float = 0.0
    current_rating: float = 0.0
    voltage: float = 230.0

class ElementUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    position_x: Optional[float] = None
    position_y: Optional[float] = None
    height: Optional[float] = None
    rotation: Optional[float] = None
    specifications: Optional[Dict[str, Any]] = None
    electrical_properties: Optional[Dict[str, Any]] = None
    power_rating: Optional[float] = None
    current_rating: Optional[float] = None
    circuit_id: Optional[int] = None
    is_visible: Optional[bool] = None
    is_locked: Optional[bool] = None

class ElementResponse(BaseModel):
    id: int
    project_id: int
    room_id: Optional[int]
    circuit_id: Optional[int]
    element_type: ElementType
    sub_type: Optional[str]
    reference: Optional[str]
    manufacturer: Optional[str]
    name: str
    description: Optional[str]
    position_x: float
    position_y: float
    height: float
    rotation: float
    specifications: Dict[str, Any]
    electrical_properties: Dict[str, Any]
    power_rating: float
    current_rating: float
    voltage: float
    layer: str
    is_visible: bool
    is_locked: bool
    created_at: datetime
    updated_at: Optional[datetime]
    
    class Config:
        from_attributes = True

@router.post("/", response_model=ElementResponse, status_code=status.HTTP_201_CREATED)
async def create_element(
    element_data: ElementCreate,
    current_user_id: int = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    new_element = ElectricalElement(**element_data.model_dump())
    
    db.add(new_element)
    await db.commit()
    await db.refresh(new_element)
    
    return new_element

@router.get("/project/{project_id}", response_model=List[ElementResponse])
async def get_project_elements(
    project_id: int,
    current_user_id: int = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(ElectricalElement).where(ElectricalElement.project_id == project_id)
    )
    elements = result.scalars().all()
    return elements

@router.get("/{element_id}", response_model=ElementResponse)
async def get_element(
    element_id: int,
    current_user_id: int = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(ElectricalElement).where(ElectricalElement.id == element_id)
    )
    element = result.scalar_one_or_none()
    
    if not element:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Element not found"
        )
    
    return element

@router.put("/{element_id}", response_model=ElementResponse)
async def update_element(
    element_id: int,
    element_data: ElementUpdate,
    current_user_id: int = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(ElectricalElement).where(ElectricalElement.id == element_id)
    )
    element = result.scalar_one_or_none()
    
    if not element:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Element not found"
        )
    
    update_data = element_data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(element, field, value)
    
    await db.commit()
    await db.refresh(element)
    
    return element

@router.delete("/{element_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_element(
    element_id: int,
    current_user_id: int = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(ElectricalElement).where(ElectricalElement.id == element_id)
    )
    element = result.scalar_one_or_none()
    
    if not element:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Element not found"
        )
    
    await db.delete(element)
    await db.commit()
    
    return None

async def get_current_user(token: str) -> int:
    from app.core.security import decode_access_token
    try:
        payload = decode_access_token(token)
        user_id = int(payload.get("sub"))
        return user_id
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Could not validate credentials"
        )
