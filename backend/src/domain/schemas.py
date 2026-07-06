from datetime import datetime

from pydantic import BaseModel, EmailStr, Field


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"


class UserOut(BaseModel):
    id: str
    nome: str
    email: str
    role: str

    model_config = {"from_attributes": True}


class RegisterIn(BaseModel):
    nome: str = Field(min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(min_length=4, max_length=128)
    cpf: str | None = Field(default=None, max_length=14)
    telefone: str | None = Field(default=None, max_length=30)
    endereco: str | None = Field(default=None, max_length=255)


class LoginIn(BaseModel):
    email: EmailStr
    password: str


class PasswordChangeIn(BaseModel):
    nova_senha: str = Field(min_length=4, max_length=128)
    confirmar_senha: str = Field(min_length=4, max_length=128)


class CustomerIn(BaseModel):
    nome: str = Field(min_length=2, max_length=120)
    email: EmailStr
    cpf: str = Field(min_length=11, max_length=14)
    telefone: str = Field(min_length=8, max_length=30)
    endereco: str = Field(min_length=5, max_length=255)


class CustomerOut(CustomerIn):
    id: str

    model_config = {"from_attributes": True}


class PetIn(BaseModel):
    customer_id: str
    nome: str = Field(min_length=2, max_length=120)
    peso: str = Field(max_length=30)
    idade: str = Field(max_length=30)
    tipo: str = Field(pattern="^(Cachorro|Gato|Coelho|Outro)$")


class PetOut(PetIn):
    id: str

    model_config = {"from_attributes": True}


class AppointmentIn(BaseModel):
    customer_id: str
    data_atendimento: datetime
    pago: bool = False
    observacao: str | None = None
    mensagem: str | None = None


class AppointmentUpdateIn(BaseModel):
    status: str | None = Field(default=None, max_length=40)
    pago: bool | None = None


class AppointmentOut(BaseModel):
    id: str
    customer_id: str
    data_atendimento: datetime
    status: str
    pago: bool
    observacao: str | None

    model_config = {"from_attributes": True}


class MessageIn(BaseModel):
    appointment_id: str
    texto: str = Field(min_length=1, max_length=2000)


class MessageOut(BaseModel):
    id: str
    appointment_id: str
    texto: str
    respondido: bool
    lida_por_cliente: bool
    lida_por_lojista: bool
    created_at: datetime

    model_config = {"from_attributes": True}
