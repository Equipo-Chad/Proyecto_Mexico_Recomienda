# 🌿 Turismo Sustentable — Plataforma Digital Descentralizada

<div align="center">

[![IPN - ESCOM](https://img.shields.io/badge/IPN-ESCOM-claret?style=for-the-badge&logo=icloud)](https://www.escom.ipn.mx/)
[![Ingeniería en Inteligencia Artificial](https://img.shields.io/badge/Carrera-Ingeniería%20en%20Inteligencia%20Artificial-blue?style=for-the-badge)](https://www.escom.ipn.mx/)
[![Status](https://img.shields.io/badge/Status-En%20Desarrollo-success?style=for-the-badge)]()
[![Architecture](https://img.shields.io/badge/Arquitectura-Microservicios%20y%20por%20Capas-informational?style=for-the-badge)]()

</div>

---

## 📌 Tabla de Contenidos
1. [Contexto y Problemática](#-contexto-y-problemática)
2. [Justificación del Proyecto](#-justificación-del-proyecto)
3. [Objetivos](#-objetivos)
4. [Arquitectura del Sistema](#-arquitectura-del-sistema)
5. [Módulos Principales](#-módulos-principales)
6. [Flujo de Datos y Repositorios](#-flujo-de-datos-y-repositorios)
7. [Stack Tecnológico](#-stack-tecnológico)
8. [Equipo de Desarrollo](#-equipo-de-desarrollo)

---

## 🌐 1. Contexto y Problemática
El turismo es un motor económico fundamental en México (representando el **8.7% del PIB**); sin embargo, se encuentra altamente concentrado en destinos masivos de "sol y playa", lo que margina a las comunidades rurales y genera una fuerte sobreexplotación de los recursos naturales[cite: 14]. 

Asimismo, las agencias de viajes tradicionales (*OTA's*) imponen comisiones elevadas que invisibilizan a los pequeños emprendedores locales debido a la brecha tecnológica, encareciendo la experiencia del turista y propiciando la fuga de valor económico por intermediarios[cite: 14].

---

## 💡 2. Justificación del Proyecto
* **Impacto Social y Ambiental:** El proyecto busca empoderar económicamente a comunidades locales y cooperativas indígenas, fomentando el comercio justo, prácticas de bajo impacto ambiental, concientización ecológica y monitoreo de parámetros sustentables[cite: 14].
* **Viabilidad Económica:** Presenta una relación beneficio-costo atractiva de **1.25**. Por cada peso invertido en el desarrollo, se proyecta obtener $1.25 MXN en retornos durante el primer año, logrando sostenibilidad financiera mediante comisiones justas (15%) y modelos de suscripción[cite: 14].

---

## 🎯 3. Objetivos

### **Objetivo General**
Desarrollar una plataforma digital escalable basada en una **arquitectura de microservicios y por capas** que funcione como directorio y enlace directo entre turistas y prestadores de servicios locales en México, con el fin de promover el turismo sustentable y reducir la fuga de valor por intermediarios[cite: 14].

### **Objetivos Específicos**
* Integrar geolocalización para potenciar destinos alternativos[cite: 14].
* Implementar un sistema inteligente (IA) capaz de generar planes de viaje ajustados dinámicamente a los intereses y presupuesto del usuario[cite: 14].
* Fomentar la redistribución del turismo respetando estrictamente los límites de carga ecológica (SEMARNAT / CONANP)[cite: 14].

---

## 🏗️ 4. Arquitectura del Sistema
El sistema se encuentra estructurado bajo una **Arquitectura de Microservicios y por Capas**, implementando un patrón de diseño *API-First*:
* **Capa de Presentación:** Desarrollada en React, gestionando dashboards independientes para turistas, locatarios y vistas dinámicas de servicios.
* **Capa de Negocio / API Gateway:** Orquestada en Node.js y Express para la intercomunicación segura de servicios.
* **Capa de Datos:** Repositorios relacionales y bases especializadas para la persistencia de perfiles, transacciones y catálogos.

---

## 🧩 5. Módulos Principales
* **Búsqueda y Mapas:** Buscador interactivo dotado con API cartográfica y filtros multicriterio avanzados (presupuesto, intereses específicos, ubicación)[cite: 14].
* **IA y Recomendaciones:** Generación automatizada de itinerarios asistida por Machine Learning y algoritmos de optimización presupuestal[cite: 14].
* **Productos y Pagos:** Catálogo autogestionable por los locatarios locales y procesamiento seguro de transacciones[cite: 14].
* **Comunicación:** Asistente virtual (Chatbot NLP) y canales de mensajería directa en tiempo real entre el turista y el prestador de servicios[cite: 14].

---

## 💾 6. Flujo de Datos y Repositorios
Para garantizar la seguridad de la información (cumpliendo con la **LFPDPPP**) y un rendimiento óptimo, el almacenamiento se divide en:
1. **Base Relacional (MySQL):** Gestión de perfiles de usuarios, catálogo oficial de ofertas y transacciones financieras[cite: 14].
2. **Base Vectorial (ChromaDB):** Almacenamiento de *embeddings* optimizados para el motor de recomendación inteligente[cite: 14].
3. **Base Documental / Almacenamiento (MongoDB / AWS S3):** Historial de chats interactivos, registros multimedia y evidencias fotográficas[cite: 14].

---

## 🛠️ 7. Stack Tecnológico
* **Frontend:** React, React Router, JavaScript, CSS Modules / Estilos personalizados.
* **Backend:** Node.js, Express, Sequelize ORM.
* **Base de Datos:** MySQL (con soporte de conexión mediante pool y sockets).
* **Entorno de Trabajo:** Linux WSL / GitHub Codespaces, Git y VS Code.

---

## 👥 8. Equipo de Desarrollo
**Institución:** Instituto Politécnico Nacional (IPN) — Escuela Superior de Cómputo (ESCOM)  
**Programa académico:** Ingeniería en Inteligencia Artificial  
**Unidad de Aprendizaje:** Ingeniería de Software para Sistemas Inteligentes  
**Equipo 1:** Turismo Sustentable  

* **Monroy Pastrana Rodrigo**[cite: 14]
* **Herrera Monroy Abraham Andre**[cite: 14]
* **Romero Rosales Lino Ehecatl**[cite: 14]
* **Martinez Perez Bryan Adrian**[cite: 14]
