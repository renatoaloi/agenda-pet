from fastapi import APIRouter, Depends, Query
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from src.application import services
from src.domain.models import User
from src.domain.schemas import (
    AppointmentIn,
    AppointmentOut,
    AppointmentUpdateIn,
    CustomerIn,
    CustomerOut,
    LoginIn,
    MessageIn,
    MessageOut,
    PasswordChangeIn,
    PetIn,
    PetOut,
    RegisterIn,
    TokenOut,
    UserOut,
)
from src.infrastructure.database import get_db
from src.infrastructure.rate_limit import rate_limit
from src.infrastructure.security import create_access_token, get_current_user, hash_password, require_admin, verify_password

router = APIRouter(prefix="/api")


@router.get("/health")
async def health() -> dict[str, str]:
    return {"status": "ok"}


@router.post("/auth/register", response_model=UserOut, status_code=201, dependencies=[Depends(rate_limit)])
async def register(data: RegisterIn, db: AsyncSession = Depends(get_db)) -> User:
    return await services.create_user(db, data)


@router.post("/auth/token", response_model=TokenOut, dependencies=[Depends(rate_limit)])
async def token(data: LoginIn, db: AsyncSession = Depends(get_db)) -> TokenOut:
    result = await db.execute(select(User).where(User.email == data.email))
    user = result.scalar_one_or_none()
    if not user or not verify_password(data.password, user.password_hash):
        from fastapi import HTTPException, status

        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Credenciais invalidas")
    return TokenOut(access_token=create_access_token(user))


@router.get("/auth/me", response_model=UserOut)
async def me(user: User = Depends(get_current_user)) -> User:
    return user


@router.put("/auth/password", dependencies=[Depends(rate_limit)])
async def change_password(
    data: PasswordChangeIn,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> dict[str, str]:
    if data.nova_senha != data.confirmar_senha:
        from fastapi import HTTPException, status

        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Senhas diferentes")
    user.password_hash = hash_password(data.nova_senha)
    await db.commit()
    return {"mensagem": "Senha alterada com sucesso"}


@router.post("/customers", response_model=CustomerOut, status_code=201)
async def create_customer(
    data: CustomerIn,
    _: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    return await services.create_customer(db, data)


@router.get("/customers", response_model=list[CustomerOut])
async def customers(_: User = Depends(require_admin), db: AsyncSession = Depends(get_db)):
    return await services.list_customers(db)


@router.get("/customers/me", response_model=CustomerOut)
async def my_customer(user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await services.customer_for_user(db, user)


@router.post("/pets", response_model=PetOut, status_code=201)
async def create_pet(data: PetIn, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await services.create_pet(db, data, user)


@router.get("/pets", response_model=list[PetOut])
async def pets(user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await services.list_pets(db, user)


@router.post("/appointments", response_model=AppointmentOut, status_code=201)
async def create_appointment(
    data: AppointmentIn,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    return await services.create_appointment(db, data, user)


@router.get("/appointments", response_model=list[AppointmentOut])
async def appointments(
    status: str | None = Query(default=None),
    unread: bool = Query(default=False),
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    return await services.list_appointments(db, user, status, unread)


@router.put("/appointments/{appointment_id}", response_model=AppointmentOut)
async def appointment_update(
    appointment_id: str,
    data: AppointmentUpdateIn,
    _: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    return await services.update_appointment(db, appointment_id, data)


@router.post("/messages", response_model=MessageOut, status_code=201)
async def create_message(data: MessageIn, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await services.create_message(db, data, user)


@router.get("/messages", response_model=list[MessageOut])
async def messages(user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await services.list_messages(db, user)
