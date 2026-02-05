from sqlalchemy import Column, Integer, String, Float, Text, Boolean, DateTime, ForeignKey, Enum, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from enum import Enum as PyEnum
from app.core.database import Base

class UserRole(PyEnum):
    ADMIN = "admin"
    ELECTRICIAN = "electrician"
    CLIENT = "client"
    VIEWER = "viewer"

class Regulation(PyEnum):
    RGIE = "RGIE"
    NFC_15_100 = "NFC-15-100"
    NEN_1010 = "NEN-1010"

class ElementType(PyEnum):
    PROTECTION = "protection"
    COMMAND = "command"
    SOCKET = "socket"
    LIGHTING = "lighting"
    SPECIALIZED = "specialized"
    CONDUIT = "conduit"
    HOME_AUTOMATION = "home_automation"
    RENEWABLE = "renewable"

class CircuitType(PyEnum):
    LIGHTING = "lighting"
    SOCKETS = "sockets"
    KITCHEN = "kitchen"
    BATHROOM = "bathroom"
    HEATING = "heating"
    AIR_CONDITIONING = "air_conditioning"
    RENEWABLE = "renewable"
    SPECIALIZED = "specialized"

class ProjectStatus(PyEnum):
    DRAFT = "draft"
    IN_PROGRESS = "in_progress"
    VALIDATED = "validated"
    APPROVED = "approved"
    COMPLETED = "completed"

class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    username = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    full_name = Column(String)
    role = Column(Enum(UserRole), default=UserRole.CLIENT)
    is_active = Column(Boolean, default=True)
    phone = Column(String)
    company = Column(String)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    projects = relationship("Project", back_populates="owner", cascade="all, delete-orphan")
    comments = relationship("Comment", back_populates="author")

class Project(Base):
    __tablename__ = "projects"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False, index=True)
    description = Column(Text)
    address = Column(String)
    owner_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    status = Column(Enum(ProjectStatus), default=ProjectStatus.DRAFT)
    regulation = Column(Enum(Regulation), default=Regulation.RGIE)
    total_power = Column(Float, default=0.0)
    total_cable_length = Column(Float, default=0.0)
    estimated_cost = Column(Float, default=0.0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    owner = relationship("User", back_populates="projects")
    levels = relationship("Level", back_populates="project", cascade="all, delete-orphan")
    electrical_elements = relationship("ElectricalElement", back_populates="project", cascade="all, delete-orphan")
    validations = relationship("ValidationReport", back_populates="project", cascade="all, delete-orphan")
    comments = relationship("Comment", back_populates="project", cascade="all, delete-orphan")

class Level(Base):
    __tablename__ = "levels"
    
    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=False)
    name = Column(String, nullable=False)
    floor_number = Column(Integer, default=0)
    height = Column(Float, default=2.8)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    project = relationship("Project", back_populates="levels")
    rooms = relationship("Room", back_populates="level", cascade="all, delete-orphan")

class Room(Base):
    __tablename__ = "rooms"
    
    id = Column(Integer, primary_key=True, index=True)
    level_id = Column(Integer, ForeignKey("levels.id"), nullable=False)
    name = Column(String, nullable=False)
    room_type = Column(String)
    area = Column(Float, default=0.0)
    width = Column(Float, default=0.0)
    length = Column(Float, default=0.0)
    position_x = Column(Float, default=0.0)
    position_y = Column(Float, default=0.0)
    is_wet_area = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    level = relationship("Level", back_populates="rooms")
    walls = relationship("Wall", back_populates="room", cascade="all, delete-orphan")

class Wall(Base):
    __tablename__ = "walls"
    
    id = Column(Integer, primary_key=True, index=True)
    room_id = Column(Integer, ForeignKey("rooms.id"), nullable=False)
    length = Column(Float, nullable=False)
    thickness = Column(Float, default=0.2)
    angle = Column(Float, default=0.0)
    start_x = Column(Float, default=0.0)
    start_y = Column(Float, default=0.0)
    end_x = Column(Float, default=0.0)
    end_y = Column(Float, default=0.0)
    wall_type = Column(String)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    room = relationship("Room", back_populates="walls")

class ElectricalElement(Base):
    __tablename__ = "electrical_elements"
    
    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=False)
    room_id = Column(Integer, ForeignKey("rooms.id"), nullable=True)
    circuit_id = Column(Integer, ForeignKey("circuits.id"), nullable=True)
    
    element_type = Column(Enum(ElementType), nullable=False)
    sub_type = Column(String)
    reference = Column(String)
    manufacturer = Column(String)
    
    name = Column(String, nullable=False)
    description = Column(Text)
    
    position_x = Column(Float, default=0.0)
    position_y = Column(Float, default=0.0)
    height = Column(Float, default=1.3)
    rotation = Column(Float, default=0.0)
    
    specifications = Column(JSON, default={})
    electrical_properties = Column(JSON, default={})
    
    power_rating = Column(Float, default=0.0)
    current_rating = Column(Float, default=0.0)
    voltage = Column(Float, default=230.0)
    
    layer = Column(String, default="electrical")
    is_visible = Column(Boolean, default=True)
    is_locked = Column(Boolean, default=False)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    project = relationship("Project", back_populates="electrical_elements")
    circuit = relationship("Circuit", back_populates="elements")

class Circuit(Base):
    __tablename__ = "circuits"
    
    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=False)
    
    name = Column(String, nullable=False)
    circuit_type = Column(Enum(CircuitType), nullable=False)
    number = Column(Integer, nullable=False)
    
    protection_type = Column(String)
    protection_rating = Column(Float)
    differential_rating = Column(Float)
    
    cable_section = Column(Float, default=1.5)
    cable_type = Column(String)
    cable_color = Column(String)
    
    phase = Column(String)
    max_points = Column(Integer, default=8)
    current_points = Column(Integer, default=0)
    
    total_power = Column(Float, default=0.0)
    total_length = Column(Float, default=0.0)
    estimated_cost = Column(Float, default=0.0)
    
    is_main_circuit = Column(Boolean, default=False)
    is_valid = Column(Boolean, default=True)
    validation_errors = Column(JSON, default=[])
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    project = relationship("Project")
    elements = relationship("ElectricalElement", back_populates="circuit")

class ValidationReport(Base):
    __tablename__ = "validation_reports"
    
    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=False)
    created_by = Column(Integer, ForeignKey("users.id"))
    
    regulation = Column(Enum(Regulation), nullable=False)
    is_valid = Column(Boolean, default=True)
    
    total_elements = Column(Integer, default=0)
    valid_elements = Column(Integer, default=0)
    invalid_elements = Column(Integer, default=0)
    warnings = Column(JSON, default=[])
    errors = Column(JSON, default=[])
    
    power_balance = Column(JSON, default={})
    phase_balance = Column(JSON, default={})
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    project = relationship("Project", back_populates="validations")

class Comment(Base):
    __tablename__ = "comments"
    
    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=False)
    author_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    
    content = Column(Text, nullable=False)
    position_x = Column(Float)
    position_y = Column(Float)
    
    is_resolved = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    project = relationship("Project", back_populates="comments")
    author = relationship("User", back_populates="comments")
