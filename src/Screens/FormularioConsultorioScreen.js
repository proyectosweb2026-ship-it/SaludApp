import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, ScrollView, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import PropTypes from 'prop-types';
import { API_URL } from '../../backend/api';

export default function FormularioConsultorio({ onBack, consultorioExistente }) {
    const [loading, setLoading] = useState(false);
    const esEdicion = !!consultorioExistente;

    const [form, setForm] = useState({
        numero_consultorio: consultorioExistente?.numero_consultorio || '',
        nombre: consultorioExistente?.nombre || '',
        ubicacion: consultorioExistente?.ubicacion || '',
        piso: consultorioExistente?.piso?.toString() || '',
        capacidad: consultorioExistente?.capacidad?.toString() || '1',
        estado: consultorioExistente?.estado || 'disponible',
        equipamiento: consultorioExistente?.equipamiento || ''
    });

    const handleSave = async () => {
        if (!form.numero_consultorio || !form.ubicacion) {
            Alert.alert("Error", "El número y la ubicación son obligatorios");
            return;
        }

        try {
            setLoading(true);
            const method = esEdicion ? 'PUT' : 'POST';
            const url = esEdicion
                ? `${API_URL}/api/admin/consultorios/${consultorioExistente.id_consultorio}`
                : `${API_URL}/api/admin/consultorios`;

            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(form)
            });
            const data = await res.json();

            if (data.success) {
                Alert.alert("Éxito", "Consultorio guardado", [{ text: "OK", onPress: onBack }]);
            } else {
                Alert.alert("Error", data.message);
            }
        } catch (error) {
            console.error('Error al guardar consultorio:', error);
            Alert.alert("Error", "Fallo de conexión");
        } finally { setLoading(false); }
    };

    return (
        <ScrollView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={onBack}><MaterialCommunityIcons name="close" size={28} /></TouchableOpacity>
                <Text style={styles.title}>{esEdicion ? 'Editar Consultorio' : 'Nuevo Consultorio'}</Text>
                <View style={{ width: 28 }} />
            </View>

            <View style={styles.form}>
                <Text style={styles.label}>Número de Consultorio *</Text>
                <TextInput style={styles.input} value={form.numero_consultorio} onChangeText={(t) => setForm({ ...form, numero_consultorio: t })} placeholder="Ej: 101-A" />

                <Text style={styles.label}>Piso</Text>
                <TextInput style={styles.input} value={form.piso} onChangeText={(t) => setForm({ ...form, piso: t })} keyboardType="numeric" />

                <Text style={styles.label}>Ubicación / Área</Text>
                <TextInput style={styles.input} value={form.ubicacion} onChangeText={(t) => setForm({ ...form, ubicacion: t })} placeholder="Ej: Ala Norte, Especialidades" />

                <Text style={styles.label}>Estado Actual</Text>
                <View style={styles.picker}>
                    <Picker selectedValue={form.estado} onValueChange={(itemValue) => setForm({ ...form, estado: itemValue })}>
                        <Picker.Item label="Disponible" value="disponible" />
                        <Picker.Item label="Ocupado" value="ocupado" />
                        <Picker.Item label="Mantenimiento" value="mantenimiento" />
                    </Picker>
                </View>

                <TouchableOpacity style={styles.btn} onPress={handleSave} disabled={loading}>
                    {loading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.btnText}>Guardar Consultorio</Text>}
                </TouchableOpacity>
            </View>
        </ScrollView>
    );
}

FormularioConsultorio.propTypes = {
    onBack: PropTypes.func.isRequired,
    consultorioExistente: PropTypes.shape({
        id_consultorio: PropTypes.number,
        numero_consultorio: PropTypes.string,
        nombre: PropTypes.string,
        ubicacion: PropTypes.string,
        piso: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
        capacidad: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
        estado: PropTypes.string,
        equipamiento: PropTypes.string
    })
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#FFF' },
    header: { flexDirection: 'row', justifyContent: 'space-between', padding: 20, alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#EEE' },
    title: { fontSize: 18, fontWeight: 'bold' },
    form: { padding: 20 },
    label: { fontSize: 14, fontWeight: 'bold', color: '#64748B', marginBottom: 5 },
    input: { backgroundColor: '#F8FAFC', padding: 12, borderRadius: 10, marginBottom: 15, borderWidth: 1, borderColor: '#E2E8F0' },
    picker: { backgroundColor: '#F8FAFC', borderRadius: 10, marginBottom: 15, borderWidth: 1, borderColor: '#E2E8F0' },
    btn: { backgroundColor: '#1A237E', padding: 15, borderRadius: 12, alignItems: 'center', marginTop: 10 },
    btnText: { color: '#FFF', fontWeight: 'bold' }
});