from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.api.deps import require_permission
from app.db.session import get_db
from app.models import Course, Module, User
from app.schemas.course import CourseIn, ModuleIn

router = APIRouter(prefix="/courses", tags=["courses"])


@router.get("")
def list_courses(db: Session = Depends(get_db),
                 _: User = Depends(require_permission("view_courses"))):
    return [{"id": c.id, "title": c.title, "description": c.description,
             "duration_weeks": c.duration_weeks} for c in db.query(Course)]


@router.post("")
def create_course(body: CourseIn, db: Session = Depends(get_db),
                  _: User = Depends(require_permission("manage_courses"))):
    c = Course(**body.model_dump())
    db.add(c)
    db.commit()
    return {"id": c.id, "title": c.title}


@router.post("/{course_id}/modules")
def add_module(course_id: int, body: ModuleIn, db: Session = Depends(get_db),
               _: User = Depends(require_permission("manage_courses"))):
    if not db.get(Course, course_id):
        raise HTTPException(404, "Course not found")
    m = Module(course_id=course_id, **body.model_dump())
    db.add(m)
    db.commit()
    return {"id": m.id, "title": m.title}
