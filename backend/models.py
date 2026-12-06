"""SQLAlchemy ORM models for the portfolio database."""
from sqlalchemy import Boolean, Column, Integer, String, Text
from backend.database import Base
class Profile(Base):
    __tablename__ = "profile"
    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String(120), nullable=False)
    title = Column(String(120), nullable=False)
    tagline = Column(String(255), nullable=False, default="")
    bio = Column(Text, nullable=False, default="")
    location = Column(String(120), nullable=False, default="")
    email = Column(String(160), nullable=False)
    github_url = Column(String(255), nullable=False, default="")
    linkedin_url = Column(String(255), nullable=False, default="")
    avatar_url = Column(String(255), nullable=False, default="/assets/avatar-placeholder.svg")
    resume_url = Column(String(255), nullable=False, default="")
class Experience(Base):
    __tablename__ = "experience"
    id = Column(Integer, primary_key=True, index=True)
    role = Column(String(140), nullable=False)
    company = Column(String(160), nullable=False)
    location = Column(String(120), nullable=False, default="")
    start_date = Column(String(40), nullable=False)
    end_date = Column(String(40), nullable=False, default="")
    is_current = Column(Boolean, nullable=False, default=False)
    highlights_json = Column(Text, nullable=False, default="[]")
    tech_stack_json = Column(Text, nullable=False, default="[]")
class Project(Base):
    __tablename__ = "projects"
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(180), nullable=False)
    slug = Column(String(120), unique=True, nullable=False, index=True)
    summary = Column(Text, nullable=False)
    architecture_details = Column(Text, nullable=False, default="[]")
    repo_url = Column(String(255), nullable=False, default="")
    live_url = Column(String(255), nullable=False, default="")
    featured_order = Column(Integer, nullable=False, default=1)
    tech_stack_json = Column(Text, nullable=False, default="[]")
class Skill(Base):
    __tablename__ = "skills"
    id = Column(Integer, primary_key=True, index=True)
    category = Column(String(120), nullable=False, index=True)
    name = Column(String(120), nullable=False)
    proficiency_level = Column(Integer, nullable=False, default=85)
    display_order = Column(Integer, nullable=False, default=1)
class Certification(Base):
    __tablename__ = "certifications"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(180), nullable=False)
    issuer = Column(String(140), nullable=False)
    issue_date = Column(String(60), nullable=False, default="")
    credential_url = Column(String(255), nullable=False, default="")
class Education(Base):
    __tablename__ = "education"
    id = Column(Integer, primary_key=True, index=True)
    institution = Column(String(200), nullable=False)
    degree = Column(String(200), nullable=False)
    score = Column(String(80), nullable=False, default="")
    period = Column(String(80), nullable=False, default="")
    display_order = Column(Integer, nullable=False, default=1)