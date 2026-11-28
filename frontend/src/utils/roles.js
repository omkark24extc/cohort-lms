// Mirrors backend ROLE_CONFIG (UX only; the backend is the real enforcer).
export const ROLE_LABEL = {
  member: "Member", manager: "Manager", admin: "Admin", super_admin: "Super Admin",
};
export const ROLES = Object.keys(ROLE_LABEL);
