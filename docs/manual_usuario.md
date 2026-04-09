# Instructivo de Uso - SaludApp

## 1. Primeros Pasos
Para utilizar la aplicación, asegúrese de que su dispositivo móvil esté conectado a la misma red Wi-Fi que el servidor (`192.168.0.0'ip del servidor) Inicie la aplicación mediante la app **Expo Go**.

---

## 2. Módulo de Pacientes (Usuario Final)
Este módulo permite al paciente gestionar su salud de forma autónoma.

### A. Inicio de Sesión y Registro
* El paciente debe ingresar con su correo y contraseña asignada.
* En caso de ser nuevo, debe completar el formulario de registro con datos personales básicos.

### B. Gestión de Citas
* **Solicitud:** El usuario puede seleccionar la especialidad, el médico disponible y el horario que mejor le convenga.
* **Mis Citas:** Sección para visualizar las citas pendientes y confirmadas.

### C. Visualización de Resultados y Exámenes
* El paciente puede entrar a la sección de "Exámenes" o "Historia" para consultar las órdenes médicas emitidas por el doctor tras una consulta.

---

## 3. Módulo de Médicos (Profesional de Salud)
Optimizado para el flujo de atención en consultorio.

### A. Agenda Diaria
* Al ingresar, el médico ve una lista de los pacientes programados para el día actual.

### B. Registro de Historia Clínica (Atención)
1. Seleccionar al paciente en la lista de espera.
2. **Toma de Signos:** Registrar presión arterial, temperatura y peso.
3. **Consulta:** Llenar los campos de *Diagnóstico* y *Síntomas*.
4. **Tratamiento:** Escribir las indicaciones y medicamentos recetados.
5. **Finalizar:** Al presionar "Finalizar Cita", el estado cambia a "Completada" y el registro se bloquea para garantizar la integridad de los datos.

---

## 4. Módulo Administrativo (Gestión)
Exclusivo para el control operativo de la clínica.

* **Gestión de Sedes:** Crear y editar las sucursales donde opera la app.
* **Control de Usuarios:** El administrador puede activar o suspender el acceso de médicos y pacientes.
* **Consultorios:** Asignación física de espacios para cada médico.

---

## 5. Preguntas Frecuentes (FAQ)
* **¿Qué hago si la app no conecta?** Verifique que la IP del servidor en `api.js` sea la misma que muestra su computadora en la red Wi-Fi.
* **¿Puedo editar una historia clínica terminada?** No, por seguridad médica, una vez finalizada la cita, el registro es permanente.