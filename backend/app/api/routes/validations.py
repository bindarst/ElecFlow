from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from pydantic import BaseModel
from typing import List, Dict, Any
from app.core.database import get_db
from app.models.models import Project, Circuit, ElectricalElement
from app.services.rgie_validator import RGIEValidator
from app.api.deps import get_current_user_id

router = APIRouter()

class ValidationResponse(BaseModel):
    is_valid: bool
    errors: List[str]
    warnings: List[str]
    statistics: Dict[str, Any]
    circuit_validations: List[Dict[str, Any]]

@router.post("/project/{project_id}", response_model=ValidationResponse)
async def validate_project(
    project_id: int,
    current_user_id: int = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(Project).where((Project.id == project_id) & (Project.owner_id == current_user_id))
    )
    project = result.scalar_one_or_none()
    
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )
    
    validator = RGIEValidator(regulation=project.regulation)
    validation_result = await validator.validate_project(db, project_id)
    
    return validation_result

@router.get("/project/{project_id}/suggestions", response_model=List[Dict[str, Any]])
async def get_optimization_suggestions(
    project_id: int,
    current_user_id: int = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(Project).where((Project.id == project_id) & (Project.owner_id == current_user_id))
    )
    project = result.scalar_one_or_none()
    
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )
    
    validator = RGIEValidator(regulation=project.regulation)
    suggestions = await validator.suggest_optimizations(db, project_id)
    
    return suggestions

