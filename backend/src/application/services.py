from zoneinfo import ZoneInfo

from fastapi import HTTPException, status
from sqlalchemy import or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from src.domain.models import Appointment, Customer, Message, Pet, User
from src.domain.schemas import AppointmentIn, AppointmentUpdateIn, CustomerIn, MessageIn, PetIn, RegisterIn
from src.infrastructure.security import hash_password


async def create_user(db: AsyncSession, data: RegisterIn, role: str = "cliente") -> User:
    result = await db.execute(select(User).where(User.email == data.email))
    if result.scalar_one_or_none():
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Email ja cadastrado")
    user = User(email=data.email, nome=data.nome, password_hash=hash_password(data.password), role=role)
    db.add(user)
    await db.flush()
    if role == "cliente" and data.cpf and data.telefone and data.endereco:
        customer = Customer(
            user_id=user.id,
            nome=data.nome,
            email=data.email,
            cpf=data.cpf,
            telefone=data.telefone,
            endereco=data.endereco,
        )
        db.add(customer)
    await db.commit()
    await db.refresh(user)
    return user


async def ensure_admin(db: AsyncSession, email: str, password: str, name: str) -> None:
    result = await db.execute(select(User).where(User.email == email))
    if result.scalar_one_or_none():
        return
    db.add(User(email=email, nome=name, password_hash=hash_password(password), role="lojista"))
    await db.commit()


async def create_customer(db: AsyncSession, data: CustomerIn) -> Customer:
    result = await db.execute(select(Customer).where(or_(Customer.email == data.email, Customer.cpf == data.cpf)))
    if result.scalar_one_or_none():
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Email ou CPF ja cadastrado")
    customer = Customer(**data.model_dump())
    db.add(customer)
    await db.commit()
    await db.refresh(customer)
    return customer


async def list_customers(db: AsyncSession) -> list[Customer]:
    result = await db.execute(select(Customer).order_by(Customer.nome))
    return list(result.scalars().all())


async def create_pet(db: AsyncSession, data: PetIn, user: User) -> Pet:
    await ensure_customer_access(db, data.customer_id, user)
    pet = Pet(**data.model_dump())
    db.add(pet)
    await db.commit()
    await db.refresh(pet)
    return pet


async def list_pets(db: AsyncSession, user: User) -> list[Pet]:
    query = select(Pet).order_by(Pet.nome)
    if user.role != "lojista":
        customer = await customer_for_user(db, user)
        query = query.where(Pet.customer_id == customer.id)
    result = await db.execute(query)
    return list(result.scalars().all())


async def create_appointment(db: AsyncSession, data: AppointmentIn, user: User) -> Appointment:
    await ensure_customer_access(db, data.customer_id, user)
    values = data.model_dump(exclude={"mensagem"})
    if values["data_atendimento"].tzinfo is None:
        values["data_atendimento"] = values["data_atendimento"].replace(tzinfo=ZoneInfo("America/Sao_Paulo"))
    appointment = Appointment(**values)
    db.add(appointment)
    await db.flush()
    if data.mensagem:
        db.add(Message(appointment_id=appointment.id, texto=data.mensagem, lida_por_cliente=True))
    await db.commit()
    await db.refresh(appointment)
    return appointment


async def list_appointments(db: AsyncSession, user: User, status_filter: str | None = None, unread: bool = False) -> list[Appointment]:
    query = select(Appointment).order_by(Appointment.data_atendimento.desc())
    if user.role != "lojista":
        customer = await customer_for_user(db, user)
        query = query.where(Appointment.customer_id == customer.id)
    if status_filter:
        query = query.where(Appointment.status == status_filter)
    if unread:
        query = query.join(Message).where(Message.lida_por_lojista.is_(False))
    result = await db.execute(query)
    return list(result.scalars().unique().all())


async def update_appointment(db: AsyncSession, appointment_id: str, data: AppointmentUpdateIn) -> Appointment:
    appointment = await get_appointment(db, appointment_id)
    if data.status is not None:
        appointment.status = data.status
    if data.pago is not None:
        appointment.pago = data.pago
    await db.commit()
    await db.refresh(appointment)
    return appointment


async def create_message(db: AsyncSession, data: MessageIn, user: User) -> Message:
    appointment = await get_appointment(db, data.appointment_id)
    if user.role != "lojista":
        await ensure_customer_access(db, appointment.customer_id, user)
    message = Message(
        appointment_id=data.appointment_id,
        texto=data.texto,
        respondido=user.role == "lojista",
        lida_por_cliente=user.role != "lojista",
        lida_por_lojista=user.role == "lojista",
    )
    db.add(message)
    await db.commit()
    await db.refresh(message)
    return message


async def list_messages(db: AsyncSession, user: User) -> list[Message]:
    query = select(Message).join(Appointment).order_by(Message.created_at.desc())
    if user.role != "lojista":
        customer = await customer_for_user(db, user)
        query = query.where(Appointment.customer_id == customer.id)
    result = await db.execute(query)
    return list(result.scalars().all())


async def get_appointment(db: AsyncSession, appointment_id: str) -> Appointment:
    result = await db.execute(select(Appointment).where(Appointment.id == appointment_id))
    appointment = result.scalar_one_or_none()
    if not appointment:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Agendamento nao encontrado")
    return appointment


async def customer_for_user(db: AsyncSession, user: User) -> Customer:
    result = await db.execute(select(Customer).where(Customer.user_id == user.id))
    customer = result.scalar_one_or_none()
    if not customer:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Cliente nao vinculado ao usuario")
    return customer


async def ensure_customer_access(db: AsyncSession, customer_id: str, user: User) -> None:
    if user.role == "lojista":
        return
    customer = await customer_for_user(db, user)
    if customer.id != customer_id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Cliente sem acesso ao recurso")
