import os
import json
import time

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
from google import genai
from google.genai import types, errors

app = FastAPI(title="México Recomienda - Microservicio de IA")

# Cliente de Gemini
client = genai.Client()

for modelo in client.models.list():
    acciones = modelo.supported_actions or []

    if "generateContent" in acciones:
        print(modelo.name)

# Datos que recibirá Python desde Express
class PreferenciasViaje(BaseModel):
    destino: str
    dias: int = Field(ge=1, le=30)
    presupuesto_mxn: float = Field(gt=0)
    personas: int = Field(ge=1)
    viajan_ninos: bool

    # Estos servicios vendrán de Sequelize posteriormente
    servicios_disponibles: list[dict] = Field(default_factory=list)


@app.post("/api/generar-itinerario")
def generar_itinerario(datos: PreferenciasViaje):

    try:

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

        SERVICIOS DISPONIBLES EN LA PLATAFORMA:

        {json.dumps(datos.servicios_disponibles, ensure_ascii=False)}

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
                    model="gemini-3.5-flash-lite",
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
