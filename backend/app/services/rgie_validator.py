from typing import List, Dict, Any, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.models.models import (
    Project, ElectricalElement, Circuit, CircuitType, ElementType, Room
)
from app.core.config import Regulation

class RGIEValidator:
    def __init__(self, regulation: Regulation = Regulation.RGIE):
        self.regulation = regulation
        self.rules = self._load_regulation_rules()
    
    def _load_regulation_rules(self) -> Dict[str, Any]:
        rules = {
            "RGIE": {
                "max_points_per_circuit": 8,
                "cable_sections": {
                    "lighting": 1.5,
                    "sockets": 2.5,
                    "specialized": 2.5,
                    "heating": 4.0
                },
                "protection_types": {
                    "lighting": "10A",
                    "sockets": "16A",
                    "specialized": "20A",
                    "heating": "20A"
                },
                "minimum_heights": {
                    "socket": 0.05,
                    "switch": 1.10,
                    "lighting": 2.20
                },
                "wet_area_requirements": {
                    "socket_ip_rating": "IP44",
                    "switch_distance_from_water": 0.6,
                    "socket_distance_from_water": 0.6
                },
                "circuit_specifics": {
                    "kitchen": {
                        "max_points": 6,
                        "min_cable_section": 2.5
                    },
                    "bathroom": {
                        "requires_differential": True,
                        "differential_rating": 30,
                        "socket_requirements": "IP44"
                    }
                }
            }
        }
        return rules.get(self.regulation.value, rules["RGIE"])
    
    async def validate_project(self, db: AsyncSession, project_id: int) -> Dict[str, Any]:
        result = {
            "is_valid": True,
            "errors": [],
            "warnings": [],
            "statistics": {},
            "circuit_validations": []
        }
        
        project_result = await db.execute(select(Project).where(Project.id == project_id))
        project = project_result.scalar_one_or_none()
        
        if not project:
            return {"is_valid": False, "errors": ["Project not found"]}
        
        circuits_result = await db.execute(
            select(Circuit).where(Circuit.project_id == project_id)
        )
        circuits = circuits_result.scalars().all()
        
        elements_result = await db.execute(
            select(ElectricalElement).where(ElectricalElement.project_id == project_id)
        )
        elements = elements_result.scalars().all()
        
        for circuit in circuits:
            circuit_validation = await self._validate_circuit(db, circuit, elements)
            result["circuit_validations"].append(circuit_validation)
            
            if not circuit_validation["is_valid"]:
                result["is_valid"] = False
                result["errors"].extend(circuit_validation["errors"])
            
            result["warnings"].extend(circuit_validation["warnings"])
        
        result["statistics"] = await self._calculate_statistics(db, project, circuits, elements)
        
        phase_balance = self._validate_phase_balance(circuits)
        if not phase_balance["is_balanced"]:
            result["warnings"].append(phase_balance["warning"])
        
        power_validation = self._validate_total_power(project)
        if not power_validation["is_valid"]:
            result["errors"].append(power_validation["error"])
        
        return result
    
    async def _validate_circuit(self, db: AsyncSession, circuit: Circuit, elements: List[ElectricalElement]) -> Dict[str, Any]:
        validation = {
            "circuit_id": circuit.id,
            "circuit_name": circuit.name,
            "is_valid": True,
            "errors": [],
            "warnings": []
        }
        
        circuit_elements = [e for e in elements if e.circuit_id == circuit.id]
        circuit.current_points = len(circuit_elements)
        
        max_points = self.rules["max_points_per_circuit"]
        if circuit.circuit_type == CircuitType.KITCHEN:
            max_points = self.rules["circuit_specifics"]["kitchen"]["max_points"]
        
        if len(circuit_elements) > max_points:
            validation["is_valid"] = False
            validation["errors"].append(
                f"Circuit {circuit.name} exceeds maximum points: {len(circuit_elements)}/{max_points}"
            )
        
        if len(circuit_elements) == 0 and not circuit.is_main_circuit:
            validation["warnings"].append(f"Circuit {circuit.name} has no elements")
        
        min_section = self.rules["cable_sections"].get(
            circuit.circuit_type.value, 1.5
        )
        if circuit.cable_section < min_section:
            validation["is_valid"] = False
            validation["errors"].append(
                f"Cable section too small for {circuit.circuit_type.value}: {circuit.cable_section}mm² (min: {min_section}mm²)"
            )
        
        for element in circuit_elements:
            element_validation = await self._validate_element(db, element)
            validation["warnings"].extend(element_validation["warnings"])
            if not element_validation["is_valid"]:
                validation["is_valid"] = False
                validation["errors"].extend(element_validation["errors"])
        
        circuit.total_power = sum(e.power_rating for e in circuit_elements)
        circuit.is_valid = validation["is_valid"]
        circuit.validation_errors = validation["errors"]
        
        return validation
    
    async def _validate_element(self, db: AsyncSession, element: ElectricalElement) -> Dict[str, Any]:
        validation = {
            "element_id": element.id,
            "element_name": element.name,
            "is_valid": True,
            "errors": [],
            "warnings": []
        }
        
        if element.element_type == ElementType.SOCKET:
            min_height = self.rules["minimum_heights"]["socket"]
            if element.height < min_height:
                validation["warnings"].append(
                    f"Socket {element.name} height below minimum: {element.height}m (min: {min_height}m)"
                )
        
        elif element.element_type == ElementType.COMMAND:
            min_height = self.rules["minimum_heights"]["switch"]
            if element.height < min_height:
                validation["warnings"].append(
                    f"Switch {element.name} height below minimum: {element.height}m (min: {min_height}m)"
                )
        
        if element.room_id:
            room_result = await db.execute(select(Room).where(Room.id == element.room_id))
            room = room_result.scalar_one_or_none()
            
            if room and room.is_wet_area:
                if element.element_type == ElementType.SOCKET:
                    ip_rating = element.specifications.get("ip_rating", "IP20")
                    min_ip = self.rules["wet_area_requirements"]["socket_ip_rating"]
                    if ip_rating < min_ip:
                        validation["is_valid"] = False
                        validation["errors"].append(
                            f"Socket {element.name} in wet area requires IP rating >= {min_ip}"
                        )
        
        if element.electrical_properties.get("current", 0) > element.current_rating:
            validation["is_valid"] = False
            validation["errors"].append(
                f"Element {element.name} current exceeds rating: {element.electrical_properties.get('current', 0)}A > {element.current_rating}A"
            )
        
        return validation
    
    async def _calculate_statistics(
        self, db: AsyncSession, project: Project, circuits: List[Circuit], elements: List[ElectricalElement]
    ) -> Dict[str, Any]:
        return {
            "total_elements": len(elements),
            "total_circuits": len(circuits),
            "total_power_kw": sum(c.total_power for c in circuits) / 1000,
            "total_cable_length_m": project.total_cable_length,
            "elements_by_type": self._count_by_type(elements),
            "circuits_by_type": self._count_circuits_by_type(circuits)
        }
    
    def _count_by_type(self, elements: List[ElectricalElement]) -> Dict[str, int]:
        counts = {}
        for element in elements:
            etype = element.element_type.value
            counts[etype] = counts.get(etype, 0) + 1
        return counts
    
    def _count_circuits_by_type(self, circuits: List[Circuit]) -> Dict[str, int]:
        counts = {}
        for circuit in circuits:
            ctype = circuit.circuit_type.value
            counts[ctype] = counts.get(ctype, 0) + 1
        return counts
    
    def _validate_phase_balance(self, circuits: List[Circuit]) -> Dict[str, Any]:
        phases = {"L1": 0, "L2": 0, "L3": 0}
        for circuit in circuits:
            if circuit.phase in phases:
                phases[circuit.phase] += circuit.total_power
        
        max_power = max(phases.values())
        min_power = min(phases.values())
        imbalance = (max_power - min_power) / max_power if max_power > 0 else 0
        
        if imbalance > 0.3:
            return {
                "is_balanced": False,
                "warning": f"Phase imbalance detected: {imbalance:.1%} (L1: {phases['L1']}W, L2: {phases['L2']}W, L3: {phases['L3']}W)",
                "phases": phases
            }
        
        return {"is_balanced": True, "phases": phases}
    
    def _validate_total_power(self, project: Project) -> Dict[str, Any]:
        if project.total_power > 18000:
            return {
                "is_valid": False,
                "error": f"Total power exceeds 18kVA limit: {project.total_power}W"
            }
        
        if project.total_power > 12000:
            return {
                "is_valid": True,
                "warning": f"Total power approaching limit: {project.total_power}W/18000W"
            }
        
        return {"is_valid": True}
    
    async def suggest_optimizations(self, db: AsyncSession, project_id: int) -> List[Dict[str, Any]]:
        suggestions = []
        
        circuits_result = await db.execute(
            select(Circuit).where(Circuit.project_id == project_id)
        )
        circuits = circuits_result.scalars().all()
        
        for circuit in circuits:
            if circuit.current_points < 4 and circuit.circuit_type != CircuitType.SPECIALIZED:
                suggestions.append({
                    "type": "merge_circuits",
                    "circuit_id": circuit.id,
                    "message": f"Circuit {circuit.name} has only {circuit.current_points} points. Consider merging with another circuit."
                })
            
            if circuit.circuit_type == CircuitType.SOCKETS and circuit.cable_section == 2.5 and circuit.current_points <= 5:
                suggestions.append({
                    "type": "cable_optimization",
                    "circuit_id": circuit.id,
                    "message": f"Circuit {circuit.name} could use 1.5mm² cable for better efficiency."
                })
        
        return suggestions
