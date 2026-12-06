"""Initialize SQL tables and seed Tushar Girdhar's resume data."""
import json
from backend.database import Base, SessionLocal, engine
from backend.models import Certification, Education, Experience, Profile, Project, Skill
def seed_database(reset: bool = True) -> None:
    """Create schema tables and populate portfolio data."""
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        if reset:
            db.query(Profile).delete()
            db.query(Experience).delete()
            db.query(Project).delete()
            db.query(Skill).delete()
            db.query(Certification).delete()
            db.query(Education).delete()
            db.commit()
        if db.query(Profile).count() == 0:
            profile = Profile(
                full_name="Tushar Girdhar",
                title="Software Engineer",
                tagline="Backend Systems • Python • FastAPI & Django • PySpark • MySQL Optimization",
                bio=(
                    "Python Developer with 2+ years of experience building and maintaining backend "
                    "applications using Python, Django, FastAPI, and PySpark. Strong in REST API "
                    "development, MySQL query optimization, and data-pipeline debugging, with 2,300+ "
                    "production defects resolved and hands-on projects in idempotent transaction "
                    "processing and real-time messaging."
                ),
                location="India",
                email="girdhartushar01@gmail.com",
                github_url="https://github.com/tushargirdhar01",
                linkedin_url="https://www.linkedin.com/in/tushargirdhar01",
                avatar_url="/assets/tushar-girdhar_pi.png",
                resume_url="",
            )
            db.add(profile)
        if db.query(Experience).count() == 0:
            exp = Experience(
                role="Associate Software Engineer",
                company="FinThrive India Pvt Ltd",
                location="India",
                start_date="Jun 2024",
                end_date="Oct 2026",
                is_current=False,
                highlights_json=json.dumps([
                    {
                        "label": "Backend Troubleshooting",
                        "detail": (
                            "Resolved 2,300+ production issues (750+ complex defects) across Python "
                            "and SQL layers, clearing ~90 file-processing defects in 3 days (60%+ faster "
                            "than the 7-8 day baseline) during peak cycles."
                        ),
                    },
                    {
                        "label": "ETL & PySpark Pipelines",
                        "detail": (
                            "Maintained fault-tolerant Python and PySpark ingestion pipelines processing "
                            "500K+ records per cycle, fixing schema and transformation edge cases to "
                            "prevent silent data drops."
                        ),
                    },
                    {
                        "label": "Database Optimization",
                        "detail": (
                            "Refactored MySQL queries, B-Tree indexes, and stored procedures for Python "
                            "workflows, cutting batch query latency by ~35% while preserving data integrity."
                        ),
                    },
                    {
                        "label": "CI/CD & Testing",
                        "detail": (
                            "Streamlined GitHub Actions pipelines with automated pytest validation suites, "
                            "reducing manual release checks and deployment turnaround by ~40%."
                        ),
                    },
                ]),
                tech_stack_json=json.dumps([
                    "Python",
                    "PySpark",
                    "MySQL",
                    "Stored Procedures",
                    "B-Tree Indexing",
                    "pytest",
                    "GitHub Actions",
                ]),
            )
            db.add(exp)
        if db.query(Project).count() == 0:
            projects = [
                Project(
                    title="Vaultify - Digital Banking & Transaction Processing Platform",
                    slug="vaultify-digital-banking",
                    summary=(
                        "ACID-compliant digital banking engine featuring idempotent fund transfers, "
                        "an immutable double-entry ledger, and an automated reconciliation pipeline."
                    ),
                    architecture_details=json.dumps([
                        {
                            "label": "Backend & Design",
                            "detail": (
                                "Developed modular account, balance, and fund-transfer services using "
                                "Python, OOP, Strategy, and Factory design patterns."
                            ),
                        },
                        {
                            "label": "Transaction Integrity",
                            "detail": (
                                "Implemented ACID-compliant transfers with idempotency keys and an "
                                "immutable double-entry ledger, preventing duplicate or partial debits "
                                "during retries and failures."
                            ),
                        },
                        {
                            "label": "Reconciliation Engine",
                            "detail": (
                                "Built an automated reconciliation job that cross-checks ledger entries "
                                "against account balances and flags mismatches, backed by indexed MySQL "
                                "schemas and optimized stored procedures."
                            ),
                        },
                    ]),                    repo_url="https://github.com/tushargirdhar01",
                    live_url="",
                    featured_order=1,
                    tech_stack_json=json.dumps([
                        "Python",
                        "Django",
                        "FastAPI",
                        "REST APIs",
                        "MySQL",
                        "Docker",
                        "GitHub Actions",
                    ]),
                ),
                Project(
                    title="Convera - Real-Time Messaging Web Application",
                    slug="convera-realtime-messaging",
                    summary=(
                        "Asynchronous real-time messaging platform engineered for ordered, "
                        "zero-loss delivery using per-chat sequence numbers and WebSocket gap recovery."
                    ),
                    architecture_details=json.dumps([
                        {
                            "label": "Backend Architecture",
                            "detail": (
                                "Built asynchronous FastAPI and WebSocket services for real-time messaging, "
                                "group management, user presence, and persistent message history."
                            ),
                        },
                        {
                            "label": "Reliable Delivery",
                            "detail": (
                                "Implemented per-chat sequence numbers, idempotent client message IDs, and "
                                "automatic gap recovery on reconnect, ensuring no lost, duplicate, or "
                                "out-of-order messages."
                            ),
                        },
                        {
                            "label": "Database & Performance",
                            "detail": (
                                "Designed indexed MySQL schemas and optimized Pydantic serialization and "
                                "async handling to reduce query latency and API response time."
                            ),
                        },
                    ]),                    repo_url="https://github.com/tushargirdhar01",
                    live_url="",
                    featured_order=2,
                    tech_stack_json=json.dumps([
                        "Python",
                        "FastAPI",
                        "Django",
                        "REST APIs",
                        "WebSockets",
                        "MySQL",
                        "Docker",
                        "GitHub Actions",
                    ]),
                ),
            ]
            db.add_all(projects)
        if db.query(Skill).count() == 0:
            skills_by_category = [
                (
                    "Core Technologies & Languages",
                    [
                        ("Python", 96),
                        ("PySpark", 90),
                        ("Django", 90),
                        ("FastAPI", 92),
                        ("Java (Core & OOPS)", 84),
                        ("REST APIs", 94),
                        ("OOPS & Design Patterns", 90),
                        ("SDLC", 88),
                    ],
                ),
                (                    "Frontend & Web Technologies",
                    [
                        ("HTML5", 90),
                        ("CSS3", 86),
                        ("Tailwind CSS", 84),
                        ("Bootstrap", 82),
                        ("JavaScript", 84),
                    ],
                ),
                (
                    "Database Management & Optimization",
                    [
                        ("MySQL", 94),
                        ("Schema Design", 92),
                        ("Stored Procedures", 88),
                        ("Query Optimization & Indexing", 93),
                    ],
                ),
                (
                    "DevOps, Tools & Methodologies",
                    [
                        ("CI/CD Pipelines (Github Actions)", 88),
                        ("Docker", 86),
                        ("Git", 92),
                        ("AI-Assisted Development (Cursor, Claude)", 92),
                    ],
                ),
            ]
            order = 1
            for category, items in skills_by_category:
                for name, level in items:
                    db.add(
                        Skill(                            category=category,
                            name=name,
                            proficiency_level=level,
                            display_order=order,
                        )
                    )
                    order += 1
        if db.query(Certification).count() == 0:
            certs = [
                Certification(
                    name="Python Skill Certification",
                    issuer="HackerRank",
                    issue_date="November 2026",
                    credential_url="",
                ),
                Certification(
                    name="Core JAVA with Data Structures & Algorithms",
                    issuer="Coding Ninjas",
                    issue_date="December 2022",
                    credential_url="",
                ),
            ]
            db.add_all(certs)
        if db.query(Education).count() == 0:
            education_rows = [
                Education(
                    institution="The Technological Institute of Textile & Sciences, Bhiwani",
                    degree="Bachelor of Technology - Computer Engineering",
                    score="Final CGPA: 7.5",
                    period="Passed in 2024",
                    display_order=1,
                ),                Education(
                    institution="Bhiwani Public School, Bhiwani",
                    degree="Central Board of Secondary Education - Class XII",
                    score="Final CGPA: 7.2",
                    period="Passed in 2020",
                    display_order=2,
                ),
            ]
            db.add_all(education_rows)
        db.commit()
        print("Database initialized and seeded successfully.")
    finally:
        db.close()
if __name__ == "__main__":
    seed_database(reset=True)
                    