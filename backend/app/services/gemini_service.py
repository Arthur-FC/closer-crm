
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
    estilo = empresa.get("estilo", "consultiva")

    dados_empresa = f"""
Nome: {nome}
Segmento: {segmento}
Cidade: {cidade}
Estado: {estado}
Site: {site}
"""

    estilos = {
        "consultiva": """
Abordagem consultiva:
- Demonstre interesse em compreender o contexto da empresa.
- Utilize linguagem profissional e cordial.
- Convide o contato para uma conversa sobre possíveis necessidades.
""",

        "direta": """
Abordagem direta:
- Seja objetivo e vá ao ponto.
- Apresente a intenção de iniciar uma conversa comercial.
- Termine com uma pergunta simples e clara.
""",

        "relacionamento": """
Abordagem de relacionamento:
- Priorize a criação de uma conexão profissional.
- Utilize linguagem próxima, natural e respeitosa.
- Demonstre abertura para conhecer melhor a empresa.
""",
    }

    instrucao = f"""
Você é um especialista em prospecção comercial B2B.

Sua tarefa é criar uma primeira mensagem de contato
comercial personalizada para a empresa apresentada.

ESTILO ESCOLHIDO:
{estilos.get(estilo, estilos["consultiva"])}

REGRAS OBRIGATÓRIAS:

1. Escreva em português brasileiro.
2. Produza entre 2 e 4 frases.
3. Utilize somente as informações fornecidas.
4. Nunca invente produtos, serviços, resultados,
   dificuldades ou necessidades da empresa.
5. Não diga que conhece, acompanha, pesquisou,
   observou ou descobriu a empresa.
6. Não utilize expressões como "soube que",
   "vi que", "notei que" ou "percebi que".
7. Não transforme o segmento em uma afirmação
   sobre a atuação da empresa além do dado fornecido.
8. Utilize cidade e segmento naturalmente quando disponíveis.
9. Não prometa resultados comerciais.
10. Não utilize linguagem agressiva de vendas.
11. Termine com uma pergunta simples que incentive
    o início de uma conversa.
12. Não inclua título, explicações ou observações.

A mensagem deve parecer escrita por um profissional
que deseja iniciar um relacionamento comercial,
e não por um robô.

Retorne exclusivamente o texto da mensagem.
"""

    try:
        resposta = cliente.models.generate_content(
            model=settings.GEMINI_MODEL,
            contents=dados_empresa,
            config=types.GenerateContentConfig(
                system_instruction=instrucao,
                temperature=0.6,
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
