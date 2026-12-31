
from typing import Literal

from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from backend.app.database import get_db
from backend.app.models import Empresa
from backend.app.schemas.empresa import (
    EmpresaCreate,
    EmpresaUpdate,
    EmpresaResponse,
)
from backend.app.routes.gemini import router as gemini_router
from backend.app.routes.captacao import router as captacao_router


app = FastAPI(
    title="Closer CRM API",
    description="API de inteligência comercial e gestão de leads.",
    version="1.0.0",
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


# MODELO PARA ATUALIZAÇÃO DO STATUS

class EmpresaStatusUpdate(BaseModel):
    status: Literal[
        "Novo",
        "Em contato",
        "Interessado",
        "Negociação",
        "Convertido",
        "Perdido",
    ]


# REGISTRO DAS ROTAS

app.include_router(gemini_router)
app.include_router(captacao_router)


# ROTAS PRINCIPAIS

@app.get("/")
def home():
    return {
        "message": "Closer CRM API está funcionando!",
        "status": "online",
        "version": "1.0.0",
    }


@app.get("/health")
def health():
    return {
        "status": "healthy",
        "application": "Closer CRM",
    }


# LISTAR EMPRESAS

@app.get("/empresas", response_model=list[EmpresaResponse])
def listar_empresas(db: Session = Depends(get_db)):
    empresas = (
        db.query(Empresa)
        .order_by(Empresa.id.desc())
        .all()
    )

    return empresas


# CADASTRAR EMPRESA

@app.post(
    "/empresas",
    response_model=EmpresaResponse,
    status_code=201,
)
def cadastrar_empresa(
    empresa: EmpresaCreate,
    db: Session = Depends(get_db),
):
    nova_empresa = Empresa(**empresa.model_dump())

    try:
        db.add(nova_empresa)
        db.commit()
        db.refresh(nova_empresa)

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Já existe uma empresa com esse CNPJ.",
        )

    return nova_empresa


# EDITAR EMPRESA

@app.put(
    "/empresas/{empresa_id}",
    response_model=EmpresaResponse,
)
def editar_empresa(
    empresa_id: int,
    dados: EmpresaUpdate,
    db: Session = Depends(get_db),
):
    empresa = db.query(Empresa).filter(
        Empresa.id == empresa_id
    ).first()

    if empresa is None:
        raise HTTPException(
            status_code=404,
            detail="Empresa não encontrada.",
        )

    try:
        for campo, valor in dados.model_dump().items():
            setattr(empresa, campo, valor)

        db.commit()
        db.refresh(empresa)

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Já existe uma empresa com esse CNPJ.",
        )

    return empresa


# EXCLUIR EMPRESA

@app.delete("/empresas/{empresa_id}")
def excluir_empresa(
    empresa_id: int,
    db: Session = Depends(get_db),
):
    empresa = db.query(Empresa).filter(
        Empresa.id == empresa_id
    ).first()

    if empresa is None:
        raise HTTPException(
            status_code=404,
            detail="Empresa não encontrada.",
        )

    db.delete(empresa)
    db.commit()

    return {
        "message": "Empresa excluída com sucesso.",
        "id": empresa_id,
    }


# ATUALIZAR STATUS

@app.patch(
    "/empresas/{empresa_id}/status",
    response_model=EmpresaResponse,
)
def atualizar_status_empresa(
    empresa_id: int,
    dados: EmpresaStatusUpdate,
    db: Session = Depends(get_db),
):
    empresa = db.query(Empresa).filter(
        Empresa.id == empresa_id
    ).first()

    if empresa is None:
        raise HTTPException(
            status_code=404,
            detail="Empresa não encontrada.",
        )

    empresa.status = dados.status

    db.commit()
    db.refresh(empresa)

    return empresa
