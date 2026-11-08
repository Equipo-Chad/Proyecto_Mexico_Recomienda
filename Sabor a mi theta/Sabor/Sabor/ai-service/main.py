import os
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from google import genai
from google.genai import types

# Inicializar FastAPI para el microservicio de IA
app = FastAPI(title="México Recomienda - Microservicio de IA")

# Inicializar el cliente oficial de Gemini (usa la variable de entorno GEMINI_API_KEY)
client = genai.Client()

# Definir el esquema de entrada
class PreferenciasViaje(BaseModel.path = ... # type: ignore
    usuario_id: str
    intereses: list[str]
    presupuesto_max_mxn: float
    ubicacion_actual: dict
    radio_km: float
    fechas: dict

@app.post("/api/generar-itinerario")
def generar_itinerario(datos: PreferenciasViaje):
    try:
        # Nota: Se supone aqui debemos de conectar ChromaDB para conectar con los servicios reales.
        # Por ahora, usamos los datos generales de la peticion y la IA arma la estructura.
        
        prompt = f"""
        Eres el motor de Inteligencia Artificial de la plataforma de turismo sustentable 'México Recomienda'.
        Tu objetivo es generar un itinerario de viaje personalizado en formato JSON estricto.
        
        Datos del Turista:
        - Intereses: {datos.intereses}
        - Presupuesto Máximo: ${datos.presupuesto_max_mxn} MXN
        - Fechas: Del {datos.fechas.get('inicio')} al {datos.fechas.get('fin')}
        - Radio de búsqueda: {datos.radio_km} km alrededor de las coordenadas {datos.ubicacion_actual}
        
        Restricciones obligatorias que debes cumplir estrictamente:
        1. Optimización Presupuestal (RF-13): La suma total del costo de las actividades no debe exceder el presupuesto máximo declarado.
        2. Regulaciones Ambientales (RNF-04): Respeta los límites de capacidad y carga turística dictados por la SEMARNAT y CONANP.
        3. Enfoque Comunitario: Prioriza prestadores locales, talleres artesanales, guías comunitarios y ecoturismo en México.
        """

        # Llamada oficial a la API de Gemini usando el modelo rapido y eficiente
        response = client.models.generate_content(
            model='gemini-2.5-flash',
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                temperature=0.7,
            ),
        )

        return {
            "estatus": "exitoso",
            "itinerario_generado": response.text
        }

    except Exception as e:
        raise HTTPException(status_cale=500, detail=str(e))