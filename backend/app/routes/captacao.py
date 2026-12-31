
import logging

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from backend.app.services.captacao_service import buscar_empresas


logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/captacao",
    tags=["Captação de empresas"],
)


class CaptacaoRequest(BaseModel):
    cidade: str = Field(min_length=2, max_length=100)
    estado: str = Field(min_length=2, max_length=2)
    segmento: str | None = Field(default=None, max_length=100)
    limite: int = Field(default=50, ge=1, le=500)


@router.post("/buscar")
async def captar_empresas(dados: CaptacaoRequest):
    try:
        empresas = await buscar_empresas(
            cidade=dados.cidade,
            estado=dados.estado,
            segmento=dados.segmento,
            limite=dados.limite,
        )

        return {
            "status": "sucesso",
            "total": len(empresas),
            "empresas": empresas,
        }

    except ValueError as erro:
        raise HTTPException(
            status_code=400,
            detail=str(erro),
        )

    except RuntimeError as erro:
        logger.exception("Falha na captação de empresas")
        raise HTTPException(
            status_code=502,
            detail=str(erro),
        )

    except Exception:
        logger.exception("Erro inesperado durante a captação")
        raise HTTPException(
            status_code=500,
            detail="Erro interno durante a captação de empresas.",
        )
