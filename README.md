# 🌿 Turismo Sustentable — Plataforma Digital "México Recomienda"

<div align="center">

[![IPN - ESCOM](https://img.shields.io/badge/IPN-ESCOM-claret?style=for-the-badge&logo=icloud)](https://www.escom.ipn.mx/)
[![Ingeniería en Inteligencia Artificial](https://img.shields.io/badge/Carrera-Ingeniería%20en%20Inteligencia%20Artificial-blue?style=for-the-badge)](https://www.escom.ipn.mx/)
[![Status](https://img.shields.io/badge/Status-Funcional%20%2F%20En%20Integración-success?style=for-the-badge)]()
[![Architecture](https://img.shields.io/badge/Arquitectura-Modular%20por%20Capas%20%26%20API%20REST-informational?style=for-the-badge)]()

</div>

---

## 📌 Tabla de Contenidos
1. [Contexto y Problemática](#-1-contexto-y-problemática)
2. [Justificación del Proyecto](#-2-justificación-del-proyecto)
3. [Objetivos](#-3-objetivos)
4. [Arquitectura del Sistema](#-4-arquitectura-del-sistema)
5. [Estructura del Proyecto](#-5-estructura-del-proyecto)
6. [Módulos Implementados](#-6-módulos-implementados)
7. [Endpoints Principales de la API](#-7-endpoints-principales-de-la-api)
8. [Persistencia de Datos y Servicios Cloud](#-8-persistencia-de-datos-y-servicios-cloud)
9. [Instalación y Despliegue](#-9-instalación-y-despliegue)
10. [Stack Tecnológico](#-10-stack-tecnológico)
11. [Equipo de Desarrollo](#-11-equipo-de-desarrollo)

---

## 🌐 1. Contexto y Problemática
El turismo es un motor económico fundamental en México (representando el **8.7% del PIB**); sin embargo, se encuentra altamente concentrado en destinos masivos de "sol y playa", lo que margina a las comunidades rurales y genera una fuerte sobreexplotación de los recursos naturales.

Asimismo, las agencias de viajes tradicionales (*OTA's*) imponen comisiones elevadas que invisibilizan a los pequeños emprendedores locales debido a la brecha tecnológica, encareciendo la experiencia del turista y propiciando la fuga de valor económico por intermediarios.

---

## 💡 2. Justificación del Proyecto
- **Impacto Social y Ambiental:** Empodera económicamente a comunidades locales y anfitriones independientes, fomentando el comercio justo, prácticas de bajo impacto ambiental y el respeto al límite de carga de cada actividad.
- **Viabilidad Económica:** Presenta una relación beneficio-costo de **1.25** proyectada durante el primer año, logrando sostenibilidad financiera mediante esquemas de comisión justa (15%).

---

## 🎯 3. Objetivos

### **Objetivo General**
Desarrollar una plataforma web basada en una **arquitectura modular por capas y API REST** que funcione como directorio y enlace directo entre turistas y prestadores de servicios locales en México, promoviendo el turismo sustentable y reduciendo la fuga de valor por intermediarios.

### **Objetivos Específicos**
- Integrar geolocalización interactiva para visibilizar destinos y experiencias comunitarias alternativas.
- Implementar recomendaciones personalizadas e inteligencia artificial para armar planes de viaje ajustados a los intereses y presupuesto del usuario.
- Fomentar la redistribución del turismo respetando los límites de capacidad de carga definidos por cada anfitrión.

---

## 🏗️ 4. Arquitectura del Sistema
El sistema está construido bajo una **Arquitectura Modular por Capas (Cliente-Servidor)** con comunicación mediante **API REST**:
- **Capa de Presentación (Frontend):** Aplicación SPA desarrollada en **React 19** y **React Router**, con vistas diferenciadas para turistas, locatarios, detalle de servicios, favoritos, redes comunitarias y chat.
- **Capa de Lógica de Negocio (Backend):** Servidor **Node.js** con **Express** que expone los endpoints `/api`, `/api/servicios`, `/api/chat`, `/api/itinerarios`, `/api/pagos` y `/api/ia`, además de servir la compilación estática de producción.
- **Módulo de Inteligencia Artificial:** Integración con **Google Gemini** para la generación asistida de itinerarios personalizados (sujeto a ajustes de despliegue/conexión entre backend y servicio de IA).
- **Capa de Datos:** Persistencia relacional en **MySQL** mediante **Sequelize ORM** y almacenamiento multimedia en **Azure Blob Storage**.

---

## 📁 5. Estructura del Proyecto

```text
Proyecto_Mexico_Recomienda/
├── .github/workflows/           # Flujo CI/CD de despliegue en Azure
├── Backend/
│   ├── ai-service/              # Módulo/servicio auxiliar de IA
│   ├── models/                  # Modelos Sequelize (Usuario, ServicioTuristico, Reserva, etc.)
│   ├── public/                  # Build estático del Frontend servido en producción
│   ├── rutas/                   # Rutas REST (auth, chat, ia, itinerarios, pagos, reservas, servicios)
│   ├── utils/                   # Integración con Azure Blob Storage (azureStorage.js)
│   ├── Aplicacion.js            # Punto de entrada principal del servidor Express
│   ├── config.js                # Configuración del servidor
│   └── sequelize.js             # Conexión y configuración de Sequelize
├── Frontend/
│   └── src/
│       ├── assets/              # Recursos gráficos y logotipo
│       ├── images/              # Imágenes de interfaz
│       ├── pages/               # Vistas (portada, catálogo, dashboards, reservas, chat, redes, legales)
│       ├── services/            # Cliente HTTP hacia el backend (api.js)
│       ├── styles/              # Hojas de estilo CSS
│       ├── utils/               # Catálogos y utilidades
│       └── App.js               # Definición de rutas de la aplicación
└── README.md
```

---

## 🧩 6. Módulos Implementados

- **Exploración, Filtros y Recomendaciones:** Catálogo dinámico que ordena los servicios según las preferencias registradas por el turista (`✨ Para ti`), con filtros por categoría, etiquetas de actividad y búsqueda por texto.
- **Geolocalización con Mapas Interactivos:** Selección y visualización de ubicaciones mediante **Leaflet** y **OpenStreetMap (Nominatim)** con búsqueda de direcciones y ajuste de marcador.
- **Gestión de Servicios (Panel Locatario):** Alta, edición completa (precio, cupo máximo, estado, etiquetas, ubicación y fotografía) y control de disponibilidad.
- **Redes de Turismo Comunitario:** Vistas dedicadas a alianzas comunitarias (*Red Sierra y Bosque*, *Rutas Artesanales*, *Colectivo Manglar* y *Sabores de la Tierra*).
- **Reseñas, Favoritos y Moderación:** Lista de favoritos por usuario, sistema de calificación con estrellas, reacciones (*likes*) en comentarios y módulo de reportes de servicio.
- **Reservaciones y Pagos:** Cálculo por número de personas respetando el límite de carga, simulación de procesamiento de pago y generación de comprobante/folio.
- **Comunicación Directa:** Mensajería integrada entre turista y locatario asociada al servicio de interés.
- **Planificador Inteligente (IA):** Formulario de generación de itinerarios por destino, días, presupuesto y número de viajeros.

---

## 🔌 7. Endpoints Principales de la API

| Ruta Base | Función |
| :--- | :--- |
| `/api` | Estado general y rutas base de la API |
| `/api/servicios` | Consulta, alta, edición y filtrado de servicios turísticos |
| `/api/reservas` | Creación y gestión de reservaciones |
| `/api/pagos` | Procesamiento y registro de pagos |
| `/api/itinerarios` | Consulta y guardado de itinerarios |
| `/api/chat` | Mensajería entre turistas y locatarios |
| `/api/ia` | Generación de itinerarios asistida por IA |

---

## 💾 8. Persistencia de Datos y Servicios Cloud
1. **Base de Datos Relacional (MySQL + Sequelize):** Almacena perfiles de usuarios y preferencias, catálogo de servicios turísticos, coordenadas geográficas, favoritos, reseñas/comentarios, reportes, mensajes de chat y reservaciones.
2. **Almacenamiento Multimedia (Azure Blob Storage):** Gestión y hospedaje en la nube de las fotografías subidas por los locatarios para sus servicios.
3. **Servicios Cartográficos (OpenStreetMap / Nominatim):** Geocodificación directa e inversa sin dependencia de claves propietarias.
4. **Despliegue Continuo (Azure App Service + GitHub Actions):** Publicación automática hacia la nube desde la rama `main` configurando variables de entorno en Azure.

---

## ⚙️ 9. Instalación y Despliegue

1. **Clonar el repositorio:**
   ```bash
   git clone <URL_DEL_REPOSITORIO>
   cd <CARPETA_DEL_PROYECTO>
   ```

2. **Instalar dependencias y configurar variables de entorno (Backend):**
   ```bash
   cd Backend
   npm install
   node Aplicacion.js
   ```

3. **Ejecutar o compilar Frontend:**
   ```bash
   cd ../Frontend
   npm install
   npm start      # Entorno de desarrollo
   npm run build  # Genera el build estático para producción
   ```

---

## 🛠️ 10. Stack Tecnológico

- **Frontend:** React 19, React Router v7, Leaflet, React-Leaflet, Lucide Icons, CSS3.
- **Backend:** Node.js, Express, Sequelize ORM, Multer.
- **Base de Datos y Nube:** MySQL, Azure Blob Storage, Azure App Service, GitHub Actions.
- **Inteligencia Artificial:** Google Gemini API / Python.
- **Control de Versiones:** Git y GitHub.

---

## 👥 11. Equipo de Desarrollo

- **Institución:** Instituto Politécnico Nacional (IPN) — Escuela Superior de Cómputo (ESCOM)
- **Programa académico:** Ingeniería en Inteligencia Artificial
- **Unidad de Aprendizaje:** Ingeniería de Software para Sistemas Inteligentes
- **Equipo 1:** Turismo Sustentable

**Integrantes:**
- Monroy Pastrana Rodrigo
- Herrera Monroy Abraham Andre
- Romero Rosales Lino Ehecatl
- Martinez Perez Bryan Adrian
