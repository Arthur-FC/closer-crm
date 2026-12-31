
import logging
from typing import Literal

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from backend.app.services.gemini_service import gerar_mensagem


logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/gemini",
    tags=["Inteligência Artificial"],
)


class MensagemRequest(BaseModel):
    nome: str = Field(min_length=2, max_length=200)
    segmento: str | None = None
    cidade: str = Field(min_length=2, max_length=100)
    estado: str = Field(min_length=2, max_length=2)
    site: str | None = None

    estilo: Literal[
        "consultiva",
        "direta",
        "relacionamento"
    ] = "consultiva"


@router.post("/gerar-mensagem")
def criar_mensagem(dados: MensagemRequest):
    try:
        mensagem = gerar_mensagem(dados.model_dump())

        return {
            "mensagem": mensagem,
            "status": "sucesso",
        }

    except ValueError as erro:
        logger.exception("Erro de configuração do Gemini")
        raise HTTPException(
            status_code=400,
            detail=str(erro),
        )

    except Exception:
        logger.exception("Erro inesperado ao gerar mensagem com Gemini")
        raise HTTPException(
            status_code=502,
            detail="Falha na comunicação com o serviço Gemini.",
        )
