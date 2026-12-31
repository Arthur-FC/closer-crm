
import logging
import httpx

logger = logging.getLogger(__name__)

OVERPASS_URL = "https://overpass-api.de/api/interpreter"


SEGMENTOS = {
    "restaurante": [
        'node["amenity"="restaurant"]',
        'way["amenity"="restaurant"]',
        'relation["amenity"="restaurant"]',
    ],
    "lanchonete": [
        'node["amenity"="fast_food"]',
        'way["amenity"="fast_food"]',
    ],
    "academia": [
        'node["leisure"="fitness_centre"]',
        'way["leisure"="fitness_centre"]',
    ],
    "clinica": [
        'node["amenity"="clinic"]',
        'way["amenity"="clinic"]',
    ],
    "farmacia": [
        'node["amenity"="pharmacy"]',
        'way["amenity"="pharmacy"]',
    ],
    "hotel": [
        'node["tourism"="hotel"]',
        'way["tourism"="hotel"]',
    ],
    "mercado": [
        'node["shop"="supermarket"]',
        'way["shop"="supermarket"]',
    ],
    "loja": [
        'node["shop"]',
        'way["shop"]',
    ],
}


async def buscar_empresas(
    cidade: str,
    estado: str,
    segmento: str | None = None,
    limite: int = 50,
):
    cidade = cidade.strip()
    estado = estado.strip().upper()

    localizacao = f"{cidade}, {estado}, Brasil"

    async with httpx.AsyncClient(timeout=90) as client:
        try:
            geo_response = await client.get(
                "https://nominatim.openstreetmap.org/search",
                params={
                    "q": localizacao,
                    "format": "json",
                    "limit": 1,
                },
                headers={
                    "User-Agent": "CloserCRM/1.0"
                },
            )

            geo_response.raise_for_status()
            locais = geo_response.json()

            if not locais:
                raise ValueError("Localização não encontrada.")

            area_id = int(locais[0]["osm_id"])
            osm_type = locais[0]["osm_type"]

            if osm_type == "relation":
                area_id += 3600000000
            elif osm_type == "way":
                area_id += 2400000000
            else:
                raise ValueError(
                    "Não foi possível identificar a área da cidade."
                )

            if segmento:
                chave = segmento.strip().lower()
                filtros = SEGMENTOS.get(chave)

                if not filtros:
                    raise ValueError(
                        "Segmento ainda não disponível para busca."
                    )
            else:
                filtros = [
                    'node["name"]["shop"]',
                    'way["name"]["shop"]',
                    'node["name"]["amenity"]',
                    'way["name"]["amenity"]',
                    'node["name"]["office"]',
                    'way["name"]["office"]',
                ]

            consultas = "\n".join(
                f"{filtro}(area.searchArea);"
                for filtro in filtros
            )

            query = f"""
            [out:json][timeout:60];
            area({area_id})->.searchArea;
            (
                {consultas}
            );
            out center tags;
            """

            response = await client.post(
                OVERPASS_URL,
                data={"data": query},
                headers={
                    "User-Agent": "CloserCRM/1.0"
                },
            )

            response.raise_for_status()
            elementos = response.json().get("elements", [])

            empresas = []
            encontrados = set()

            for item in elementos:
                tags = item.get("tags", {})
                nome = tags.get("name")

                if not nome:
                    continue

                identificador = (
                    nome.strip().lower(),
                    tags.get("addr:street", ""),
                )

                if identificador in encontrados:
                    continue

                encontrados.add(identificador)

                empresas.append({
                    "nome": nome,
                    "segmento": segmento or "Não informado",
                    "cidade": cidade,
                    "estado": estado,
                    "telefone": tags.get("phone"),
                    "whatsapp": tags.get("contact:whatsapp"),
                    "site": tags.get("website") or tags.get("contact:website"),
                    "endereco": tags.get("addr:street"),
                    "cnpj": None,
                    "origem_captacao": "OpenStreetMap",
                })

                if len(empresas) >= limite:
                    break

            return empresas

        except httpx.HTTPError:
            logger.exception("Erro ao consultar OpenStreetMap")
            raise RuntimeError(
                "Não foi possível consultar o serviço de captação."
            )
