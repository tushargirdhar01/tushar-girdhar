"""Pydantic schemas and JSON serialization helpers for portfolio API responses."""
import json
from typing import Any, List, Optional
from pydantic import BaseModel, ConfigDict
def parse_json_list(raw_value: Optional[str]) -> List[Any]:
    """Safely decode a JSON array column into a Python list."""
    if not raw_value:
        return []
    try:
        parsed = json.loads(raw_value)
        return parsed if isinstance(parsed, list) else [parsed]
    except (json.JSONDecodeError, TypeError):
        return [item.strip() for item in str(raw_value).split(",") if item.strip()]
class ProfileOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    full_name: str
    title: str
    tagline: str
    bio: str
    location: str
    email: str
    github_url: str
    linkedin_url: str
    avatar_url: str
    resume_url: str
class ExperienceHighlight(BaseModel):
    label: str
    detail: str
class ExperienceOut(BaseModel):
    id: int
    role: str
    company: str
    location: str
    start_date: str
    end_date: str
    is_current: bool
    highlights: List[Any]
    tech_stack: List[str]


class SkillOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    category: str
    name: str
    proficiency_level: int
    display_order: int
class CertificationOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    issuer: str
    issue_date: str
    credential_url: str
class EducationOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    institution: str
    degree: str
    score: str
    period: str
    display_order: int
class ProjectOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    title: str
    slug: str
    summary: str
    architecture_details: List[dict] = []
    repo_url: Optional[str] = ""
    live_url: Optional[str] = ""
    featured_order: int = 0
    tech_stack: List[str] = []
class PortfolioOut(BaseModel):
    profile: Optional[ProfileOut]
    experience: List[ExperienceOut]
    projects: List[ProjectOut]
    skills: List[SkillOut]
    certifications: List[CertificationOut]
    education: List[EducationOut]