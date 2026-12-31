
from google import genai
from google.genai import types

from backend.app.config import settings


def gerar_mensagem(empresa: dict) -> str:
    if not settings.GEMINI_API_KEY:
        raise ValueError(
            "A chave da API do Gemini não está configurada."
        )

    cliente = genai.Client(
        api_key=settings.GEMINI_API_KEY,
        http_options=types.HttpOptions(
            timeout=30000,
            retry_options=types.HttpRetryOptions(
                attempts=1,
            ),
        ),
    )

    nome = empresa.get("nome", "")
    segmento = empresa.get("segmento") or "Não informado"
    cidade = empresa.get("cidade", "")
    estado = empresa.get("estado", "")
    site = empresa.get("site") or "Não informado"

    dados_empresa = f"""
    Nome: {nome}
    Segmento: {segmento}
    Cidade: {cidade}
    Estado: {estado}
    Site: {site}
    """

    instrucao = """
    Você é um especialista em comunicação comercial B2B.

    Crie uma mensagem inicial de prospecção comercial
    personalizada para a empresa apresentada.

    Regras:
    - Escreva em português brasileiro.
    - Use tom profissional, natural e cordial.
    - Seja breve: entre 2 e 4 frases.
    - Não invente informações sobre a empresa.
    - Não afirme conhecer produtos ou serviços
      que não foram informados.
    - Não prometa resultados.
    - Não use linguagem agressiva de vendas.
    - Termine com uma pergunta simples para iniciar
      uma conversa.
    - Retorne somente o texto da mensagem.
    """

    try:
        resposta = cliente.models.generate_content(
            model=settings.GEMINI_MODEL,
            contents=dados_empresa,
            config=types.GenerateContentConfig(
                system_instruction=instrucao,
                temperature=0.7,
                max_output_tokens=300,
            ),
        )

        mensagem = (resposta.text or "").strip()

        if not mensagem:
            raise RuntimeError(
                "O Gemini não retornou uma mensagem."
            )

        return mensagem

    finally:
        cliente.close()
