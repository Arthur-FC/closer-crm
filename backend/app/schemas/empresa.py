
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class EmpresaCreate(BaseModel):
    nome: str = Field(min_length=2, max_length=200)
    cnpj: str | None = Field(default=None, max_length=18)
    segmento: str | None = Field(default=None, max_length=100)
    cidade: str = Field(min_length=2, max_length=100)
    estado: str = Field(min_length=2, max_length=2)
    telefone: str | None = Field(default=None, max_length=20)
    whatsapp: str | None = Field(default=None, max_length=20)
    site: str | None = Field(default=None, max_length=255)
    endereco: str | None = Field(default=None, max_length=255)
    origem_captacao: str | None = Field(default=None, max_length=100)


class EmpresaUpdate(BaseModel):
    nome: str = Field(min_length=2, max_length=200)
    cnpj: str | None = Field(default=None, max_length=18)
    segmento: str | None = Field(default=None, max_length=100)
    cidade: str = Field(min_length=2, max_length=100)
    estado: str = Field(min_length=2, max_length=2)
    telefone: str | None = Field(default=None, max_length=20)
    whatsapp: str | None = Field(default=None, max_length=20)
    site: str | None = Field(default=None, max_length=255)
    endereco: str | None = Field(default=None, max_length=255)
    origem_captacao: str | None = Field(default=None, max_length=100)


class EmpresaResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    nome: str
    cnpj: str | None
    segmento: str | None
    cidade: str
    estado: str
    telefone: str | None
    whatsapp: str | None
    site: str | None
    endereco: str | None
    origem_captacao: str | None
    status: str
    criado_em: datetime
