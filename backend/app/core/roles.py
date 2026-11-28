"""Role hashmap: one dict drives permissions and post-login redirect."""
BASE = {"view_courses", "track_progress"}

ROLE_CONFIG = {
    "member": {"level": 1, "redirect": "/dashboard", "permissions": BASE},
    "manager": {"level": 2, "redirect": "/manager",
                "permissions": BASE | {"approve_users", "view_cohorts"}},
    "admin": {"level": 3, "redirect": "/admin",
              "permissions": BASE | {"approve_users", "view_cohorts",
                                     "manage_courses", "manage_cohorts"}},
    "super_admin": {"level": 4, "redirect": "/super-admin",
                    "permissions": BASE | {"approve_users", "view_cohorts",
                                           "manage_courses", "manage_cohorts",
                                           "change_roles"}},
}


def has_permission(role: str, permission: str) -> bool:
    return permission in ROLE_CONFIG.get(role, {}).get("permissions", set())
