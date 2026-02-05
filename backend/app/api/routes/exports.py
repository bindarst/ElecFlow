from fastapi import APIRouter, Depends, HTTPException, status, Response
from fastapi.responses import FileResponse
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from pydantic import BaseModel
from typing import Optional
from app.core.database import get_db
from app.models.models import Project
from app.services.pdf_exporter import PDFExporter
import tempfile
import os

router = APIRouter()

class ExportRequest(BaseModel):
    include_legend: bool = True
    include_dimensions: bool = True
    paper_size: str = "A4"
    orientation: str = "portrait"

@router.post("/project/{project_id}/pdf")
async def export_pdf(
    project_id: int,
    export_data: ExportRequest,
    current_user_id: int = Depends(get_current_user),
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
    
    exporter = PDFExporter()
    
    with tempfile.NamedTemporaryFile(delete=False, suffix=".pdf") as tmp_file:
        tmp_path = tmp_file.name
    
    try:
        await exporter.generate_project_pdf(
            db, project_id, tmp_path, export_data.model_dump()
        )
        
        return FileResponse(
            tmp_path,
            media_type="application/pdf",
            filename=f"project_{project_id}_electrical_plan.pdf",
            background=None
        )
    except Exception as e:
        if os.path.exists(tmp_path):
            os.unlink(tmp_path)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to generate PDF: {str(e)}"
        )

@router.post("/project/{project_id}/excel")
async def export_excel(
    project_id: int,
    current_user_id: int = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    from app.services.excel_exporter import ExcelExporter
    
    result = await db.execute(
        select(Project).where((Project.id == project_id) & (Project.owner_id == current_user_id))
    )
    project = result.scalar_one_or_none()
    
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )
    
    exporter = ExcelExporter()
    
    with tempfile.NamedTemporaryFile(delete=False, suffix=".xlsx") as tmp_file:
        tmp_path = tmp_file.name
    
    try:
        await exporter.generate_project_excel(db, project_id, tmp_path)
        
        return FileResponse(
            tmp_path,
            media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            filename=f"project_{project_id}_nomenclature.xlsx",
            background=None
        )
    except Exception as e:
        if os.path.exists(tmp_path):
            os.unlink(tmp_path)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to generate Excel: {str(e)}"
        )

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
