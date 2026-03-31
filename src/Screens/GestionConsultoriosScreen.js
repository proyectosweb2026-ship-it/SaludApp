import React, { useState, useEffect, useCallback } from 'react';
import PropTypes from 'prop-types';
import { 
  View, Text, StyleSheet, FlatList, TouchableOpacity, 
  ActivityIndicator, TextInput, ScrollView, KeyboardAvoidingView, 
  Platform, StatusBar 
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { API_URL } from '../../backend/api';
import CustomAlert from './components/CustomAlert';

// 1. Definición del componente reutilizable fuera del componente principal
const FormField = ({ label, value, onChange, keyboardType = 'default', placeholder = '', multiline = false, style = {} }) => (
  <View style={style}>
    <Text style={styles.label}>{label}</Text>
    <TextInput 
      style={[styles.input, multiline && { height: 80, textAlignVertical: 'top' }]} 
      keyboardType={keyboardType} 
      value={value} 
      onChangeText={onChange} 
      placeholder={placeholder}
      multiline={multiline}
      // SonarQube a veces pide accesibilidad:
      accessibilityLabel={label}
    />
  </View>
);

// 2. Validación de Props para evitar alertas de mantenibilidad
FormField.propTypes = {
  label: PropTypes.string.isRequired,
  value: PropTypes.string,
  onChange: PropTypes.func.isRequired,
  keyboardType: PropTypes.string,
  placeholder: PropTypes.string,
  multiline: PropTypes.bool,
  style: PropTypes.oneOfType([PropTypes.object, PropTypes.array]),
};
function GestionConsultorios({ onBack }) {
  const [consultorios, setConsultorios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [form, setForm] = useState({ numero_consultorio: '', nombre: '', ubicacion: '', piso: '', capacidad: '1', estado: 'disponible', equipamiento: '' });
  const [alert, setAlert] = useState({ visible: false, title: '', message: '', type: 'success', onConfirm: null });

  const mostrarAlerta = useCallback((title, message, type = 'success', onConfirm = null) => {
    setAlert({ visible: true, title, message, type, onConfirm });
  }, []);

  const cerrarAlerta = () => setAlert(prev => ({ ...prev, visible: false }));

  const fetchConsultorios = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_URL}/api/admin/consultorios`);
      const data = await res.json();
      if (data.success) setConsultorios(data.consultorios);
    } catch (error) {
      // ✅ CUMPLIMOS S2486: Usamos 'error' para informar al usuario
      mostrarAlerta("Error de Carga", `No se pudo conectar: ${error.message}`, "error");
    } finally { setLoading(false); }
  }, [mostrarAlerta]);

  useEffect(() => { fetchConsultorios(); }, [fetchConsultorios]);

  const abrirFormulario = (item = null) => {
    if (item) {
      setSelectedId(item.id_consultorio);
      setForm({
        numero_consultorio: item.numero_consultorio.toString(),
        nombre: item.nombre || '',
        ubicacion: item.ubicacion || '',
        piso: item.piso?.toString() || '',
        capacidad: item.capacidad?.toString() || '1',
        estado: item.estado || 'disponible',
        equipamiento: item.equipamiento || ''
      });
    } else {
      setSelectedId(null);
      setForm({ numero_consultorio: '', nombre: '', ubicacion: '', piso: '', capacidad: '1', estado: 'disponible', equipamiento: '' });
    }
    setShowForm(true);
  };

  const guardarConsultorio = async () => {
    if (!form.numero_consultorio || !form.ubicacion) return mostrarAlerta("Atención", "Número y ubicación son obligatorios", "info");

    try {
      const url = selectedId ? `${API_URL}/api/admin/consultorios/${selectedId}` : `${API_URL}/api/admin/consultorios`;
      const res = await fetch(url, {
        method: selectedId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (data.success) {
        mostrarAlerta("¡Éxito!", data.message, "success", () => { cerrarAlerta(); setShowForm(false); fetchConsultorios(); });
      }
    } catch (error) {
      mostrarAlerta("Error", `No se pudo guardar: ${error.message}`, "error");
    }
  };

  const eliminarConsultorio = (id) => {
    const procederAEliminar = async () => {
      cerrarAlerta(); 
      try {
        const res = await fetch(`${API_URL}/api/admin/consultorios/${id}`, { method: 'DELETE' });
        const data = await res.json();
        if (data.success) {
          mostrarAlerta("Eliminado", "El registro ha sido borrado.", "success", () => { cerrarAlerta(); fetchConsultorios(); });
        }
      } catch (error) {
        mostrarAlerta("Error", `Fallo al eliminar: ${error.message}`, "error");
      }
    };
    mostrarAlerta("Confirmar", "¿Estás seguro de eliminar este consultorio?", "confirm", procederAEliminar);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFF" />
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack}><MaterialCommunityIcons name="arrow-left" size={28} color="#1A237E" /></TouchableOpacity>
        <Text style={styles.title}>Consultorios</Text>
        <TouchableOpacity onPress={() => abrirFormulario()}><MaterialCommunityIcons name="plus-circle" size={35} color="#1A237E" /></TouchableOpacity>
      </View>

      {loading ? <ActivityIndicator size="large" color="#1A237E" style={{marginTop: 50}} /> : (
        <FlatList 
          data={consultorios}
          keyExtractor={item => item.id_consultorio.toString()}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.info}>
                <Text style={styles.cardTitle}>Consultorio {item.numero_consultorio}</Text>
                <Text style={styles.cardSub}>{item.nombre || 'General'}</Text>
                <Text style={styles.cardLoc}>Piso {item.piso} - {item.ubicacion}</Text>
              </View>
              <View style={styles.actions}>
                <TouchableOpacity onPress={() => abrirFormulario(item)}><MaterialCommunityIcons name="pencil" size={26} color="#1A237E" style={{marginRight: 15}} /></TouchableOpacity>
                <TouchableOpacity onPress={() => eliminarConsultorio(item.id_consultorio)}><MaterialCommunityIcons name="trash-can" size={26} color="#EF4444" /></TouchableOpacity>
              </View>
            </View>
          )}
          contentContainerStyle={{ padding: 15, paddingBottom: 100 }}
          ListEmptyComponent={<Text style={styles.emptyText}>No hay registros</Text>}
        />
      )}
      {showForm && (
        <View style={styles.modalOverlay}>
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{width: '100%'}}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>{selectedId ? 'Editar' : 'Nuevo'} Consultorio</Text>
                <TouchableOpacity onPress={() => setShowForm(false)}><MaterialCommunityIcons name="close-circle" size={32} color="#EF4444" /></TouchableOpacity>
              </View>
              <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollForm}>
                <FormField label="Número de Consultorio *" keyboardType="numeric" value={form.numero_consultorio} onChange={(t) => setForm({...form, numero_consultorio: t})} />
                <FormField label="Nombre Identificador" value={form.nombre} onChange={(t) => setForm({...form, nombre: t})} placeholder="Ej: Consultorio 101" />
                <View style={styles.row}>
                  <FormField label="Piso" keyboardType="numeric" value={form.piso} onChange={(t) => setForm({...form, piso: t})} style={{ flex: 1, marginRight: 10 }} />
                  <FormField label="Capacidad" keyboardType="numeric" value={form.capacidad} onChange={(t) => setForm({...form, capacidad: t})} style={{ flex: 1 }} />
                </View>
                <FormField label="Ubicación / Torre *" value={form.ubicacion} onChange={(t) => setForm({...form, ubicacion: t})} />
                <FormField label="Equipamiento" multiline value={form.equipamiento} onChange={(t) => setForm({...form, equipamiento: t})} />
                <TouchableOpacity style={styles.btnSave} onPress={guardarConsultorio}><Text style={styles.btnSaveText}>{selectedId ? 'Actualizar' : 'Guardar'} Consultorio</Text></TouchableOpacity>
                <View style={{ height: 40 }} />
              </ScrollView>
            </View>
          </KeyboardAvoidingView>
        </View>
      )}
      <CustomAlert {...alert} onClose={cerrarAlerta} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F1F5F9' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 15, backgroundColor: '#FFF', borderBottomWidth: 1, borderBottomColor: '#E2E8F0' },
  title: { fontSize: 22, fontWeight: 'bold', color: '#1A237E' },
  card: { backgroundColor: '#FFF', borderRadius: 16, padding: 18, marginBottom: 12, flexDirection: 'row', alignItems: 'center', elevation: 2 },
  info: { flex: 1 },
  cardTitle: { fontSize: 18, fontWeight: 'bold', color: '#1E293B' },
  cardSub: { color: '#64748B', fontSize: 15, marginVertical: 2 },
  cardLoc: { color: '#94A3B8', fontSize: 13 },
  actions: { flexDirection: 'row', alignItems: 'center' },
  modalOverlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end', zIndex: 1000 },
  modalContent: { backgroundColor: '#FFF', borderTopLeftRadius: 30, borderTopRightRadius: 30, paddingHorizontal: 25, paddingTop: 25, maxHeight: '90%' },
  scrollForm: { paddingBottom: 40 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: '#1A237E' },
  label: { fontSize: 14, fontWeight: 'bold', color: '#475569', marginTop: 12, marginBottom: 6 },
  input: { backgroundColor: '#F8FAFC', padding: 12, borderRadius: 12, borderWidth: 1, borderColor: '#E2E8F0', fontSize: 16, color: '#1E293B' },
  row: { flexDirection: 'row' },
  btnSave: { backgroundColor: '#1A237E', padding: 16, borderRadius: 15, marginTop: 25, alignItems: 'center' },
  btnSaveText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
  emptyText: { textAlign: 'center', marginTop: 30, color: '#64748B' }
});

GestionConsultorios.propTypes = { onBack: PropTypes.func.isRequired };
export default GestionConsultorios;