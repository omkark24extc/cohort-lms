from datetime import date, timedelta


def release_date(cohort_start: date, release_day: int) -> date:
    return cohort_start + timedelta(days=release_day)


def is_released(cohort_start: date, release_day: int, today: date | None = None) -> bool:
    return (today or date.today()) >= release_date(cohort_start, release_day)
