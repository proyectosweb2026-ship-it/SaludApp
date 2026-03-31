import React, { useState } from 'react';
import { 
    View, Text, StyleSheet, TextInput, ScrollView, 
    TouchableOpacity, Alert, ActivityIndicator
} from 'react-native';
import PropTypes from 'prop-types';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Picker } from '@react-native-picker/picker'; 

export default function RegistrarMedico({ onBack, medicoExistente }) {
    const [loading, setLoading] = useState(false);
    const esEdicion = !!medicoExistente;

    const [form, setForm] = useState({
        nombre: medicoExistente?.nombre || '',
        apellido: medicoExistente?.apellido || '',
        documento: medicoExistente?.documento || '',
        tipo_documento: medicoExistente?.tipo_documento || 'CC',
        email: medicoExistente?.email || '',
        password: '', 
        genero: medicoExistente?.genero || 'M',
        especialidad: medicoExistente?.especialidad || '',
        registro_medico: medicoExistente?.registro_medico || '',
        telefono: medicoExistente?.telefono || ''
    });

    const handleAction = async () => {
        // Validación según campos NOT NULL de la BD
        if (!form.nombre || !form.apellido || !form.documento || !form.email || !form.especialidad || !form.registro_medico) {
            Alert.alert("Error", "Por favor completa todos los campos obligatorios.");
            return;
        }

        try {
            setLoading(true);
            const endpoint = esEdicion 
                ? `${API_URL}/api/admin/editar-medico/${medicoExistente.id_usuario}`
                : `${API_URL}/api/admin/registrar-medico`;
            
            const response = await fetch(endpoint, {
                method: esEdicion ? 'PUT' : 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(form)
            });
            const data = await response.json();

            if (data.success) {
                Alert.alert("Éxito", data.message, [{ text: "OK", onPress: onBack }]);
            } else {
                Alert.alert("Error", data.message || "No se pudo procesar la solicitud");
            }
        } catch (error) {
            console.error('RegistrarMedico handleAction error:', error);
            Alert.alert("Error", "Error de conexión con el servidor");
        } finally { setLoading(false); }
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={onBack}>
                    <MaterialCommunityIcons name="arrow-left" size={28} color="#1A237E" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>{esEdicion ? 'Editar Médico' : 'Nuevo Registro'}</Text>
                <View style={{width: 30}} />
            </View>

            <ScrollView contentContainerStyle={styles.scroll}>
                <Text style={styles.sectionTitle}>Datos de Usuario</Text>
                
                <View style={styles.row}>
                    <View style={{flex: 1, marginRight: 10}}>
                        <Text style={styles.label}>Tipo Doc.</Text>
                        <View style={styles.pickerContainer}>
                            <Picker
                                selectedValue={form.tipo_documento}
                                onValueChange={(itemValue) => setForm({...form, tipo_documento: itemValue})}
                            >
                                <Picker.Item label="CC" value="CC" />
                                <Picker.Item label="TI" value="TI" />
                                <Picker.Item label="CE" value="CE" />
                                <Picker.Item label="PAS" value="PAS" />
                            </Picker>
                        </View>
                    </View>
                    <View style={{flex: 2}}>
                        <Text style={styles.label}>Documento</Text>
                        <TextInput style={styles.input} value={form.documento} onChangeText={(t) => setForm({...form, documento: t})} keyboardType="numeric" />
                    </View>
                </View>

                <Text style={styles.label}>Nombres</Text>
                <TextInput style={styles.input} value={form.nombre} onChangeText={(t) => setForm({...form, nombre: t})} />

                <Text style={styles.label}>Apellidos</Text>
                <TextInput style={styles.input} value={form.apellido} onChangeText={(t) => setForm({...form, apellido: t})} />

                <Text style={styles.label}>Género</Text>
                <View style={styles.pickerContainer}>
                    <Picker
                        selectedValue={form.genero}
                        onValueChange={(itemValue) => setForm({...form, genero: itemValue})}
                    >
                        <Picker.Item label="Masculino" value="M" />
                        <Picker.Item label="Femenino" value="F" />
                        <Picker.Item label="Otro" value="Otro" />
                    </Picker>
                </View>

                <Text style={styles.label}>Correo Electrónico</Text>
                <TextInput style={styles.input} value={form.email} onChangeText={(t) => setForm({...form, email: t})} keyboardType="email-address" autoCapitalize="none" />

                {!esEdicion && (
                    <>
                        <Text style={styles.label}>Contraseña</Text>
                        <TextInput style={styles.input} secureTextEntry onChangeText={(t) => setForm({...form, password: t})} />
                    </>
                )}

                <Text style={[styles.sectionTitle, {marginTop: 20}]}>Datos Profesionales</Text>

                <Text style={styles.label}>Especialidad</Text>
                <TextInput style={styles.input} value={form.especialidad} onChangeText={(t) => setForm({...form, especialidad: t})} placeholder="Ej. Cardiología" />

                <Text style={styles.label}>Registro Médico (TP)</Text>
                <TextInput style={styles.input} value={form.registro_medico} onChangeText={(t) => setForm({...form, registro_medico: t})} />

                <TouchableOpacity style={styles.submitBtn} onPress={handleAction} disabled={loading}>
                    {loading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.submitBtnText}>{esEdicion ? 'Actualizar Médico' : 'Crear Médico'}</Text>}
                </TouchableOpacity>
            </ScrollView>
        </SafeAreaView>
    );
}

RegistrarMedico.propTypes = {
    onBack: PropTypes.func.isRequired,
    medicoExistente: PropTypes.oneOfType([
        PropTypes.shape({
            id_usuario: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
            nombre: PropTypes.string,
            apellido: PropTypes.string,
            documento: PropTypes.string,
            tipo_documento: PropTypes.string,
            email: PropTypes.string,
            genero: PropTypes.string,
            especialidad: PropTypes.string,
            registro_medico: PropTypes.string,
            telefono: PropTypes.string
        }),
        PropTypes.oneOf([null])
    ])
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#FFF' },
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 20, borderBottomWidth: 1, borderBottomColor: '#EEE' },
    headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#1A237E' },
    scroll: { padding: 20 },
    sectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#1A237E', marginBottom: 15, borderLeftWidth: 4, borderLeftColor: '#1A237E', paddingLeft: 10 },
    label: { fontSize: 14, fontWeight: '600', color: '#64748B', marginBottom: 5 },
    input: { backgroundColor: '#F8FAFC', padding: 12, borderRadius: 10, marginBottom: 15, borderWidth: 1, borderColor: '#E2E8F0' },
    pickerContainer: { backgroundColor: '#F8FAFC', borderRadius: 10, marginBottom: 15, borderWidth: 1, borderColor: '#E2E8F0', justifyContent: 'center' },
    row: { flexDirection: 'row' },
    submitBtn: { backgroundColor: '#1A237E', padding: 15, borderRadius: 12, alignItems: 'center', marginTop: 20, marginBottom: 40 },
    submitBtnText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 }
});
