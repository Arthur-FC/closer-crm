
from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from backend.app.database import get_db
from backend.app.models import Empresa
from backend.app.schemas.empresa import EmpresaCreate, EmpresaResponse
from backend.app.routes.gemini import router as gemini_router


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


# Registro das rotas de inteligência artificial
app.include_router(gemini_router)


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


@app.get("/empresas", response_model=list[EmpresaResponse])
def listar_empresas(db: Session = Depends(get_db)):
    empresas = (
        db.query(Empresa)
        .order_by(Empresa.id.desc())
        .all()
    )

    return empresas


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
