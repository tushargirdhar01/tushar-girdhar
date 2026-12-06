"""CLI helper for inspecting, inserting, updating, and deleting portfolio SQL rows.
Examples:
  python update_db.py list --table projects
  python update_db.py update --table profile --id 1 --set avatar_url=/assets/my-avatar.png
  python update_db.py insert --table skills --set category="Core Technologies & Languages" --set name=Redis --set proficiency_level=82 --set display_order=9
  python update_db.py delete --table skills --id 22
  python update_db.py swap-avatar /assets/my-avatar.png
"""
import argparse
import json
import sys
from typing import Any, Dict
from sqlalchemy import Boolean, Integer
from backend.database import Base, SessionLocal, engine
from backend.models import Certification, Education, Experience, Profile, Project, Skill
TABLE_MAP = {
    "profile": Profile,
    "experience": Experience,
    "projects": Project,
    "skills": Skill,
    "certifications": Certification,
    "education": Education,
}
def coerce_value(model: Any, field: str, raw_val: str) -> Any:
    """Coerce CLI string values to the target SQLAlchemy column type."""
    if not hasattr(model, field):
        valid = [c.name for c in model.__table__.columns]
        raise ValueError(f"Unknown column '{field}' for {model.__tablename__}. Valid: {valid}")    col = model.__table__.columns[field]
    if isinstance(col.type, Boolean):
        return raw_val.strip().lower() in {"1", "true", "yes", "y", "on"}
    if isinstance(col.type, Integer):
        return int(raw_val)
    return raw_val
def parse_kv_pairs(model: Any, pairs: list[str]) -> Dict[str, Any]:
    """Parse key=value CLI arguments into a typed dictionary."""
    data: Dict[str, Any] = {}
    for pair in pairs:
        if "=" not in pair:
            raise ValueError(f"Expected key=value format, got: {pair}")
        key, val = pair.split("=", 1)
        data[key.strip()] = coerce_value(model, key.strip(), val)
    return data
def row_to_dict(row: Any) -> Dict[str, Any]:
    """Serialize a SQLAlchemy row object to a plain dict for printing."""
    result = {}
    for col in row.__table__.columns:
        val = getattr(row, col.name)
        if col.name.endswith("_json") or col.name == "architecture_details":
            try:
                val = json.loads(val)
            except Exception:
                pass
        result[col.name] = val
    return result

def cmd_list(args: argparse.Namespace) -> None:
    model = TABLE_MAP[args.table]
    db = SessionLocal()
    try:
        rows = db.query(model).all()
        print(json.dumps([row_to_dict(r) for r in rows], indent=2))
    finally:
        db.close()
def cmd_update(args: argparse.Namespace) -> None:
    model = TABLE_MAP[args.table]
    updates = parse_kv_pairs(model, args.set)
    db = SessionLocal()
    try:
        row = db.query(model).filter(model.id == args.id).first()
        if not row:
            print(f"No row found in '{args.table}' with id={args.id}", file=sys.stderr)
            sys.exit(1)
        for key, value in updates.items():
            setattr(row, key, value)
        db.commit()
        db.refresh(row)
        print(f"Updated {args.table} id={args.id}:")
        print(json.dumps(row_to_dict(row), indent=2))
    finally:
        db.close()


def cmd_insert(args: argparse.Namespace) -> None:
    model = TABLE_MAP[args.table]
    fields = parse_kv_pairs(model, args.set)
    db = SessionLocal()
    try:
        row = model(**fields)
        db.add(row)
        db.commit()
        db.refresh(row)
        print(f"Inserted into {args.table} (id={row.id}):")
        print(json.dumps(row_to_dict(row), indent=2))
    finally:
        db.close()
def cmd_delete(args: argparse.Namespace) -> None:
    model = TABLE_MAP[args.table]
    db = SessionLocal()
    try:
        row = db.query(model).filter(model.id == args.id).first()
        if not row:
            print(f"No row found in '{args.table}' with id={args.id}", file=sys.stderr)
            sys.exit(1)
        db.delete(row)
        db.commit()
        print(f"Deleted row id={args.id} from '{args.table}'.")
    finally:
        db.close()

def cmd_swap_avatar(args: argparse.Namespace) -> None:
    db = SessionLocal()
    try:
        profile = db.query(Profile).first()
        if not profile:
            print("No profile record found. Run seed.py first.", file=sys.stderr)
            sys.exit(1)
        profile.avatar_url = args.avatar_url
        db.commit()
        print(f"Updated profile.avatar_url -> {profile.avatar_url}")
    finally:
        db.close()
def main() -> None:
    Base.metadata.create_all(bind=engine)
    parser = argparse.ArgumentParser(
        description="Manage SQL portfolio content without writing manual SQL.",
        formatter_class=argparse.RawTextHelpFormatter,
    )
    sub = parser.add_subparsers(dest="command", required=True)
    p_list = sub.add_parser("list", help="List all rows in a table")
    p_list.add_argument("--table", required=True, choices=TABLE_MAP.keys())
    p_list.set_defaults(func=cmd_list)
    p_update = sub.add_parser("update", help="Update columns of a row by ID")
    p_update.add_argument("--table", required=True, choices=TABLE_MAP.keys())
    p_update.add_argument("--id", required=True, type=int)
    p_update.add_argument("--set", action="append", required=True, help="Column assignment key=value")
    p_update.set_defaults(func=cmd_update)
    p_insert = sub.add_parser("insert", help="Insert a new row into a table")
    p_insert.add_argument("--table", required=True, choices=TABLE_MAP.keys())
    p_insert.add_argument("--set", action="append", required=True, help="Column assignment key=value")
    p_insert.set_defaults(func=cmd_insert)
    p_delete = sub.add_parser("delete", help="Delete a row by ID")
    p_delete.add_argument("--table", required=True, choices=TABLE_MAP.keys())
    p_delete.add_argument("--id", required=True, type=int)
    p_delete.set_defaults(func=cmd_delete)
    p_avatar = sub.add_parser("swap-avatar", help="Quickly switch profile avatar_url")
    p_avatar.add_argument("avatar_url", help="Path such as /assets/my-avatar.png")
    p_avatar.set_defaults(func=cmd_swap_avatar)
    args = parser.parse_args()
    args.func(args)
if __name__ == "__main__":
    main()