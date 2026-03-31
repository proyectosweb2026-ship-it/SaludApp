import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  ScrollView, ActivityIndicator, Platform,
  KeyboardAvoidingView, StatusBar
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { API_URL } from '../../backend/api';
import CustomAlert from './components/CustomAlert';

function PerfilMedicoScreen({ user, onBack }) {
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  const [especialidad, setEspecialidad] = useState('');
  const [registroMedico, setRegistroMedico] = useState('');
  const [titulo, setTitulo] = useState('');
  const [experiencia, setExperiencia] = useState('');
  const [biografia, setBiografia] = useState('');
  const [costo, setCosto] = useState('');

  const [alertConfig, setAlertConfig] = useState({
    visible: false, title: '', message: '', type: 'success', onPress: null
  });

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      const response = await fetch(`${API_URL}/api/obtener-perfil-medico/${user.id}`);
      const data = await response.json();
      if (data.success && data.medico) {
        const m = data.medico;
        setEspecialidad(m.especialidad || '');
        setRegistroMedico(m.registro_medico || '');
        setTitulo(m.titulo || '');
        setExperiencia(m.anos_experiencia?.toString() || '');
        setBiografia(m.biografia || '');
        setCosto(m.costo_consulta?.toString() || '');
      }
    } catch (error) {
      console.error("Error cargando datos previos:", error);
    } finally {
      setFetching(false);
    }
  };

  const handleGuardar = async () => {
    if (!especialidad || !registroMedico || !costo) {
      setAlertConfig({
        visible: true,
        title: "Campos incompletos",
        message: "Por favor completa los campos obligatorios (*).",
        type: "error"
      });
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/api/completar-medico`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id_usuario: user.id,
          especialidad,
          registro_medico: registroMedico,
          titulo,
          anos_experiencia: experiencia,
          biografia,
          costo_consulta: costo
        }),
      });

      const data = await response.json();
      if (data.success) {
        setAlertConfig({
          visible: true,
          title: "¡Perfil Actualizado!",
          message: "Tu información profesional ha sido guardada con éxito.",
          type: "success",
          onPress: () => onBack()
        });
      }
    } catch (error) {
      console.error("Error al guardar perfil:", error);
      setAlertConfig({
        visible: true,
        title: "Error de conexión",
        message: "No se pudo conectar con el servidor.",
        type: "error"
      });
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <View style={[styles.container, { justifyContent: 'center' }]}>
        <ActivityIndicator size="large" color="#1A237E" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* 1. Aseguramos el color de la barra de estado */}
      <StatusBar barStyle="dark-content" backgroundColor="#FFF" />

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
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <MaterialCommunityIcons name="chevron-left" size={32} color="#1A237E" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Perfil Profesional</Text>
        <View style={{ width: 40 }} />
      </View>


      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.infoCard}>
            <MaterialCommunityIcons name="shield-check-outline" size={24} color="#1A237E" />
            <Text style={styles.infoText}>
              Completa tu perfil para generar confianza con tus pacientes.
            </Text>
          </View>

          <Text style={styles.label}>Especialidad Principal *</Text>
          <TextInput style={styles.input} placeholder="Ej: Pediatría" value={especialidad} onChangeText={setEspecialidad} />

          <Text style={styles.label}>Número de Registro Médico *</Text>
          <TextInput style={styles.input} placeholder="Nº de Colegiatura" value={registroMedico} onChangeText={setRegistroMedico} />

          <View style={styles.row}>
            <View style={{ flex: 1, marginRight: 15 }}>
              <Text style={styles.label}>Años de Exp.</Text>
              <TextInput style={styles.input} keyboardType="numeric" value={experiencia} onChangeText={setExperiencia} placeholder="0" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Costo Consulta *</Text>
              <TextInput style={styles.input} keyboardType="numeric" value={costo} onChangeText={setCosto} placeholder="$ 0.00" />
            </View>
          </View>

          <Text style={styles.label}>Título Académico</Text>
          <TextInput style={styles.input} placeholder="Ej: Especialista en..." value={titulo} onChangeText={setTitulo} />

          <Text style={styles.label}>Sobre ti (Biografía)</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            multiline
            placeholder="Cuéntales sobre tu trayectoria..."
            value={biografia}
            onChangeText={setBiografia}
          />

          <TouchableOpacity
            style={[styles.btnGuardar, loading && { backgroundColor: '#9FA8DA' }]}
            onPress={handleGuardar}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <View style={styles.btnContent}>
                <Text style={styles.btnText}>Guardar Cambios</Text>
                <MaterialCommunityIcons name="content-save-check" size={20} color="#FFF" />
              </View>
            )}
          </TouchableOpacity>


          <View style={{ height: Platform.OS === 'ios' ? 120 : 80 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

PerfilMedicoScreen.propTypes = {
  user: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  }).isRequired,
  onBack: PropTypes.func.isRequired,
};

export default PerfilMedicoScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FF',
    // Solución para el texto pegado a la hora en Android
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingTop: 15,
    paddingBottom: 20,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
    elevation: 2
  },
  backBtn: { padding: 5 },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#1A237E' },
  scrollContent: { padding: 25 },
  infoCard: { flexDirection: 'row', backgroundColor: '#E8EAF6', padding: 15, borderRadius: 18, marginBottom: 25, alignItems: 'center', borderWidth: 1, borderColor: '#C5CAE9' },
  infoText: { flex: 1, marginLeft: 12, fontSize: 13, color: '#283593', lineHeight: 18 },
  label: { fontSize: 14, fontWeight: 'bold', color: '#546E7A', marginBottom: 8, marginLeft: 4 },
  input: { backgroundColor: '#FFF', padding: 16, borderRadius: 15, marginBottom: 20, borderWidth: 1, borderColor: '#E0E0E0', color: '#263238' },
  row: { flexDirection: 'row' },
  textArea: { height: 120, textAlignVertical: 'top' },
  btnGuardar: { backgroundColor: '#1A237E', padding: 18, borderRadius: 18, alignItems: 'center', marginTop: 10, elevation: 5 },
  btnContent: { flexDirection: 'row', alignItems: 'center' },
  btnText: { color: '#fff', fontWeight: 'bold', fontSize: 17, marginRight: 10 },
});