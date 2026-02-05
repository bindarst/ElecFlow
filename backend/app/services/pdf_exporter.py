from typing import Dict, Any
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from reportlab.lib.pagesizes import A4, A3
from reportlab.lib.units import cm
from reportlab.lib.colors import black, blue, red, gray
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer, Image
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
import io

class PDFExporter:
    def __init__(self):
        self.styles = getSampleStyleSheet()
        self._setup_styles()
    
    def _setup_styles(self):
        self.styles.add(ParagraphStyle(
            name='CustomTitle',
            parent=self.styles['Heading1'],
            fontSize=18,
            textColor=black,
            spaceAfter=30,
            alignment=TA_CENTER
        ))
        
        self.styles.add(ParagraphStyle(
            name='CustomHeading',
            parent=self.styles['Heading2'],
            fontSize=14,
            textColor=blue,
            spaceBefore=20,
            spaceAfter=10
        ))
        
        self.styles.add(ParagraphStyle(
            name='CustomNormal',
            parent=self.styles['Normal'],
            fontSize=10,
            textColor=black,
            spaceAfter=5
        ))
    
    async def generate_project_pdf(
        self, db: AsyncSession, project_id: int, output_path: str, options: Dict[str, Any]
    ):
        from app.models.models import Project, ElectricalElement, Circuit, Room, Level
        
        project_result = await db.execute(
            select(Project).where(Project.id == project_id)
        )
        project = project_result.scalar_one_or_none()
        
        if not project:
            raise ValueError("Project not found")
        
        elements_result = await db.execute(
            select(ElectricalElement).where(ElectricalElement.project_id == project_id)
        )
        elements = elements_result.scalars().all()
        
        circuits_result = await db.execute(
            select(Circuit).where(Circuit.project_id == project_id)
        )
        circuits = circuits_result.scalars().all()
        
        rooms_result = await db.execute(
            select(Room).where(Room.level_id.in_(
                select(Level.id).where(Level.project_id == project_id)
            ))
        )
        rooms = rooms_result.scalars().all()
        
        doc = SimpleDocTemplate(
            output_path,
            pagesize=A4,
            rightMargin=2*cm,
            leftMargin=2*cm,
            topMargin=2*cm,
            bottomMargin=2*cm
        )
        
        story = []
        
        story.append(Paragraph(f"Plan Électrique - {project.name}", self.styles['CustomTitle']))
        story.append(Spacer(1, 0.5*cm))
        
        story.append(Paragraph(f"Client: {project.owner.full_name if hasattr(project, 'owner') else 'N/A'}", self.styles['CustomNormal']))
        story.append(Paragraph(f"Adresse: {project.address or 'N/A'}", self.styles['CustomNormal']))
        story.append(Paragraph(f"Norme: {project.regulation.value}", self.styles['CustomNormal']))
        story.append(Paragraph(f"Date: {project.created_at.strftime('%d/%m/%Y')}", self.styles['CustomNormal']))
        story.append(Spacer(1, 1*cm))
        
        story.append(Paragraph("Informations Générales", self.styles['CustomHeading']))
        
        general_data = [
            ["Puissance Totale", f"{project.total_power:.1f} W"],
            ["Longueur Câbles", f"{project.total_cable_length:.1f} m"],
            ["Estimation", f"{project.estimated_cost:.2f} €"],
            ["Éléments", str(len(elements))],
            ["Circuits", str(len(circuits))],
            ["Pièces", str(len(rooms))]
        ]
        
        general_table = Table(general_data, colWidths=[6*cm, 6*cm])
        general_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (0, -1), '#E0E0E0'),
            ('TEXTCOLOR', (0, 0), (-1, -1), black),
            ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
            ('FONTNAME', (0, 0), (-1, -1), 'Helvetica'),
            ('FONTSIZE', (0, 0), (-1, -1), 10),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 8),
            ('GRID', (0, 0), (-1, -1), 0.5, gray)
        ]))
        
        story.append(general_table)
        story.append(Spacer(1, 1*cm))
        
        if options.get('include_dimensions', True):
            story.append(Paragraph("Liste des Circuits", self.styles['CustomHeading']))
            
            circuit_headers = ["N°", "Nom", "Type", "Protection", "Câble", "Puissance", "Points"]
            circuit_data = [circuit_headers]
            
            for circuit in circuits:
                circuit_data.append([
                    str(circuit.number),
                    circuit.name,
                    circuit.circuit_type.value,
                    f"{circuit.protection_type or 'N/A'} {circuit.protection_rating or 0}A",
                    f"{circuit.cable_section} mm²",
                    f"{circuit.total_power:.0f} W",
                    str(circuit.current_points)
                ])
            
            circuit_table = Table(circuit_data, colWidths=[1*cm, 4*cm, 3*cm, 3*cm, 2*cm, 2*cm, 1.5*cm])
            circuit_table.setStyle(TableStyle([
                ('BACKGROUND', (0, 0), (-1, 0), '#4472C4'),
                ('TEXTCOLOR', (0, 0), (-1, 0), 'white'),
                ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
                ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
                ('FONTSIZE', (0, 0), (-1, -1), 8),
                ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
                ('BACKGROUND', (0, 1), (-1, -1), 'white'),
                ('GRID', (0, 0), (-1, -1), 0.5, gray)
            ]))
            
            story.append(circuit_table)
            story.append(Spacer(1, 1*cm))
        
        story.append(Paragraph("Nomenclature des Éléments", self.styles['CustomHeading']))
        
        element_headers = ["Réf.", "Nom", "Type", "Puissance", "Position"]
        element_data = [element_headers]
        
        for element in elements[:50]:
            element_data.append([
                element.reference or '-',
                element.name,
                element.element_type.value,
                f"{element.power_rating:.0f} W",
                f"({element.position_x:.0f}, {element.position_y:.0f})"
            ])
        
        element_table = Table(element_data, colWidths=[2*cm, 4*cm, 3*cm, 2*cm, 3*cm])
        element_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), '#4472C4'),
            ('TEXTCOLOR', (0, 0), (-1, 0), 'white'),
            ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, -1), 8),
            ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
            ('BACKGROUND', (0, 1), (-1, -1), 'white'),
            ('GRID', (0, 0), (-1, -1), 0.5, gray)
        ]))
        
        story.append(element_table)
        
        if len(elements) > 50:
            story.append(Spacer(1, 0.5*cm))
            story.append(Paragraph(f"... et {len(elements) - 50} autres éléments", self.styles['CustomNormal']))
        
        story.append(Spacer(1, 2*cm))
        story.append(Paragraph("Document généré par ElecFlow © 2025", self.styles['CustomNormal']))
        
        doc.build(story)
