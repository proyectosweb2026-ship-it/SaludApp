import React, { useState, useEffect } from 'react';
import { 
  View, Text, StyleSheet, FlatList, TouchableOpacity, 
  ActivityIndicator, TextInput, ScrollView, KeyboardAvoidingView, 
  Platform, SafeAreaView, StatusBar 
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { API_URL } from '../../backend/api';
import CustomAlert from './components/CustomAlert';

export default function GestionConsultorios({ onBack }) {
  const [consultorios, setConsultorios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [selectedId, setSelectedId] = useState(null);

  const [form, setForm] = useState({
    numero_consultorio: '', nombre: '', ubicacion: '',
    piso: '', capacidad: '1', estado: 'disponible', equipamiento: ''
  });

  const [alert, setAlert] = useState({ 
    visible: false, title: '', message: '', type: 'success', onConfirm: null 
  });

  useEffect(() => { fetchConsultorios(); }, []);

  const mostrarAlerta = (title, message, type = 'success', onConfirm = null) => {
    setAlert({ visible: true, title, message, type, onConfirm });
  };

  const cerrarAlerta = () => setAlert(prev => ({ ...prev, visible: false }));

  const fetchConsultorios = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_URL}/api/admin/consultorios`);
      const data = await res.json();
      if (data.success) setConsultorios(data.consultorios);
    } catch (e) {
      console.error("Error al cargar:", e);
    } finally { setLoading(false); }
  };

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
    if (!form.numero_consultorio || !form.ubicacion) {
      mostrarAlerta("Atención", "Número y ubicación son obligatorios", "info");
      return;
    }

    try {
      const url = selectedId ? `${API_URL}/api/admin/consultorios/${selectedId}` : `${API_URL}/api/admin/consultorios`;
      const res = await fetch(url, {
        method: selectedId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (data.success) {
        mostrarAlerta("¡Éxito!", data.message, "success", () => {
          cerrarAlerta();
          setShowForm(false);
          fetchConsultorios();
        });
      }
    } catch (e) {
      mostrarAlerta("Error", "No se pudo guardar la información", "error");
    }
  };

  const eliminarConsultorio = (id) => {
    const procederAEliminar = async () => {
      cerrarAlerta(); 
      try {
        const res = await fetch(`${API_URL}/api/admin/consultorios/${id}`, { method: 'DELETE' });
        const data = await res.json();
        if (data.success) {
          mostrarAlerta("Eliminado", "El registro ha sido borrado correctamente.", "success", () => {
            cerrarAlerta();
            fetchConsultorios();
          });
        }
      } catch (e) {
        mostrarAlerta("Error", "No se pudo eliminar el consultorio.", "error");
      }
    };

    mostrarAlerta("Confirmar Eliminación", "¿Estás seguro de que deseas eliminar este consultorio?", "confirm", procederAEliminar);
  };

  const renderForm = () => (
    <View style={styles.modalOverlay}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{width: '100%'}}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{selectedId ? 'Editar' : 'Nuevo'} Consultorio</Text>
            <TouchableOpacity onPress={() => setShowForm(false)}>
              <MaterialCommunityIcons name="close-circle" size={32} color="#EF4444" />
            </TouchableOpacity>
          </View>

          <ScrollView 
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollForm}
          >
            <Text style={styles.label}>Número de Consultorio *</Text>
            <TextInput style={styles.input} keyboardType="numeric" value={form.numero_consultorio} onChangeText={(t) => setForm({...form, numero_consultorio: t})} />
            
            <Text style={styles.label}>Nombre Identificador</Text>
            <TextInput style={styles.input} value={form.nombre} onChangeText={(t) => setForm({...form, nombre: t})} placeholder="Ej: Consultorio 101" />

            <View style={styles.row}>
              <View style={{ flex: 1, marginRight: 10 }}>
                <Text style={styles.label}>Piso</Text>
                <TextInput style={styles.input} keyboardType="numeric" value={form.piso} onChangeText={(t) => setForm({...form, piso: t})} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Capacidad</Text>
                <TextInput style={styles.input} keyboardType="numeric" value={form.capacidad} onChangeText={(t) => setForm({...form, capacidad: t})} />
              </View>
            </View>

            <Text style={styles.label}>Ubicación / Torre *</Text>
            <TextInput style={styles.input} value={form.ubicacion} onChangeText={(t) => setForm({...form, ubicacion: t})} />

            <Text style={styles.label}>Equipamiento</Text>
            <TextInput style={[styles.input, { height: 80, textAlignVertical: 'top' }]} multiline numberOfLines={3} value={form.equipamiento} onChangeText={(t) => setForm({...form, equipamiento: t})} />

            <TouchableOpacity style={styles.btnSave} onPress={guardarConsultorio}>
              <Text style={styles.btnSaveText}>{selectedId ? 'Actualizar' : 'Guardar'} Consultorio</Text>
            </TouchableOpacity>

            {/* ESPACIADOR CRÍTICO PARA EL BOTÓN */}
            <View style={{ height: Platform.OS === 'android' ? 50 : 30 }} />
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </View>
  );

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
          ListEmptyComponent={<Text style={{textAlign: 'center', marginTop: 30, color: '#64748B'}}>No hay registros</Text>}
        />
      )}

      {showForm && renderForm()}

      <CustomAlert 
        visible={alert.visible} 
        title={alert.title} 
        message={alert.message} 
        type={alert.type} 
        onClose={cerrarAlerta} 
        onConfirm={alert.onConfirm}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F1F5F9' },
  header: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    paddingHorizontal: 20, 
    paddingTop: Platform.OS === 'android' ? 10 : 0, 
    paddingBottom: 20, 
    backgroundColor: '#FFF', 
    borderBottomWidth: 1, 
    borderBottomColor: '#E2E8F0' 
  },
  title: { fontSize: 22, fontWeight: 'bold', color: '#1A237E' },
  card: { 
    backgroundColor: '#FFF', 
    borderRadius: 16, 
    padding: 18, 
    marginBottom: 12, 
    flexDirection: 'row', 
    alignItems: 'center', 
    elevation: 2, 
    shadowColor: '#000', 
    shadowOffset: { width: 0, height: 1 }, 
    shadowOpacity: 0.1, 
    shadowRadius: 3 
  },
  info: { flex: 1 },
  cardTitle: { fontSize: 18, fontWeight: 'bold', color: '#1E293B' },
  cardSub: { color: '#64748B', fontSize: 15, marginVertical: 2 },
  cardLoc: { color: '#94A3B8', fontSize: 13 },
  actions: { flexDirection: 'row', alignItems: 'center' },
  modalOverlay: { 
    position: 'absolute', 
    top: 0, left: 0, right: 0, bottom: 0, 
    backgroundColor: 'rgba(0,0,0,0.6)', 
    justifyContent: 'flex-end', 
    zIndex: 1000 
  },
  modalContent: { 
    backgroundColor: '#FFF', 
    borderTopLeftRadius: 30, 
    borderTopRightRadius: 30, 
    paddingHorizontal: 25, 
    paddingTop: 25,
    maxHeight: '90%', 
    width: '100%' 
  },
  scrollForm: {
    paddingBottom: 40 
  },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: '#1A237E' },
  label: { fontSize: 14, fontWeight: 'bold', color: '#475569', marginTop: 12, marginBottom: 6 },
  input: { backgroundColor: '#F8FAFC', padding: 12, borderRadius: 12, borderWidth: 1, borderColor: '#E2E8F0', fontSize: 16, color: '#1E293B' },
  row: { flexDirection: 'row' },
  btnSave: { 
    backgroundColor: '#1A237E', 
    padding: 16, 
    borderRadius: 15, 
    marginTop: 25, 
    alignItems: 'center', 
    elevation: 4,
    shadowColor: '#1A237E',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5
  },
  btnSaveText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 }
});