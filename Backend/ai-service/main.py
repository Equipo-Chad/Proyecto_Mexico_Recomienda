import json
import math
import os
import time
from typing import Any

from fastapi import FastAPI, HTTPException
from google import genai
from google.genai import errors, types
from pydantic import BaseModel, Field

app = FastAPI(title="México Recomienda - Microservicio de IA")

# Cliente de Gemini
# auto-load .env
import os
for _env_path in (".env", "../.env"):
    if os.path.exists(_env_path):
        with open(_env_path, encoding="utf-8-sig") as _f:
            for _line in _f:
                _line = _line.strip()
                if _line and not _line.startswith("#") and "=" in _line:
                    _k, _v = _line.split("=", 1)
                    os.environ.setdefault(_k.strip(), _v.strip().strip('"').strip("'"))

client = genai.Client()


class PreferenciasViaje(BaseModel):
    destino: str
    dias: int = Field(ge=1, le=30)
    presupuesto_mxn: float = Field(gt=0)
    personas: int = Field(ge=1)
    viajan_ninos: bool
    preferencias_texto: str = ""
    servicios_disponibles: list[dict[str, Any]] = Field(default_factory=list)


def distancia_haversine_km(
    lat1: float, lon1: float, lat2: float, lon2: float
) -> float:
    radio_tierra_km = 6371.0
    phi1 = math.radians(lat1)
    phi2 = math.radians(lat2)
    d_phi = math.radians(lat2 - lat1)
    d_lambda = math.radians(lon2 - lon1)

    a = (
        math.sin(d_phi / 2) ** 2
        + math.cos(phi1) * math.cos(phi2) * math.sin(d_lambda / 2) ** 2
    )
    return 2 * radio_tierra_km * math.atan2(math.sqrt(a), math.sqrt(1 - a))


def extraer_coordenadas(servicio: dict[str, Any]) -> tuple[float, float] | None:
    lat = servicio.get("lat", servicio.get("latitud"))
    lon = servicio.get("lon", servicio.get("longitud"))
    if lat is None or lon is None:
        return None
    try:
        return float(lat), float(lon)
    except (TypeError, ValueError):
        return None


def similitud_coseno(vec_a: list[float], vec_b: list[float]) -> float:
    if not vec_a or not vec_b or len(vec_a) != len(vec_b):
        return 0.0
    dot = sum(a * b for a, b in zip(vec_a, vec_b))
    norm_a = math.sqrt(sum(a * a for a in vec_a))
    norm_b = math.sqrt(sum(b * b for b in vec_b))
    if norm_a == 0.0 or norm_b == 0.0:
        return 0.0
    return max(0.0, min(1.0, dot / (norm_a * norm_b)))


def calcular_similitudes_embedding(
    preferencias: PreferenciasViaje, servicios: list[dict[str, Any]]
) -> list[float]:
    if not servicios:
        return []

    consulta = (
        f"Destino: {preferencias.destino}. "
        f"Viajan niños: {'si' if preferencias.viajan_ninos else 'no'}. "
        f"{preferencias.preferencias_texto}".strip()
    )

    textos_servicios = [
        " ".join(
            str(s.get(campo, ""))
            for campo in ("nombre", "titulo", "descripcion", "categoria", "ubicacion")
            if s.get(campo)
        ).strip()
        or json.dumps(s, ensure_ascii=False)
        for s in servicios
    ]

    try:
        resp_consulta = client.models.embed_content(
            model=os.getenv("GEMINI_EMBEDDING_MODEL", "gemini-embedding-001"),
            contents=consulta,
        )
        resp_servicios = client.models.embed_content(
            model=os.getenv("GEMINI_EMBEDDING_MODEL", "gemini-embedding-001"),
            contents=textos_servicios,
        )
        vec_consulta = resp_consulta.embeddings[0].values
        scores = [
            similitud_coseno(vec_consulta, emb.values)
            for emb in resp_servicios.embeddings
        ]
        if len(scores) == len(servicios):
            return scores
    except Exception as error:
        print(f"Aviso en embeddings, usando respaldo léxico: {error}")

    tokens_consulta = set(consulta.lower().split())
    scores_fallback = []
    for texto in textos_servicios:
        tokens_srv = set(texto.lower().split())
        if not tokens_consulta or not tokens_srv:
            scores_fallback.append(0.5)
        else:
            inter = len(tokens_consulta & tokens_srv)
            scores_fallback.append(min(1.0, 0.3 + inter / max(1, len(tokens_consulta))))
    return scores_fallback


def optimizar_candidatos_mochila(
    datos: PreferenciasViaje,
) -> list[dict[str, Any]]:
    servicios = datos.servicios_disponibles
    if not servicios:
        return []

    similitudes = calcular_similitudes_embedding(datos, servicios)

    # Coordenada de referencia (primer servicio con coordenadas válidas)
    coords_lista = [extraer_coordenadas(s) for s in servicios]
    ref_coord = next((c for c in coords_lista if c is not None), None)

    candidatos_con_peso: list[tuple[int, float, dict[str, Any]]] = []
    for idx, srv in enumerate(servicios):
        costo_raw = srv.get(
            "costo_estimado",
            srv.get("precio", srv.get("precio_mxn", 0)),
        )
        try:
            costo_val = float(costo_raw)
        except (TypeError, ValueError):
            costo_val = 0.0

        # Peso discreto en MXN (mínimo 1 para evitar división por cero en DP)
        peso = max(1, int(round(costo_val)))

        sim_score = similitudes[idx] if idx < len(similitudes) else 0.5
        bonus_sustentable = (
            0.25
            if any(
                k in json.dumps(srv, ensure_ascii=False).lower()
                for k in ("sustentable", "ecoturismo", "comunitario", "local")
            )
            else 0.0
        )

        # Penalización suave por distancia con Haversine respecto al punto de referencia
        penalizacion_dist = 0.0
        if ref_coord is not None and coords_lista[idx] is not None:
            dist_km = distancia_haversine_km(
                ref_coord[0],
                ref_coord[1],
                coords_lista[idx][0],
                coords_lista[idx][1],
            )
            penalizacion_dist = min(0.4, dist_km / 250.0)

        texto_srv_lower = json.dumps(srv, ensure_ascii=False).lower()
        es_extremo = any(k in texto_srv_lower for k in ("extremo", "rapel", "alpinismo", "moto", "atv"))
        ajuste_ninos = (-0.35 if es_extremo else 0.15) if datos.viajan_ninos else 0.0
        permite_ninos_srv = srv.get("permite_ninos", True)
        if datos.viajan_ninos:
            if permite_ninos_srv is False:
                ajuste_ninos -= 0.85
            else:
                ajuste_ninos += 0.20
        valor_utilidad = max(0.05, sim_score + bonus_sustentable + ajuste_ninos - penalizacion_dist)
        candidatos_con_peso.append((peso, valor_utilidad, srv))

    capacidad = max(1, int(round(datos.presupuesto_mxn)))
    n = len(candidatos_con_peso)

    # Programación dinámica de mochila 0/1 acotando capacidad si el presupuesto es muy grande
    max_dp_cap = 200000
    if capacidad <= max_dp_cap:
        dp = [[0.0] * (capacidad + 1) for _ in range(n + 1)]
        for i in range(1, n + 1):
            peso_i, val_i, _ = candidatos_con_peso[i - 1]
            for w in range(capacidad + 1):
                mejor = dp[i - 1][w]
                if peso_i <= w and dp[i - 1][w - peso_i] + val_i > mejor:
                    mejor = dp[i - 1][w - peso_i] + val_i
                dp[i][w] = mejor

        w_actual = capacidad
        seleccionados: list[dict[str, Any]] = []
        for i in range(n, 0, -1):
            peso_i, val_i, srv_i = candidatos_con_peso[i - 1]
            if peso_i <= w_actual and abs(
                dp[i][w_actual] - (dp[i - 1][w_actual - peso_i] + val_i)
            ) < 1e-9:
                seleccionados.append(srv_i)
                w_actual -= peso_i

        seleccionados.reverse()
        return seleccionados if seleccionados else servicios

    # Respaldo voraz por densidad valor/peso si el presupuesto supera el tope de DP
    ordenados = sorted(
        candidatos_con_peso,
        key=lambda item: item[1] / item[0],
        reverse=True,
    )
    acumulado = 0
    seleccionados_voraz: list[dict[str, Any]] = []
    for peso_i, _, srv_i in ordenados:
        if acumulado + peso_i <= capacidad:
            seleccionados_voraz.append(srv_i)
            acumulado += peso_i
    return seleccionados_voraz if seleccionados_voraz else servicios


@app.post("/api/generar-itinerario")
def generar_itinerario(datos: PreferenciasViaje):

    try:
        servicios_optimizados = optimizar_candidatos_mochila(datos)

        prompt = f"""
        Eres el motor de Inteligencia Artificial de la plataforma
        de turismo sustentable México Recomienda.

        Tu tarea es generar un itinerario turístico personalizado.

        INFORMACIÓN DEL TURISTA:

- Destino: {datos.destino}
- Duración: {datos.dias} días
- Presupuesto total: ${datos.presupuesto_mxn} MXN
- Número de personas: {datos.personas}
- Viajan niños: {"Sí" if datos.viajan_ninos else "No"}
- Preferencias adicionales: {datos.preferencias_texto or "No especificadas"}

        SERVICIOS OPTIMIZADOS DISPONIBLES EN LA PLATAFORMA (FILTRADOS POR MOCHILA/EMBEDDING/HAVERSINE):

        {json.dumps(servicios_optimizados, ensure_ascii=False)}

        REGLAS OBLIGATORIAS:

1. El itinerario debe durar exactamente los días solicitados.
2. No debes superar el presupuesto total indicado.
3. Utiliza exclusivamente los servicios proporcionados.
4. No inventes nombres, precios, ubicaciones ni identificadores.
5. Considera si viajan niños al seleccionar actividades.
6. Prioriza el turismo sustentable y los prestadores locales.
7. Si no existen suficientes servicios para generar un
           itinerario adecuado, indícalo claramente.
8. El presupuesto corresponde al grupo completo.

        FORMATO DE RESPUESTA:

        Devuelve exclusivamente un JSON con esta estructura:

        {{
            "titulo": "Nombre del itinerario",
            "destino": "{datos.destino}",
            "duracion_dias": {datos.dias},
            "presupuesto_estimado": 0,
            "dias": [
                {{
                    "dia": 1,
                    "actividades": [
                        {{
                            "servicio_id": 1,
                            "nombre": "Nombre del servicio",
                            "descripcion": "Descripción",
                            "costo_estimado": 0
                        }}
                    ]
                }}
            ],
            "observaciones": []
        }}
        """

        response = None

        for intento in range(3):
            try:
                response = client.models.generate_content(
                    model=os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite"),
                    contents=prompt,
                    config=types.GenerateContentConfig(
                        response_mime_type="application/json",
                        temperature=0.4
                    )
                )

                break

            except errors.ServerError as error:
                if error.code not in (500, 502, 503, 504):
                    raise

                if intento == 2:
                    raise

                espera = 2 ** (intento + 1)

                print(
                    f"Gemini no disponible. "
                    f"Reintentando en {espera} segundos..."
                )

                time.sleep(espera)

        # FUERA del for y del except
        itinerario = json.loads(response.text)

        print("¡ITINERARIO GENERADO CORRECTAMENTE!")
        print(itinerario)

        return {
            "estatus": "exitoso",
            "itinerario_generado": itinerario
        }

    except errors.ServerError as e:
        print(f"Error temporal de Gemini: {e}")

        raise HTTPException(
            status_code=503,
            detail="El servicio de IA está saturado. Intenta nuevamente en unos minutos."
        )

    except Exception as e:
        print(f"Error generando itinerario: {e}")

        raise HTTPException(
            status_code=500,
            detail="Ocurrió un error al generar el itinerario."
        )
