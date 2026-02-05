from typing import List, Dict, Any
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
import pandas as pd

class ExcelExporter:
    async def generate_project_excel(
        self, db: AsyncSession, project_id: int, output_path: str
    ):
        from app.models.models import Project, ElectricalElement, Circuit
        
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
        
        with pd.ExcelWriter(output_path, engine='openpyxl') as writer:
            summary_data = {
                'Projet': [project.name],
                'Adresse': [project.address or ''],
                'Norme': [project.regulation.value],
                'Puissance Totale (W)': [project.total_power],
                'Longueur Câbles (m)': [project.total_cable_length],
                'Estimation (€)': [project.estimated_cost],
                'Date': [project.created_at.strftime('%d/%m/%Y %H:%M')]
            }
            df_summary = pd.DataFrame(summary_data)
            df_summary.to_excel(writer, sheet_name='Résumé', index=False)
            
            circuits_data = []
            for circuit in circuits:
                circuits_data.append({
                    'Numéro': circuit.number,
                    'Nom': circuit.name,
                    'Type': circuit.circuit_type.value,
                    'Protection': f"{circuit.protection_type or 'N/A'} {circuit.protection_rating or 0}A",
                    'Différentiel': f"{circuit.differential_rating}mA" if circuit.differential_rating else '',
                    'Câble (mm²)': circuit.cable_section,
                    'Type Câble': circuit.cable_type or '',
                    'Phase': circuit.phase or '',
                    'Puissance (W)': circuit.total_power,
                    'Longueur (m)': circuit.total_length,
                    'Points': circuit.current_points,
                    'Valide': 'Oui' if circuit.is_valid else 'Non'
                })
            
            df_circuits = pd.DataFrame(circuits_data)
            df_circuits.to_excel(writer, sheet_name='Circuits', index=False)
            
            elements_data = []
            for element in elements:
                elements_data.append({
                    'ID': element.id,
                    'Référence': element.reference or '',
                    'Nom': element.name,
                    'Type': element.element_type.value,
                    'Sous-type': element.sub_type or '',
                    'Fabricant': element.manufacturer or '',
                    'Puissance (W)': element.power_rating,
                    'Courant (A)': element.current_rating,
                    'Tension (V)': element.voltage,
                    'Position X': element.position_x,
                    'Position Y': element.position_y,
                    'Hauteur (m)': element.height,
                    'Rotation (°)': element.rotation,
                    'Couche': element.layer,
                    'Visible': 'Oui' if element.is_visible else 'Non'
                })
            
            df_elements = pd.DataFrame(elements_data)
            df_elements.to_excel(writer, sheet_name='Éléments', index=False)
            
            if elements:
                grouped_data = {}
                for element in elements:
                    etype = element.element_type.value
                    if etype not in grouped_data:
                        grouped_data[etype] = {
                            'Quantité': 0,
                            'Puissance Totale (W)': 0,
                            'Liste Références': []
                        }
                    grouped_data[etype]['Quantité'] += 1
                    grouped_data[etype]['Puissance Totale (W)'] += element.power_rating
                    if element.reference and element.reference not in grouped_data[etype]['Liste Références']:
                        grouped_data[etype]['Liste Références'].append(element.reference)
                
                summary_types_data = []
                for etype, data in grouped_data.items():
                    summary_types_data.append({
                        'Type': etype,
                        'Quantité': data['Quantité'],
                        'Puissance Totale (W)': data['Puissance Totale (W)'],
                        'Références': ', '.join(data['Liste Références'])
                    })
                
                df_types = pd.DataFrame(summary_types_data)
                df_types.to_excel(writer, sheet_name='Résumé par Type', index=False)
