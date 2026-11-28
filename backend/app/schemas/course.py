from datetime import date

from pydantic import BaseModel


class CourseIn(BaseModel):
    title: str
    description: str = ""
    duration_weeks: int = 4


class ModuleIn(BaseModel):
    title: str
    content: str = ""
    release_day: int = 0


class CohortIn(BaseModel):
    course_id: int
    name: str
    start_date: date
