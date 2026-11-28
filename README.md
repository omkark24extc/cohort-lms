# Cohort LMS
React (Vite) + FastAPI. Password-less login: email + authenticator (TOTP) code.
Roles: Member, Manager, Admin, Super Admin (see `backend/app/core/roles.py`).

## Run backend
cd backend
python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env        # set SECRET_KEY and SUPER_ADMIN_EMAIL
uvicorn app.main:app --reload
# API docs: http://localhost:8000/docs   | tests: pytest

## Run frontend
cd frontend
cp .env.example .env
npm install && npm run dev   # http://localhost:5173

## First login
Sign up with the email you set as SUPER_ADMIN_EMAIL: it is auto-approved as Super Admin.
Everyone else signs up as a pending Member and must be approved from /manager.
