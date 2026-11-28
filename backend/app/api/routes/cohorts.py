from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.api.deps import require_permission
from app.core.roles import has_permission
from app.db.session import get_db
from app.models import Cohort, Course, Enrollment, Module, User
from app.schemas.course import CohortIn
from app.services.drip import is_released, release_date

router = APIRouter(prefix="/cohorts", tags=["cohorts"])


@router.get("")
def list_cohorts(db: Session = Depends(get_db),
                 user: User = Depends(require_permission("view_courses"))):
    joined = {e.cohort_id for e in db.query(Enrollment).filter_by(user_id=user.id)}
    out = []
    for c in db.query(Cohort):
        course = db.get(Course, c.course_id)
        out.append({"id": c.id, "name": c.name, "course_title": course.title,
                    "start_date": c.start_date.isoformat(), "joined": c.id in joined})
    return out


@router.post("")
def create_cohort(body: CohortIn, db: Session = Depends(get_db),
                  _: User = Depends(require_permission("manage_cohorts"))):
    if not db.get(Course, body.course_id):
        raise HTTPException(404, "Course not found")
    c = Cohort(**body.model_dump())
    db.add(c)
    db.commit()
    return {"id": c.id, "name": c.name}


@router.post("/{cohort_id}/join")
def join(cohort_id: int, db: Session = Depends(get_db),
         user: User = Depends(require_permission("track_progress"))):
    if not db.get(Cohort, cohort_id):
        raise HTTPException(404, "Cohort not found")
    if not db.query(Enrollment).filter_by(user_id=user.id, cohort_id=cohort_id).first():
        db.add(Enrollment(user_id=user.id, cohort_id=cohort_id))
        db.commit()
    return {"joined": True}


@router.get("/{cohort_id}/modules")
def cohort_modules(cohort_id: int, db: Session = Depends(get_db),
                   user: User = Depends(require_permission("view_courses"))):
    c = db.get(Cohort, cohort_id)
    if not c:
        raise HTTPException(404, "Cohort not found")
    staff = has_permission(user.role, "manage_courses")
    if not staff and not db.query(Enrollment).filter_by(user_id=user.id, cohort_id=cohort_id).first():
        raise HTTPException(403, "Join this cohort first")
    mods = db.query(Module).filter_by(course_id=c.course_id).order_by(Module.release_day)
    out = []
    for m in mods:
        released = staff or is_released(c.start_date, m.release_day)
        out.append({"id": m.id, "title": m.title, "released": released,
                    "release_date": release_date(c.start_date, m.release_day).isoformat(),
                    "content": m.content if released else None})
    return out
