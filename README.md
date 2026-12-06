# Tushar Girdhar — SQL-Driven Software Engineer Portfolio
Dynamic portfolio web application built with **HTML5, CSS3, Vanilla ES6+ JavaScript** and **Python (FastAPI + SQLAlchemy + SQLite)**.
## Live SQL Content Flow
All portfolio content lives in SQL (`portfolio.db` by default) and is loaded dynamically via `GET /api/portfolio`:
- `seed.py`: Creates all 6 tables (`profile`, `experience`, `projects`, `skills`, `certifications`, `education`) and seeds resume data.
- `update_db.py`: CLI helper to inspect, insert, update, or delete rows without writing raw SQL.
### Common `update_db.py` Commands
```bash
# List rows in a table
python update_db.py list --table projects
# Swap the placeholder SVG to your transparent PNG cutout
python update_db.py swap-avatar /assets/my-avatar.png
# Update a profile field
python update_db.py update --table profile --id 1 --set tagline="Backend Engineer • Python • FastAPI • Distributed Systems"
# Insert a new skill
python update_db.py insert --table skills --set "category=Core Technologies & Languages" --set name=Redis --set proficiency_level=85 --set display_order=9
# Delete a row by ID
python update_db.py delete --table skills --id 22
```
### Switching to PostgreSQL or MySQL
Set `DATABASE_URL` before running `seed.py` or `uvicorn`:
```bash
set DATABASE_URL=postgresql+psycopg2://user:password@localhost:5432/portfolio
```