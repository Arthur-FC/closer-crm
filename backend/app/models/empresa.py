from datetime import datetime, timezone

from sqlalchemy import DateTime, Integer, String
from sqlalchemy.orm import Mapped, mapped_column

from backend.app.database import Base


class Empresa(Base):
    __tablename__ = "empresas"

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        index=True,
    )

    nome: Mapped[str] = mapped_column(
        String(200),
        nullable=False,
        index=True,
    )

    cnpj: Mapped[str | None] = mapped_column(
        String(18),
        nullable=True,
        unique=True,
    )

    segmento: Mapped[str | None] = mapped_column(
        String(100),
        nullable=True,
    )

    cidade: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
        index=True,
    )

    estado: Mapped[str] = mapped_column(
        String(2),
        nullable=False,
    )

    telefone: Mapped[str | None] = mapped_column(
        String(20),
        nullable=True,
    )

    whatsapp: Mapped[str | None] = mapped_column(
        String(20),
        nullable=True,
    )

    site: Mapped[str | None] = mapped_column(
        String(255),
        nullable=True,
    )

    endereco: Mapped[str | None] = mapped_column(
        String(255),
        nullable=True,
    )

    origem_captacao: Mapped[str | None] = mapped_column(
        String(100),
        nullable=True,
    )

    status: Mapped[str] = mapped_column(
        String(30),
        default="Novo",
        server_default="Novo",
        nullable=False,
    )

    criado_em: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )
