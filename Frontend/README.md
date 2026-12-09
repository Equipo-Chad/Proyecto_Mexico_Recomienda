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
5. [Estructura del Repositorio](#-5-estructura-del-repositorio)
6. [Módulos Implementados](#-6-módulos-implementados)
7. [Endpoints Principales de la API](#-7-endpoints-principales-de-la-api)
8. [Persistencia de Datos y Servicios Cloud](#-8-persistencia-de-datos-y-servicios-cloud)
9. [Instalación y Ejecución Local](#-9-instalación-y-ejecución-local)
10. [Despliegue en la Nube](#-10-despliegue-en-la-nube)
11. [Stack Tecnológico](#-11-stack-tecnológico)
12. [Equipo de Desarrollo](#-12-equipo-de-desarrollo)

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
El sistema está construido bajo una **Arquitectura Modular por Capas (Cliente-Servidor)** con comunicación mediante **API REST**, desplegada en **Microsoft Azure App Service** con integración continua vía **GitHub Actions**:

```text
[ Capa de Presentación: React 19 (SPA) ]
          │  Peticiones HTTP / REST (/api/...)
          ▼
[ Capa de Lógica de Negocio: Node.js + Express (Aplicacion.js) ]
     ├──► Sequelize ORM ─────────► Base de Datos Relacional (MySQL)
     ├──► Azure Storage SDK ─────► Azure Blob Storage (Multimedia)
     └──► Módulo IA (/api/ia) ───► Google Gemini API (Generación de Itinerarios)