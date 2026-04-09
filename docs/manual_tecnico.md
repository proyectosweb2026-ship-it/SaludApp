# Manual Técnico - SaludApp

## 1. Arquitectura del Sistema
SaludApp es una aplicación móvil desarrollada bajo una arquitectura cliente-servidor.
- **Frontend:** React Native con Expo (v6.0+).
- **Backend:** Node.js con Express.
- **Base de Datos:** MySQL.
- **Comunicación:** API REST.

## 2. Configuración del Entorno
### Requisitos previos
* Node.js (Versión LTS)
* MySQL Server
* Expo Go (en dispositivo móvil)

##  Arquitectura de Conexión (API)
La aplicación utiliza un backend centralizado que se comunica con la app móvil mediante una red local (LAN).

* **Configuración del Servidor (`api.js`):** La conexión se establece a través de la IP de la red local para permitir que el dispositivo móvil (Expo Go) se comunique con el servidor Node.js.
    * **IP Actual:** `192.168.0.115`(coloque la direccion ip del servidor)
    * **Puerto:** `3000`
    * **URL Base:** `http://192.168.0.115:3000`

### Variables de Entorno (.env)
Es necesario configurar un archivo `.env` en la carpeta `/backend` con los siguientes datos:
`PORT=3000`
`DB_HOST=localhost`
`DB_USER=tu_usuario`
`DB_PASS=tu_contraseña`
`DB_NAME=saludapp`

### Instalación
1. Clonar el repositorio.
2. Instalar dependencias del backend: `cd backend && npm install`.
3. Instalar dependencias del frontend: `cd AppCitas && npm install`.

## 3. Estructura de la Base de Datos
El sistema utiliza tablas relacionales clave:
- **pacientes:** Almacena datos demográficos y de contacto.
- **medicos:** Información profesional y especialidades.
- **citas:** Gestión de estados (pendiente, confirmada, completada).
- **historia_clinica:** Registros médicos vinculados a una cita específica.

## 4. Endpoints Principales
- `POST /login`: Autenticación de usuarios.
- `GET /citas`: Listado de citas por usuario.
- `POST /historia-clinica`: Registro de atención médica.

## 5. Instalación y Despliegue
1. Configurar el archivo `.env` con las credenciales de MySQL.
2. Iniciar el servidor: `node server.js` dentro de la carpeta `/backend`.
3. Iniciar la app móvil: `npx expo start` y escanear el código QR.