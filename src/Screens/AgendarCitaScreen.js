import React, { useState, useEffect } from 'react';
import {
    View, Text, StyleSheet, ScrollView, TouchableOpacity,
    TextInput, ActivityIndicator, Platform
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { API_URL } from '../../backend/api';
import CustomAlert from './components/CustomAlert';
import PropTypes from 'prop-types'; // 1. Importar PropTypes

let DateTimePicker;
if (Platform.OS !== 'web') {
    try {
        DateTimePicker = require('@react-native-community/datetimepicker').default;
    } catch (e) {
        // Solución Sonar: Registrar el error aunque sea informativo
        console.warn("DateTimePicker no disponible en este entorno", e);
    }
}

export default function AgendarCitaScreen({ user, onBack }) {
    const [medicos, setMedicos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [enviando, setEnviando] = useState(false);

    const [alertConfig, setAlertConfig] = useState({
        visible: false,
        title: '',
        message: '',
        type: 'success',
        onPress: null
    });

    const [medicoSel, setMedicoSel] = useState(null);
    const [horariosMedico, setHorariosMedico] = useState([]);
    const [motivo, setMotivo] = useState('');
    const [fecha, setFecha] = useState(new Date());
    const [mostrarSelector, setMostrarSelector] = useState(false);
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [showTimePicker, setShowTimePicker] = useState(false);

    useEffect(() => {
        obtenerMedicos();
    }, []);

    const obtenerMedicos = async () => {
        try {
            const res = await fetch(`${API_URL}/api/medicos`);
            const data = await res.json();
            setMedicos(data.medicos || data || []);
        } catch (e) {
            console.error("Error al obtener médicos:", e); // Solución Sonar: Log del error
            setAlertConfig({
                visible: true,
                title: "Error",
                message: "No se pudieron cargar los especialistas.",
                type: "error"
            });
        } finally { setLoading(false); }
    };

    const cargarHorariosDelMedico = async (medico) => {
        setMedicoSel(medico);
        setMostrarSelector(false);
        try {
            const res = await fetch(`${API_URL}/api/mis-horarios/${medico.id_medico}`);
            const data = await res.json();
            if (data.success) setHorariosMedico(data.horarios);
        } catch (e) { 
            console.error("Error al cargar horarios:", e); // Solución Sonar: Log del error
        }
    };

    const validarHorarioReal = () => {
        if (!medicoSel) return false;
        const diasSemana = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
        const nombreDia = diasSemana[fecha.getDay()];
        const bloque = horariosMedico.find(h => h.dia_semana === nombreDia);

        if (!bloque) {
            setAlertConfig({
                visible: true,
                title: "Médico no disponible",
                message: `El Dr. ${medicoSel.apellido} no atiende los días ${nombreDia}.`,
                type: "error"
            });
            return false;
        }

        const horaElegidaMinutos = fecha.getHours() * 60 + fecha.getMinutes();
        const [hInicio, mInicio] = bloque.hora_inicio.split(':').map(Number);
        const [hFin, mFin] = bloque.hora_fin.split(':').map(Number);
        const inicioMinutos = hInicio * 60 + mInicio;
        const finMinutos = hFin * 60 + mFin;

        if (horaElegidaMinutos < inicioMinutos || horaElegidaMinutos > finMinutos) {
            setAlertConfig({
                visible: true,
                title: "Fuera de horario",
                message: `Atención el ${nombreDia}: ${bloque.hora_inicio.substring(0, 5)} a ${bloque.hora_fin.substring(0, 5)}.`,
                type: "error"
            });
            return false;
        }
        return true;
    };

    const handleConfirmar = async () => {
        if (!medicoSel) {
            return setAlertConfig({ visible: true, title: "Atención", message: "Selecciona un médico.", type: "error" });
        }
        if (!motivo.trim()) {
            return setAlertConfig({ visible: true, title: "Atención", message: "Escribe el motivo de la consulta.", type: "error" });
        }
        if (!validarHorarioReal()) return;

        setEnviando(true);
        try {
            const fecha_sql = fecha.toISOString().split('T')[0];
            const hora_sql = `${String(fecha.getHours()).padStart(2, '0')}:${String(fecha.getMinutes()).padStart(2, '0')}:00`;

            const response = await fetch(`${API_URL}/api/agendar-cita`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    id_usuario: user.id,
                    id_medico: medicoSel.id_medico,
                    fecha_cita: fecha_sql,
                    hora_cita: hora_sql,
                    motivo_consulta: motivo,
                    costo: medicoSel.costo_consulta
                })
            });

            const resJson = await response.json();
            if (resJson.success) {
                setAlertConfig({
                    visible: true,
                    title: "¡Éxito!",
                    message: "Tu cita ha sido agendada correctamente.",
                    type: "success",
                    onPress: () => onBack()
                });
            } else {
                setAlertConfig({ visible: true, title: "Error", message: resJson.message || "No se pudo agendar.", type: "error" });
            }
        } catch (error) {
            console.error("Fallo de red al agendar cita:", error); // Solución Sonar: Log del error
            setAlertConfig({ visible: true, title: "Error", message: "Fallo de conexión.", type: "error" });
        } finally { setEnviando(false); }
    };

    if (loading) return <View style={styles.center}><ActivityIndicator size="large" color="#1A237E" /></View>;

    return (
        <View style={styles.container}>
            <CustomAlert
                visible={alertConfig.visible}
                title={alertConfig.title}
                message={alertConfig.message}
                type={alertConfig.type}
                onClose={() => {
                    setAlertConfig({ ...alertConfig, visible: false });
                    if (alertConfig.onPress) alertConfig.onPress();
                }}
            />

            <View style={styles.header}>
                <TouchableOpacity onPress={onBack}>
                    <MaterialCommunityIcons name="arrow-left" size={28} color="#1A237E" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Agendar Cita</Text>
            </View>

            <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
                <Text style={styles.label}>Especialista</Text>
                <TouchableOpacity
                    style={styles.dropdown}
                    onPress={() => setMostrarSelector(!mostrarSelector)}
                >
                    <Text style={{
                        color: medicoSel ? '#1A237E' : '#999',
                        fontWeight: medicoSel ? 'bold' : 'normal',
                        flex: 1
                    }}>
                        {medicoSel ? `Dr. ${medicoSel.apellido} (${medicoSel.especialidad})` : "Toque para seleccionar..."}
                    </Text>
                    <MaterialCommunityIcons name={mostrarSelector ? "chevron-up" : "chevron-down"} size={24} color="#1A237E" />
                </TouchableOpacity>

                {mostrarSelector && (
                    <View style={styles.selectorList}>
                        <ScrollView style={{ maxHeight: 250 }} nestedScrollEnabled={true}>
                            {medicos.length > 0 ? (
                                medicos.map(m => (
                                    <TouchableOpacity
                                        key={m.id_medico.toString()}
                                        style={styles.selectorItem}
                                        onPress={() => cargarHorariosDelMedico(m)}
                                    >
                                        <Text style={styles.mName}>Dr. {m.nombre} {m.apellido}</Text>
                                        <Text style={styles.mSub}>{m.especialidad} • ${m.costo_consulta || '0.00'}</Text>
                                    </TouchableOpacity>
                                ))
                            ) : (
                                <Text style={{ padding: 15, textAlign: 'center', color: '#999' }}>No se encontraron médicos activos.</Text>
                            )}
                        </ScrollView>
                    </View>
                )}

                <Text style={[styles.label, { marginTop: 20 }]}>Fecha y Hora deseada</Text>

                {Platform.OS === 'web' ? (
                    <input type="datetime-local" style={styles.webInput} onChange={(e) => setFecha(new Date(e.target.value))} />
                ) : (
                    <View style={styles.row}>
                        <TouchableOpacity style={styles.pickerBtn} onPress={() => setShowDatePicker(true)}>
                            <MaterialCommunityIcons name="calendar" size={20} color="#1A237E" />
                            <Text style={styles.pickerText}>{fecha.toLocaleDateString()}</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.pickerBtn} onPress={() => setShowTimePicker(true)}>
                            <MaterialCommunityIcons name="clock-outline" size={20} color="#1A237E" />
                            <Text style={styles.pickerText}>{fecha.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Text>
                        </TouchableOpacity>
                    </View>
                )}

                {Platform.OS !== 'web' && showDatePicker && DateTimePicker && (
                    <DateTimePicker value={fecha} mode="date" display="default" minimumDate={new Date()} onChange={(e, d) => { setShowDatePicker(false); if (d) setFecha(d); }} />
                )}
                {Platform.OS !== 'web' && showTimePicker && DateTimePicker && (
                    <DateTimePicker value={fecha} mode="time" display="default" is24Hour={true} onChange={(e, d) => { setShowTimePicker(false); if (d) setFecha(d); }} />
                )}

                <Text style={[styles.label, { marginTop: 20 }]}>Motivo de la consulta</Text>
                <TextInput
                    style={styles.input}
                    multiline
                    value={motivo}
                    onChangeText={setMotivo}
                    placeholder="Describe tus síntomas..."
                />

                <TouchableOpacity
                    style={[styles.btnMain, enviando && { opacity: 0.7 }]}
                    onPress={handleConfirmar}
                    disabled={enviando}
                >
                    {enviando ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Confirmar Cita</Text>}
                </TouchableOpacity>
            </ScrollView>
        </View>
    );
}

// 2. Definición de PropTypes para eliminar errores de validación
AgendarCitaScreen.propTypes = {
    user: PropTypes.shape({
        id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    }).isRequired,
    onBack: PropTypes.func.isRequired,
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F8F9FB' },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 50, paddingBottom: 20, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#EEE' },
    headerTitle: { fontSize: 18, fontWeight: 'bold', marginLeft: 15, color: '#1A237E' },
    body: { padding: 20 },
    label: { fontWeight: 'bold', marginBottom: 10, color: '#546E7A', fontSize: 14 },
    dropdown: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 15, backgroundColor: '#fff', borderRadius: 12, borderWidth: 1, borderColor: '#E0E0E0' },
    selectorList: {
        backgroundColor: '#fff',
        borderRadius: 12,
        marginTop: 5,
        elevation: 4,
        shadowColor: '#000',
        shadowOpacity: 0.1,
        shadowRadius: 5,
        borderWidth: 1,
        borderColor: '#EEE'
    },
    selectorItem: { padding: 15, borderBottomWidth: 1, borderBottomColor: '#F5F5F5' },
    mName: { fontWeight: 'bold', color: '#1A237E' },
    mSub: { fontSize: 12, color: '#78909C' },
    row: { flexDirection: 'row', justifyContent: 'space-between' },
    pickerBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 15, backgroundColor: '#fff', borderRadius: 12, borderWidth: 1, borderColor: '#E0E0E0', width: '48%' },
    pickerText: { marginLeft: 8, color: '#1A237E', fontWeight: '500' },
    webInput: { padding: 12, borderRadius: 12, border: '1px solid #E0E0E0', width: '100%', fontSize: 16 },
    input: { backgroundColor: '#fff', borderRadius: 12, padding: 15, height: 100, textAlignVertical: 'top', borderWidth: 1, borderColor: '#E0E0E0' },
    btnMain: { backgroundColor: '#1A237E', padding: 18, borderRadius: 12, marginTop: 30, alignItems: 'center' },
    btnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
});