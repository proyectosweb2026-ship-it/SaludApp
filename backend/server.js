const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
const bcrypt = require('bcrypt');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(cors());
app.use(express.json());



// Configuración de la base de datos
const dbConfig = {
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT || 3306,
};

// Crear Pool de conexiones (más eficiente que createConnection)
const db = mysql.createPool(dbConfig);

// Verificar conexión inicial
(async () => {
    try {
        await db.query('SELECT 1');
        console.log(` Conectado a MySQL - BD: ${process.env.DB_NAME}`);
    } catch (err) {
        console.error(' Error de conexión a MySQL:', err.message);
    }
})();
// --- 1. PRUEBAS DE CONEXIÓN ---
app.get('/', (req, res) => {
    res.json({ message: 'SaludApp API funcionando', status: 'OK' });
});

app.get('/api/test-db', async (req, res) => {
    try {
        const [results] = await db.query('SELECT 1 + 1 AS resultado');
        res.json({ success: true, message: 'Conexión exitosa', resultado: results[0].resultado });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});
// --- 2. AUTENTICACIÓN Y REGISTRO ---
app.post('/api/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        const [usuarios] = await db.execute(
            'SELECT id_usuario, nombre, apellido, password, id_rol, estado FROM usuarios WHERE email = ? LIMIT 1',
            [email]
        );
        if (usuarios.length === 0) return res.status(401).json({ success: false, message: 'Credenciales inválidas' });

        const usuario = usuarios[0];
        if (usuario.estado === 'inactivo') return res.status(403).json({ success: false, message: 'Usuario inactivo' });

        const match = await bcrypt.compare(password, usuario.password);
        if (!match) return res.status(401).json({ success: false, message: 'Credenciales inválidas' });

        res.json({
            success: true,
            user: { id: usuario.id_usuario, nombre: usuario.nombre, apellido: usuario.apellido, id_rol: usuario.id_rol }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error en login' });
    }
});

app.post('/api/registro', async (req, res) => {
    const { nombre, apellido, documento, tipo_documento, email, password, id_rol, telefono, direccion, fecha_nacimiento, genero } = req.body;
    try {
        const [existe] = await db.query('SELECT id_usuario FROM usuarios WHERE email = ? OR documento = ?', [email, documento]);
        if (existe.length > 0) return res.status(400).json({ success: false, message: 'Email o documento ya registrado' });

        const hashedPassword = await bcrypt.hash(password, 10);
        const query = `INSERT INTO usuarios (nombre, apellido, documento, tipo_documento, email, password, id_rol, estado, telefono, direccion, fecha_nacimiento, genero) 
                       VALUES (?, ?, ?, ?, ?, ?, ?, 'activo', ?, ?, ?, ?)`;

        await db.query(query, [nombre, apellido, documento, tipo_documento, email, hashedPassword, id_rol || 3, telefono, direccion, fecha_nacimiento, genero]);
        res.status(201).json({ success: true, message: 'Usuario creado con éxito' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// --- 3. PACIENTES ---
app.get('/api/verificar-perfil/:id_usuario', async (req, res) => {
    try {
        const [rows] = await db.execute('SELECT id_paciente FROM pacientes WHERE id_usuario = ?', [req.params.id_usuario]);
        res.json({ success: true, completo: rows.length > 0 });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.post('/api/completar-paciente', async (req, res) => {
    const { id_usuario, tipo_sangre, alergias, enfermedades_cronicas, contacto_emergencia, telefono_emergencia, eps } = req.body;
    try {
        await db.execute(
            'INSERT INTO pacientes (id_usuario, tipo_sangre, alergias, enfermedades_cronicas, contacto_emergencia, telefono_emergencia, eps) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [id_usuario, tipo_sangre, alergias, enfermedades_cronicas, contacto_emergencia, telefono_emergencia, eps]
        );
        res.json({ success: true, message: 'Perfil paciente creado' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// --- 4. MÉDICOS Y HORARIOS ---
app.get('/api/obtener-perfil-medico/:id_usuario', async (req, res) => {
    try {
        const [rows] = await db.execute('SELECT * FROM medicos WHERE id_usuario = ?', [req.params.id_usuario]);
        res.json({ success: true, medico: rows[0] || null });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.post('/api/completar-medico', async (req, res) => {
    const { id_usuario, especialidad, registro_medico, titulo, anos_experiencia, biografia, costo_consulta } = req.body;
    try {
        const query = `INSERT INTO medicos (id_usuario, especialidad, registro_medico, titulo, anos_experiencia, biografia, costo_consulta)
                       VALUES (?, ?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE 
                       especialidad=VALUES(especialidad), registro_medico=VALUES(registro_medico), titulo=VALUES(titulo), 
                       anos_experiencia=VALUES(anos_experiencia), biografia=VALUES(biografia), costo_consulta=VALUES(costo_consulta)`;
        await db.execute(query, [id_usuario, especialidad, registro_medico, titulo, anos_experiencia || 0, biografia, costo_consulta]);
        res.json({ success: true, message: 'Perfil médico actualizado' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.get('/api/medicos', async (req, res) => {
    try {
        const [rows] = await db.execute(`SELECT m.id_medico, m.especialidad, m.costo_consulta, u.nombre, u.apellido 
                                        FROM medicos m JOIN usuarios u ON m.id_usuario = u.id_usuario WHERE u.estado = 'activo'`);
        res.json({ success: true, medicos: rows });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.get('/api/mis-horarios/:id_medico', async (req, res) => {
    try {
        const [rows] = await db.execute(`
            SELECT h.*, c.nombre as nombre_consultorio, c.numero_consultorio 
            FROM horarios_medicos h
            INNER JOIN consultorios c ON h.id_consultorio = c.id_consultorio
            WHERE h.id_medico = ? AND h.activo = TRUE`, [req.params.id_medico]);
        res.json({ success: true, horarios: rows });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.post('/api/guardar-horario', async (req, res) => {
    const { id_medico, id_consultorio, dia_semana, hora_inicio, hora_fin } = req.body;
    try {
        await db.execute('INSERT INTO horarios_medicos (id_medico, id_consultorio, dia_semana, hora_inicio, hora_fin) VALUES (?, ?, ?, ?, ?)',
            [id_medico, id_consultorio || 1, dia_semana, hora_inicio, hora_fin]);
        res.json({ success: true, message: 'Horario guardado' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.delete('/api/eliminar-horario/:id_horario', async (req, res) => {
    try {
        const [result] = await db.execute('DELETE FROM horarios_medicos WHERE id_horario = ?', [req.params.id_horario]);
        res.json({ success: result.affectedRows > 0, message: result.affectedRows > 0 ? 'Horario eliminado' : 'No encontrado' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// --- 5. CITAS Y CONSULTAS ---
app.post('/api/agendar-cita', async (req, res) => {
    const { id_usuario, id_medico, fecha_cita, hora_cita, motivo_consulta, costo } = req.body;
    try {
        const [paciente] = await db.execute('SELECT id_paciente FROM pacientes WHERE id_usuario = ?', [id_usuario]);
        if (!paciente.length) return res.status(404).json({ success: false, message: "Completa tu perfil de paciente primero" });

        const [horario] = await db.execute('SELECT id_consultorio FROM horarios_medicos WHERE id_medico = ? LIMIT 1', [id_medico]);
        const id_cons = horario.length > 0 ? horario[0].id_consultorio : 1;

        await db.execute(
            'INSERT INTO citas (id_paciente, id_medico, id_consultorio, fecha_cita, hora_cita, motivo_consulta, estado, costo) VALUES (?, ?, ?, ?, ?, ?, "pendiente", ?)',
            [paciente[0].id_paciente, id_medico, id_cons, fecha_cita, hora_cita, motivo_consulta, costo]
        );
        res.json({ success: true, message: "Cita agendada" });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.get('/api/citas-paciente/:id_usuario', async (req, res) => {
    try {
        const query = `
            SELECT c.id_cita, c.fecha_cita, c.hora_cita, c.motivo_consulta, c.estado, u_med.nombre AS nombre_medico, u_med.apellido AS apellido_medico, m.especialidad, con.numero_consultorio, con.ubicacion AS ubicacion_consultorio
            FROM citas c
            INNER JOIN pacientes p ON c.id_paciente = p.id_paciente
            INNER JOIN medicos m ON c.id_medico = m.id_medico
            INNER JOIN usuarios u_med ON m.id_usuario = u_med.id_usuario
            INNER JOIN consultorios con ON c.id_consultorio = con.id_consultorio
            WHERE p.id_usuario = ? ORDER BY c.fecha_cita ASC, c.hora_cita ASC`;
        const [citas] = await db.execute(query, [req.params.id_usuario]);
        res.json({ success: true, citas });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error al cargar las citas" });
    }
});

app.get('/api/citas-medico/:id_usuario', async (req, res) => {
    try {
        const [medico] = await db.execute('SELECT id_medico FROM medicos WHERE id_usuario = ?', [req.params.id_usuario]);
        if (medico.length === 0) return res.json({ success: true, citas: [] });

        const query = `
            SELECT c.id_cita, c.id_paciente, c.id_medico, c.fecha_cita, c.hora_cita, c.estado, c.motivo_consulta, u.nombre AS nombre_paciente, u.apellido AS apellido_paciente, u.documento AS documento_paciente
            FROM citas c JOIN pacientes p ON c.id_paciente = p.id_paciente JOIN usuarios u ON p.id_usuario = u.id_usuario
            WHERE c.id_medico = ? AND c.estado = 'pendiente' ORDER BY c.fecha_cita ASC, c.hora_cita ASC`;
        const [rows] = await db.execute(query, [medico[0].id_medico]);
        res.json({ success: true, citas: rows });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.post('/api/finalizar-cita', async (req, res) => {
    const { id_cita, id_paciente, id_medico, diagnostico, sintomas, tratamiento, examenes_solicitados, medicamentos_recetados, observaciones_medicas, presion_arterial, temperatura, peso, altura, frecuencia_cardiaca, proximo_control } = req.body;
    try {
        const emptyToNull = (v) => (v === '' || v === undefined ? null : v);
        const sqlHistoria = `INSERT INTO historia_clinica (id_cita, id_paciente, id_medico, diagnostico, sintomas, tratamiento, examenes_solicitados, medicamentos_recetados, observaciones_medicas, presion_arterial, temperatura, peso, altura, frecuencia_cardiaca, proximo_control) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
        await db.query(sqlHistoria, [id_cita, id_paciente, id_medico, diagnostico, sintomas, tratamiento, examenes_solicitados, medicamentos_recetados, observaciones_medicas, presion_arterial, emptyToNull(temperatura), emptyToNull(peso), emptyToNull(altura), emptyToNull(frecuencia_cardiaca), emptyToNull(proximo_control)]);
        await db.execute("UPDATE citas SET estado = 'completada' WHERE id_cita = ?", [id_cita]);
        res.json({ success: true, message: "Consulta finalizada con éxito" });
    } catch (error) {
        res.status(500).json({ success: false, message: error.sqlMessage || "Error al guardar" });
    }
});

// --- 6. HISTORIA CLÍNICA Y EXÁMENES ---
app.get('/api/historia-clinica/:id_usuario', async (req, res) => {
    try {
        const query = `
            SELECT h.fecha_registro as fecha, h.diagnostico, h.sintomas, h.tratamiento, h.medicamentos_recetados, h.presion_arterial, h.temperatura, u_med.nombre as nombre_medico, u_med.apellido as apellido_medico, m.especialidad
            FROM historia_clinica h INNER JOIN pacientes p ON h.id_paciente = p.id_paciente INNER JOIN medicos m ON h.id_medico = m.id_medico INNER JOIN usuarios u_med ON m.id_usuario = u_med.id_usuario
            WHERE p.id_usuario = ? ORDER BY h.fecha_registro DESC`;
        const [results] = await db.query(query, [req.params.id_usuario]);
        res.json({ success: true, historia: results });
    } catch (error) {
        res.status(500).json({ success: false, error: "Error interno al obtener historia" });
    }
});

app.get('/api/examenes/paciente/:id_usuario', async (req, res) => {
    try {
        const query = `
            SELECT hc.id_historia, hc.fecha_registro AS fecha_solicitud, hc.examenes_solicitados AS nombre_examen, hc.observaciones_medicas AS observaciones, u.nombre AS nombre_medico, u.apellido AS apellido_medico, 'Completado' AS estado
            FROM historia_clinica hc JOIN pacientes p ON hc.id_paciente = p.id_paciente JOIN medicos m ON hc.id_medico = m.id_medico JOIN usuarios u ON m.id_usuario = u.id_usuario
            WHERE p.id_usuario = ? AND hc.examenes_solicitados IS NOT NULL AND hc.examenes_solicitados != '' ORDER BY hc.fecha_registro DESC`;
        const [results] = await db.query(query, [req.params.id_usuario]);
        res.json({ success: true, examenes: results });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// --- 7. MÓDULO ADMINISTRATIVO (USUARIOS Y MÉDICOS) ---
app.get('/api/admin/stats', async (req, res) => {
    try {
        const [[medicos]] = await db.execute('SELECT COUNT(*) as total FROM medicos');
        const [[citasHoy]] = await db.execute('SELECT COUNT(*) as total FROM citas WHERE fecha_cita = CURDATE()');
        res.json({ success: true, totalMedicos: medicos.total, totalCitasHoy: citasHoy.total });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.get('/api/admin/usuarios', async (req, res) => {
    try {
        const [usuarios] = await db.execute('SELECT u.id_usuario, u.nombre, u.apellido, u.email, u.estado, r.nombre_rol FROM usuarios u JOIN roles r ON u.id_rol = r.id_rol ORDER BY u.id_usuario DESC');
        res.json({ success: true, usuarios });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

app.put('/api/admin/usuarios/:id', async (req, res) => {
    const { nombre, apellido, email } = req.body;
    try {
        const [actual] = await db.execute('SELECT email FROM usuarios WHERE id_usuario = ?', [req.params.id]);
        await db.execute('UPDATE usuarios SET nombre = ?, apellido = ?, email = ? WHERE id_usuario = ?', [nombre, apellido, email || actual[0].email, req.params.id]);
        res.json({ success: true, message: 'Usuario actualizado correctamente' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.patch('/api/admin/usuarios/:id/estado', async (req, res) => {
    try {
        await db.execute('UPDATE usuarios SET estado = ? WHERE id_usuario = ?', [req.body.estado, req.params.id]);
        res.json({ success: true, message: `Usuario marcado como ${req.body.estado}` });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});
// --- CAMBIAR ESTADO DE USUARIO (Activar/Desactivar) ---
app.patch('/api/admin/usuarios/:id/estado', async (req, res) => {
    const { id } = req.params;
    const { estado } = req.body; // Se espera 'activo' o 'inactivo'

    try {
        // Validamos que el estado sea uno de los dos permitidos
        if (!['activo', 'inactivo'].includes(estado)) {
            return res.status(400).json({ success: false, message: 'Estado no válido' });
        }

        const [result] = await db.execute(
            'UPDATE usuarios SET estado = ? WHERE id_usuario = ?',
            [estado, id]
        );

        if (result.affectedRows > 0) {
            res.json({
                success: true,
                message: `Usuario ${estado === 'activo' ? 'activado' : 'desactivado'} correctamente`
            });
        } else {
            res.status(404).json({ success: false, message: 'Usuario no encontrado' });
        }
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.get('/api/admin/medicos-detallado', async (req, res) => {
    try {
        const query = `SELECT u.id_usuario, u.nombre, u.apellido, u.documento, u.email, m.especialidad, m.registro_medico FROM usuarios u INNER JOIN medicos m ON u.id_usuario = m.id_usuario WHERE u.id_rol = 2 AND u.estado = 'activo' ORDER BY u.nombre ASC`;
        const [medicos] = await db.execute(query);
        res.json({ success: true, medicos });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

app.post('/api/admin/registrar-medico', async (req, res) => {
    const { nombre, apellido, documento, email, password, especialidad, registro_medico, id_rol } = req.body;
    const conn = await db.getConnection();
    try {
        await conn.beginTransaction();
        const hashedPassword = await bcrypt.hash(password, 10);
        const [user] = await conn.execute('INSERT INTO usuarios (nombre, apellido, documento, email, password, id_rol, genero, estado) VALUES (?, ?, ?, ?, ?, ?, "M", "activo")', [nombre, apellido, documento, email, hashedPassword, id_rol || 2]);
        await conn.execute('INSERT INTO medicos (id_usuario, especialidad, registro_medico) VALUES (?, ?, ?)', [user.insertId, especialidad, registro_medico]);
        await conn.commit();
        res.json({ success: true, message: 'Médico registrado' });
    } catch (error) {
        await conn.rollback();
        res.status(500).json({ success: false, error: error.message });
    } finally { conn.release(); }
});

app.put('/api/admin/editar-medico/:id_usuario', async (req, res) => {
    const { nombre, apellido, documento, email, especialidad, registro_medico } = req.body;
    const conn = await db.getConnection();
    try {
        await conn.beginTransaction();
        await conn.execute('UPDATE usuarios SET nombre=?, apellido=?, documento=?, email=? WHERE id_usuario=?', [nombre, apellido, documento, email, req.params.id_usuario]);
        await conn.execute('UPDATE medicos SET especialidad=?, registro_medico=? WHERE id_usuario=?', [especialidad, registro_medico, req.params.id_usuario]);
        await conn.commit();
        res.json({ success: true, message: 'Médico actualizado' });
    } catch (error) {
        await conn.rollback();
        res.status(500).json({ success: false, message: error.message });
    } finally { conn.release(); }
});

app.delete('/api/admin/eliminar-medico/:id_usuario', async (req, res) => {
    try {
        await db.execute('DELETE FROM usuarios WHERE id_usuario = ?', [req.params.id_usuario]);
        res.json({ success: true, message: 'Médico eliminado' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// --- 8. GESTIÓN DE CONSULTORIOS (ADMIN) ---
app.get('/api/admin/consultorios', async (req, res) => {
    try {
        const [rows] = await db.execute('SELECT * FROM consultorios ORDER BY numero_consultorio ASC');
        res.json({ success: true, consultorios: rows });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

app.get('/api/consultorios', async (req, res) => {
    try {
        const [rows] = await db.execute('SELECT id_consultorio, numero_consultorio, nombre, piso FROM consultorios WHERE estado = "disponible"');
        res.json({ success: true, consultorios: rows });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

app.post('/api/admin/consultorios', async (req, res) => {
    const { numero_consultorio, nombre, ubicacion, piso, capacidad, estado, equipamiento } = req.body;
    try {
        await db.execute('INSERT INTO consultorios (numero_consultorio, nombre, ubicacion, piso, capacidad, estado, equipamiento) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [numero_consultorio, nombre, ubicacion, piso || 0, capacidad || 1, estado || 'disponible', equipamiento]);
        res.json({ success: true, message: 'Consultorio creado' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.code === 'ER_DUP_ENTRY' ? 'El número ya existe' : error.message });
    }
});

app.put('/api/admin/consultorios/:id', async (req, res) => {
    const { numero_consultorio, nombre, ubicacion, piso, capacidad, estado, equipamiento } = req.body;
    try {
        const [result] = await db.execute('UPDATE consultorios SET numero_consultorio=?, nombre=?, ubicacion=?, piso=?, capacidad=?, estado=?, equipamiento=? WHERE id_consultorio=?',
            [numero_consultorio, nombre, ubicacion, piso, capacidad, estado, equipamiento, req.params.id]);
        res.json({ success: result.affectedRows > 0, message: 'Consultorio actualizado' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

app.delete('/api/admin/consultorios/:id', async (req, res) => {
    try {
        await db.execute('DELETE FROM consultorios WHERE id_consultorio = ?', [req.params.id]);
        res.json({ success: true, message: 'Consultorio eliminado' });
    } catch (error) {
        res.status(500).json({ success: false, message: "No se puede eliminar: existen registros asociados." });
    }
});

// --- INICIO DEL SERVIDOR ---
app.listen(PORT, '0.0.0.0', () => {
    console.log(` Servidor listo en puerto ${PORT}`);
});