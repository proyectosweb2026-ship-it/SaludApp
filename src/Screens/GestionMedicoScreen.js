import React, { useState, useEffect } from 'react';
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

function GestionMedicos({ onBack }) {
  const [medicos, setMedicos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [selectedId, setSelectedId] = useState(null);

  const [form, setForm] = useState({
    nombre: '', apellido: '', documento: '', email: '', 
    password: '', especialidad: '', registro_medico: '', id_rol: 2
  });

  const [alert, setAlert] = useState({ visible: false, title: '', message: '', type: 'success', onConfirm: null });

  useEffect(() => { cargarMedicos(); }, []);

  const mostrarAlerta = (title, message, type = 'success', onConfirm = null) => {
    setAlert({ visible: true, title, message, type, onConfirm });
  };

  const cerrarAlerta = () => setAlert(prev => ({ ...prev, visible: false }));

  const cargarMedicos = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_URL}/api/admin/medicos-detallado`);
      const data = await res.json();
      if (data.success) setMedicos(data.medicos);
    } catch (e) {
      console.error("Error al cargar:", e);
    } finally { setLoading(false); }
  };

  const abrirFormulario = (item = null) => {
    if (item) {
      setSelectedId(item.id_usuario);
      setForm({
        nombre: item.nombre || '',
        apellido: item.apellido || '',
        documento: item.documento?.toString() || '',
        email: item.email || '',
        password: '',
        especialidad: item.especialidad || '',
        registro_medico: item.registro_medico || '',
        id_rol: 2
      });
    } else {
      setSelectedId(null);
      setForm({ nombre: '', apellido: '', documento: '', email: '', password: '', especialidad: '', registro_medico: '', id_rol: 2 });
    }
    setShowForm(true);
  };

  const guardarMedico = async () => {
    if (!form.nombre || !form.email || !form.especialidad || (!selectedId && !form.password)) {
      mostrarAlerta("Atención", "Nombre, Email, Especialidad y Contraseña son obligatorios", "info");
      return;
    }

    try {
      const endpoint = selectedId 
        ? `${API_URL}/api/admin/editar-medico/${selectedId}` 
        : `${API_URL}/api/admin/registrar-medico`;
      
      const res = await fetch(endpoint, {
        method: selectedId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (data.success) {
        mostrarAlerta("¡Éxito!", data.message, "success", () => {
          cerrarAlerta();
          setShowForm(false);
          cargarMedicos();
        });
      } else {
        mostrarAlerta("Error", data.error || "No se pudo procesar", "error");
      }
    } catch (e) {
      console.error("Error al guardar médico:", e);
      mostrarAlerta("Error", "Error de conexión con el servidor", "error");
    }
  };

  const eliminarMedico = (id) => {
    const procederAEliminar = async () => {
      cerrarAlerta();
      try {
        const res = await fetch(`${API_URL}/api/admin/eliminar-medico/${id}`, { method: 'DELETE' });
        const data = await res.json();
        if (data.success) {
          mostrarAlerta("Eliminado", "Médico eliminado correctamente", "success", () => {
            cerrarAlerta();
            cargarMedicos();
          });
        }
      } catch (e) {
        console.error("Error al eliminar médico:", e);
        mostrarAlerta("Error", "No se pudo eliminar", "error");
      }
    };
    mostrarAlerta("Confirmar", "¿Seguro que deseas eliminar este registro médico?", "confirm", procederAEliminar);
  };

  const renderForm = () => (
    <View style={styles.modalOverlay}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
        style={{ width: '100%' }}
      >
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{selectedId ? 'Editar' : 'Nuevo'} Médico</Text>
            <TouchableOpacity onPress={() => setShowForm(false)}>
              <MaterialCommunityIcons name="close-circle" size={32} color="#EF4444" />
            </TouchableOpacity>
          </View>

          <ScrollView 
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollForm}
          >
            <View style={styles.row}>
                <View style={{flex:1, marginRight:10}}>
                    <Text style={styles.label}>Nombre *</Text>
                    <TextInput style={styles.input} value={form.nombre} onChangeText={(t) => setForm({...form, nombre: t})} />
                </View>
                <View style={{flex:1}}>
                    <Text style={styles.label}>Apellido *</Text>
                    <TextInput style={styles.input} value={form.apellido} onChangeText={(t) => setForm({...form, apellido: t})} />
                </View>
            </View>

            <Text style={styles.label}>Documento de Identidad *</Text>
            <TextInput style={styles.input} keyboardType="numeric" value={form.documento} onChangeText={(t) => setForm({...form, documento: t})} />

            <Text style={styles.label}>Especialidad *</Text>
            <TextInput style={styles.input} value={form.especialidad} onChangeText={(t) => setForm({...form, especialidad: t})} />

            <Text style={styles.label}>Número de Registro Médico</Text>
            <TextInput style={styles.input} value={form.registro_medico} onChangeText={(t) => setForm({...form, registro_medico: t})} />

            <Text style={styles.label}>Correo Electrónico *</Text>
            <TextInput style={styles.input} keyboardType="email-address" value={form.email} onChangeText={(t) => setForm({...form, email: t})} />

            {!selectedId && (
              <>
                <Text style={styles.label}>Contraseña *</Text>
                <TextInput style={styles.input} secureTextEntry value={form.password} onChangeText={(t) => setForm({...form, password: t})} />
              </>
            )}

            <TouchableOpacity style={styles.btnSave} onPress={guardarMedico}>
              <Text style={styles.btnSaveText}>{selectedId ? 'Actualizar' : 'Registrar'} Médico</Text>
            </TouchableOpacity>

            {/* Espaciador inferior para evitar cortes en barras de navegación */}
            <View style={{ height: Platform.OS === 'android' ? 40 : 20 }} />
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFF" />
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack}>
          <MaterialCommunityIcons name="arrow-left" size={28} color="#1A237E" />
        </TouchableOpacity>
        <Text style={styles.title}>Personal Médico</Text>
        <TouchableOpacity onPress={() => abrirFormulario()}>
          <MaterialCommunityIcons name="plus-circle" size={35} color="#1A237E" />
        </TouchableOpacity>
      </View>

      {loading ? <ActivityIndicator size="large" color="#1A237E" style={{marginTop: 50}} /> : (
        <FlatList 
          data={medicos}
          keyExtractor={item => item.id_usuario.toString()}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.info}>
                <Text style={styles.cardTitle}>{item.nombre} {item.apellido}</Text>
                <Text style={styles.cardSub}>{item.especialidad}</Text>
                <Text style={styles.cardLoc}>Registro: {item.registro_medico || 'N/A'}</Text>
              </View>
              <View style={styles.actions}>
                <TouchableOpacity onPress={() => abrirFormulario(item)}>
                  <MaterialCommunityIcons name="pencil" size={26} color="#1A237E" style={{marginRight: 15}} />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => eliminarMedico(item.id_usuario)}>
                  <MaterialCommunityIcons name="trash-can" size={26} color="#EF4444" />
                </TouchableOpacity>
              </View>
            </View>
          )}
          contentContainerStyle={{ padding: 15, paddingBottom: 100 }}
          ListEmptyComponent={<Text style={{textAlign: 'center', marginTop: 30, color: '#64748B'}}>No hay médicos registrados</Text>}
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
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4
  },
  info: { flex: 1 },
  cardTitle: { fontSize: 17, fontWeight: 'bold', color: '#1E293B' },
  cardSub: { color: '#4338CA', fontSize: 14, fontWeight: '600', marginVertical: 2 },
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
    maxHeight: '90%' 
  },
  scrollForm: {
    paddingBottom: 40 
  },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: '#1A237E' },
  label: { fontSize: 14, fontWeight: 'bold', color: '#475569', marginTop: 12, marginBottom: 6 },
  input: { backgroundColor: '#F8FAFC', padding: 12, borderRadius: 12, borderWidth: 1, borderColor: '#E2E8F0', fontSize: 16 },
  row: { flexDirection: 'row' },
  btnSave: { 
    backgroundColor: '#1A237E', 
    padding: 16, 
    borderRadius: 15, 
    marginTop: 25, 
    alignItems: 'center',
    shadowColor: '#1A237E',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 5
  },
  btnSaveText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 }
});

GestionMedicos.propTypes = {
  onBack: PropTypes.func.isRequired,
};

export default GestionMedicos;