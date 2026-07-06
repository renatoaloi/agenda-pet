# AgendaPet

AgendaPet é um SaaS para agendamento de transporte de pets. Clientes cadastram pets, criam agendamentos e trocam mensagens. Lojistas acessam um painel administrativo para acompanhar agenda, filtrar status e responder clientes.

## Stack

- Frontend: React, Vite, TypeScript e Tailwind.
- Backend: FastAPI, SQLAlchemy async, Alembic, JWT e bcrypt.
- Banco: PostgreSQL via `DATABASE_URL`, compatível com Supabase como PostgreSQL gerenciado.
- Docker: compose com frontend, backend e Postgres local para desenvolvimento.

## Variáveis de ambiente

Backend (`backend/.env`):

```env
DATABASE_URL=postgresql+asyncpg://user:password@host:5432/database
JWT_SECRET=troque-este-valor
JWT_ALGORITHM=HS256
JWT_EXPIRY=3600
CORS_ORIGINS=http://localhost:5173,http://localhost:8080
ADMIN_EMAIL=admin@agendapet.com.br
ADMIN_PASSWORD=1234
ADMIN_NAME=Lojista
```

Frontend (`frontend/.env`):

```env
VITE_API_BASE_URL=http://localhost:8000/api
```

Nunca coloque `JWT_SECRET`, `DATABASE_URL`, service role, anon key ou qualquer segredo em variáveis `VITE_*`.

## Rodar com Docker Compose

```bash
docker compose up --build
```

Serviços:

- Frontend: `http://localhost:8080`
- Backend: `http://localhost:8000/api/health`
- Admin inicial: `admin@agendapet.com.br` / `1234`

O compose monta `./storage:/storage` e aguarda a saúde da API antes de iniciar o frontend.

## Desenvolvimento manual

Backend:

```bash
cd backend
python -m venv .venv
pip install -r requirements.txt
alembic upgrade head
uvicorn src.main:app --reload
```

Frontend:

```bash
cd frontend
npm install
npm run dev
```

## Segurança e arquitetura

O frontend se comunica exclusivamente com o backend via REST API. O Supabase deve ser usado apenas como PostgreSQL gerenciado através do backend e nunca via SDK ou chave no navegador.

Rotas privadas exigem `Authorization: Bearer <token>`. Login, cadastro e reset de senha têm rate limit simples no backend. Senhas são armazenadas com bcrypt e tokens JWT possuem expiração.

## Validação final

Antes de publicar, execute migrações, build do frontend e inicialização do backend. Confirme que não há segredos no bundle frontend, que CORS de produção usa origens restritas e que `JWT_SECRET` está configurado com valor forte.
