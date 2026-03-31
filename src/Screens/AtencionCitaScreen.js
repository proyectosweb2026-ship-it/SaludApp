import React, { useState } from 'react';
import PropTypes from 'prop-types';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  ScrollView, ActivityIndicator, Platform,
  KeyboardAvoidingView, StatusBar
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useFonts, Poppins_400Regular, Poppins_600SemiBold, Poppins_700Bold } from '@expo-google-fonts/poppins';
import { API_URL } from '../../backend/api';
import CustomAlert from './components/CustomAlert';

export default function AtencionCitaScreen({ cita, onBack }) {
  const [loading, setLoading] = useState(false);

  const [alertConfig, setAlertConfig] = useState({
    visible: false, title: '', message: '', type: 'success', onPress: null
  });


  const [form, setForm] = useState({
    diagnostico: '',
    sintomas: '',
    tratamiento: '',
    examenes_solicitados: '',
    medicamentos_recetados: '',
    observaciones_medicas: '',
    presion_arterial: '',
    temperatura: '',
    peso: '',
    altura: '',
    frecuencia_cardiaca: '',
    proximo_control: null
  });

  let [fontsLoaded] = useFonts({
    Poppins_400Regular, Poppins_600SemiBold, Poppins_700Bold
  });

  const handleFinalizar = async () => {

    if (!form.diagnostico.trim()) {
      setAlertConfig({
        visible: true,
        title: "Campo requerido",
        message: "Por favor, ingrese el diagnóstico del paciente.",
        type: "error"
      });
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/api/finalizar-cita`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id_cita: cita.id_cita,
          id_paciente: cita.id_paciente,
          id_medico: cita.id_medico,
          ...form
        }),
      });

      const data = await response.json();

      if (data.success) {
        setAlertConfig({
          visible: true,
          title: "Consulta Finalizada",
          message: "La historia clínica ha sido guardada y la cita marcada como completada.",
          type: "success",
          onPress: () => onBack()
        });
      } else {
        throw new Error(data.message);
      }
    } catch (error) {
      setAlertConfig({
        visible: true,
        title: "Error al guardar",
        message: "No se pudo conectar con el servidor: " + error.message,
        type: "error"
      });
    } finally {
      setLoading(false);
    }
  };

  if (!fontsLoaded) return null;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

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

      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <MaterialCommunityIcons name="chevron-left" size={32} color="#1A237E" />
        </TouchableOpacity>
        <Text style={styles.titleHeader}>Atención Médica</Text>
        <View style={{ width: 32 }} />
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
          {/* Info del Paciente */}
          <View style={styles.pacienteCard}>
            <MaterialCommunityIcons name="account-circle" size={50} color="#1A237E" />
            <View style={styles.pacienteInfo}>
              <Text style={styles.pName}>{cita.nombre_paciente} {cita.apellido_paciente}</Text>
              <Text style={styles.pMotivo}>Motivo: {cita.motivo_consulta}</Text>
            </View>
          </View>

          {/* Sección: Signos Vitales */}
          <Text style={styles.sectionLabel}>Signos Vitales</Text>
          <View style={styles.gridVitales}>
            <View style={styles.inputWrap}>
              <Text style={styles.label}>Presión Art.</Text>
              <TextInput
                style={styles.input}
                placeholder="120/80"
                onChangeText={(t) => setForm({ ...form, presion_arterial: t })}
              />
            </View>
            <View style={styles.inputWrap}>
              <Text style={styles.label}>Temp (°C)</Text>
              <TextInput
                style={styles.input}
                keyboardType="numeric"
                placeholder="36.5"
                onChangeText={(t) => setForm({ ...form, temperatura: t })}
              />
            </View>
          </View>

          {/* Sección: Evaluación Clínica */}
          <Text style={styles.sectionLabel}>Evaluación Clínica</Text>

          <Text style={styles.label}>Síntomas</Text>
          <TextInput
            style={styles.textArea}
            multiline
            placeholder="Describa los síntomas reportados..."
            onChangeText={(t) => setForm({ ...form, sintomas: t })}
          />

          <Text style={styles.label}>Diagnóstico *</Text>
          <TextInput
            style={[styles.textArea, styles.requiredBorder]}
            multiline
            placeholder="Ingrese el diagnóstico médico..."
            onChangeText={(t) => setForm({ ...form, diagnostico: t })}
          />

          <Text style={styles.label}>Tratamiento</Text>
          <TextInput
            style={styles.textArea}
            multiline
            placeholder="Indicaciones de tratamiento..."
            onChangeText={(t) => setForm({ ...form, tratamiento: t })}
          />

          {/* Sección: Órdenes y Control */}
          <Text style={styles.sectionLabel}>Órdenes y Control</Text>

          <Text style={styles.label}>Exámenes Solicitados</Text>
          <TextInput
            style={styles.textArea}
            multiline
            placeholder="Ej: Hemograma, Ecografía..."
            onChangeText={(t) => setForm({ ...form, examenes_solicitados: t })}
            value={form.examenes_solicitados}
          />

          <Text style={styles.label}>Medicamentos (Receta)</Text>
          <TextInput
            style={styles.textArea}
            multiline
            placeholder="Fármacos y dosis..."
            onChangeText={(t) => setForm({ ...form, medicamentos_recetados: t })}
          />

          <TouchableOpacity
            style={[styles.btnFinalizar, loading && { backgroundColor: '#9FA8DA' }]}
            onPress={handleFinalizar}
            disabled={loading}
          >
            {loading ? <ActivityIndicator color="#fff" /> : (
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <MaterialCommunityIcons name="content-save-check" size={24} color="#fff" style={{ marginRight: 10 }} />
                <Text style={styles.btnText}>Finalizar y Guardar</Text>
              </View>
            )}
          </TouchableOpacity>

          <View style={{ height: 80 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FF',
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#FFF',
    elevation: 2
  },
  titleHeader: { fontSize: 18, fontWeight: 'bold', color: '#1A237E' },
  scrollContent: { padding: 20 },
  pacienteCard: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    padding: 15,
    borderRadius: 15,
    marginBottom: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E8EAF6'
  },
  pacienteInfo: { marginLeft: 15 },
  pName: { fontSize: 16, fontWeight: 'bold', color: '#1A237E' },
  pMotivo: { fontSize: 13, color: '#64748B' },
  sectionLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1A237E',
    marginTop: 10,
    marginBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#E8EAF6',
    paddingBottom: 5
  },
  label: { fontSize: 14, fontWeight: 'bold', color: '#546E7A', marginBottom: 8, marginLeft: 4 },
  gridVitales: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  inputWrap: { flex: 0.48 },
  input: {
    backgroundColor: '#FFF',
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    color: '#263238'
  },
  textArea: {
    backgroundColor: '#FFF',
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    minHeight: 80,
    textAlignVertical: 'top',
    marginBottom: 20
  },
  requiredBorder: { borderColor: '#1A237E', borderLeftWidth: 4 },
  btnFinalizar: {
    backgroundColor: '#1A237E',
    padding: 18,
    borderRadius: 15,
    alignItems: 'center',
    marginTop: 10,
    elevation: 4
  },
  btnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 }
});

AtencionCitaScreen.propTypes = {
  cita: PropTypes.shape({
    id_cita: PropTypes.number.isRequired,
    id_paciente: PropTypes.number.isRequired,
    id_medico: PropTypes.number.isRequired,
    nombre_paciente: PropTypes.string.isRequired,
    apellido_paciente: PropTypes.string.isRequired,
    motivo_consulta: PropTypes.string.isRequired
  }).isRequired,
  onBack: PropTypes.func.isRequired
};