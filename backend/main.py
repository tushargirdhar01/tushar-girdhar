"""FastAPI application serving live SQL portfolio APIs and static frontend assets."""
from contextlib import asynccontextmanager
from pathlib import Path
from typing import List, Optional
from fastapi import Depends, FastAPI, Response
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from sqlalchemy.orm import Session
from backend.database import Base, engine, get_db
from backend.models import Certification, Education, Experience, Profile, Project, Skill
from backend.schemas import (
    CertificationOut,
    EducationOut,
    ExperienceOut,
    PortfolioOut,
    ProfileOut,
    ProjectOut,
    SkillOut,
    parse_json_list,
)
BASE_DIR = Path(__file__).resolve().parent.parent
FRONTEND_DIR = BASE_DIR / "frontend"
ASSETS_DIR = BASE_DIR / "assets"
@asynccontextmanager
async def lifespan(_app: FastAPI):
    """Ensure SQL tables exist before handling requests."""
    Base.metadata.create_all(bind=engine)
    yield

app = FastAPI(
    title="Tushar Girdhar | SQL-Driven Engineering Portfolio",
    version="1.0.0",
    lifespan=lifespan,
)
app.mount("/assets", StaticFiles(directory=str(ASSETS_DIR)), name="assets")
app.mount("/static", StaticFiles(directory=str(FRONTEND_DIR)), name="static")
def serialize_experience(row: Experience) -> ExperienceOut:
    return ExperienceOut(
        id=row.id,
        role=row.role,
        company=row.company,
        location=row.location,
        start_date=row.start_date,
        end_date=row.end_date,
        is_current=row.is_current,
        highlights=parse_json_list(row.highlights_json),
        tech_stack=[str(item) for item in parse_json_list(row.tech_stack_json)],
    )
def serialize_project(row: Project) -> ProjectOut:
    return ProjectOut(
        id=row.id,
        title=row.title,
        slug=row.slug,
        summary=row.summary,
        architecture_details=parse_json_list(row.architecture_details),
        repo_url=row.repo_url,
        live_url=row.live_url,
        featured_order=row.featured_order,
        tech_stack=[str(item) for item in parse_json_list(row.tech_stack_json)],
    )

@app.get("/", include_in_schema=False)
def serve_index() -> FileResponse:
    """Serve the dynamic frontend shell."""
    return FileResponse(
        FRONTEND_DIR / "index.html",
        headers={"Cache-Control": "no-store"},
    )
@app.get("/api/health")
def health_check():
    """Simple health probe."""
    return {"status": "ok"}
@app.get("/api/portfolio", response_model=PortfolioOut)
def get_portfolio(response: Response, db: Session = Depends(get_db)) -> PortfolioOut:
    """Fetch complete portfolio payload directly from SQL on every request."""
    response.headers["Cache-Control"] = "no-store, no-cache, must-revalidate"
    profile = db.query(Profile).order_by(Profile.id.asc()).first()
    experiences = db.query(Experience).order_by(Experience.id.asc()).all()
    projects = db.query(Project).order_by(Project.featured_order.asc(), Project.id.asc()).all()
    skills = db.query(Skill).order_by(Skill.display_order.asc(), Skill.id.asc()).all()
    certifications = db.query(Certification).order_by(Certification.id.asc()).all()
    education = db.query(Education).order_by(Education.display_order.asc(), Education.id.asc()).all()

    return PortfolioOut(
        profile=ProfileOut.model_validate(profile) if profile else None,
        experience=[serialize_experience(e) for e in experiences],
        projects=[serialize_project(p) for p in projects],
        skills=[SkillOut.model_validate(s) for s in skills],
        certifications=[CertificationOut.model_validate(c) for c in certifications],
        education=[EducationOut.model_validate(ed) for ed in education],
    )
@app.get("/api/profile", response_model=Optional[ProfileOut])
def get_profile(response: Response, db: Session = Depends(get_db)):
    response.headers["Cache-Control"] = "no-store"
    profile = db.query(Profile).order_by(Profile.id.asc()).first()
    return ProfileOut.model_validate(profile) if profile else None
@app.get("/api/experience", response_model=List[ExperienceOut])
def get_experience(response: Response, db: Session = Depends(get_db)):
    response.headers["Cache-Control"] = "no-store"
    rows = db.query(Experience).order_by(Experience.id.asc()).all()
    return [serialize_experience(r) for r in rows]
@app.get("/api/projects", response_model=List[ProjectOut])
def get_projects(response: Response, db: Session = Depends(get_db)):
    response.headers["Cache-Control"] = "no-store"
    rows = db.query(Project).order_by(Project.featured_order.asc(), Project.id.asc()).all()
    return [serialize_project(r) for r in rows]
@app.get("/api/skills", response_model=List[SkillOut])
def get_skills(response: Response, db: Session = Depends(get_db)):
    response.headers["Cache-Control"] = "no-store"
    rows = db.query(Skill).order_by(Skill.display_order.asc(), Skill.id.asc()).all()
    return [SkillOut.model_validate(r) for r in rows]

@app.get("/api/certifications", response_model=List[CertificationOut])
def get_certifications(response: Response, db: Session = Depends(get_db)):
    response.headers["Cache-Control"] = "no-store"
    rows = db.query(Certification).order_by(Certification.id.asc()).all()
    return [CertificationOut.model_validate(r) for r in rows]
@app.get("/api/education", response_model=List[EducationOut])
def get_education(response: Response, db: Session = Depends(get_db)):
    response.headers["Cache-Control"] = "no-store"
    rows = db.query(Education).order_by(Education.display_order.asc(), Education.id.asc()).all()
    return [EducationOut.model_validate(r) for r in rows]