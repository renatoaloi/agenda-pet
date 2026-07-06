# Repository Guidelines

## Project Structure & Module Organization

This repository is a generated project package for **AgendaPet**. Start with `Prompt.txt`, then use `Project.md` for product requirements and `config/` for technical constraints.

- `frontend/`: React + Vite + Tailwind application code. Keep UI routes, components, and assets here.
- `backend/`: Python FastAPI backend using SQLAlchemy and Alembic. Organize by clean architecture layers: domain, application, infrastructure, and API/controllers.
- `config/`: source-of-truth technical guidance, including Docker, login/JWT, Supabase/PostgreSQL, and security requirements.
- `docker/`: Docker and compose files when added.
- `storage/`: runtime data only. Do not edit, seed, or clean this folder manually.

## Build, Test, and Development Commands

No runnable app files are currently present. When implementation is added, prefer these standard commands:

- `cd frontend && npm install`: install frontend dependencies.
- `cd frontend && npm run dev`: run the Vite dev server.
- `cd frontend && npm run build`: build the production frontend.
- `cd backend && python -m venv .venv`: create a backend virtual environment.
- `cd backend && pip install -r requirements.txt`: install backend dependencies.
- `cd backend && pytest`: run backend tests.
- `cd backend && alembic upgrade head`: apply database migrations.

## Coding Style & Naming Conventions

Use TypeScript/React conventions in `frontend/`: components in `PascalCase`, hooks as `useSomething`, and utility files in `camelCase` or `kebab-case` consistently. Use 2-space indentation for frontend files.

Use Python conventions in `backend/`: modules and functions in `snake_case`, classes in `PascalCase`, and 4-space indentation. Keep business rules out of controllers; route handlers should delegate to services.

## Testing Guidelines

Backend tests should cover entity validation, duplicate record prevention, scheduling status changes, authorization boundaries, and message visibility. Name tests `test_*.py` and keep them near the backend test suite, for example `backend/tests/test_clients.py`.

Frontend tests, when added, should cover dashboard navigation, form validation, Brazilian date/time formatting, and role-based redirects.

## Commit & Pull Request Guidelines

This folder is not currently a Git repository, so no commit history conventions were found. Use concise imperative commits, for example `Add pet scheduling endpoint` or `Implement admin dashboard filters`.

Pull requests should include a short summary, test results, screenshots for UI changes, migration notes for database changes, and any required environment variables such as `VITE_API_BASE_URL` or backend secrets.

## Security & Configuration Tips

The frontend must communicate only with the backend REST API. Never expose `JWT_SECRET`, database URLs, private API keys, or sensitive credentials in `VITE_*` variables. Keep runtime uploads and SQLite data inside `storage/`, but do not manually modify that directory.
