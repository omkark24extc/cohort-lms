from datetime import date

from app.core.roles import has_permission
from app.services.drip import is_released


def test_role_hierarchy():
    assert has_permission("super_admin", "change_roles")
    assert not has_permission("admin", "change_roles")
    assert has_permission("manager", "approve_users")
    assert not has_permission("member", "approve_users")


def test_drip():
    assert is_released(date(2026, 1, 1), 7, today=date(2026, 1, 8))
    assert not is_released(date(2026, 1, 1), 7, today=date(2026, 1, 7))
