import React, { useState } from 'react';
import { 
  View, Text, StyleSheet, ScrollView, TouchableOpacity, 
  TextInput, KeyboardAvoidingView, Platform // 1. SE ELIMINÓ 'Alert' (Unused import)
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { API_URL } from '../../backend/api';
import CustomAlert from './components/CustomAlert';
import PropTypes from 'prop-types'; // 2. IMPORTAR PROP-TYPES

export default function FichaMedicaScreen({ userId, onComplete }) {
  const [ficha, setFicha] = useState({
    id_usuario: userId,
    tipo_sangre: 'O+',
    alergias: '',
    enfermedades_cronicas: '',
    contacto_emergencia: '',
    telefono_emergencia: '',
    eps: ''
  });

  const [alertConfig, setAlertConfig] = useState({
    visible: false,
    title: '',
    message: '',
    type: 'success'
  });

  const enviarFicha = async () => {
    if (!ficha.eps || !ficha.contacto_emergencia || !ficha.telefono_emergencia) {
      setAlertConfig({
        visible: true,
        title: "Campos incompletos",
        message: "Por favor, completa la información de contacto y tu EPS.",
        type: "warning"
      });
      return;
    }

    try {
      const response = await fetch(`${API_URL}/api/completar-paciente`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(ficha),
      });
      
      const data = await response.json();
      
      if (data.success) {
        setAlertConfig({
          visible: true,
          title: "¡Todo listo!",
          message: "Tu ficha médica ha sido guardada correctamente.",
          type: "success"
        });
      }
    } catch (error) {
      // 3. MANEJO DE EXCEPCIÓN (SonarQube)
      console.error("Error al enviar ficha médica:", error); 
      setAlertConfig({
        visible: true,
        title: "Error",
        message: "No pudimos guardar los datos en este momento.",
        type: "error"
      });
    }
  };

  const handleCloseAlert = () => {
    const isSuccess = alertConfig.type === 'success';
    setAlertConfig({ ...alertConfig, visible: false });
  
    if (isSuccess) {
      onComplete();
    }
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={{ flex: 1 }}
    >
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <CustomAlert 
          visible={alertConfig.visible}
          title={alertConfig.title}
          message={alertConfig.message}
          type={alertConfig.type}
          onClose={handleCloseAlert}
        />

        <Text style={styles.title}>Ficha Médica</Text>
        <Text style={styles.subtitle}>Esta información es vital para tus médicos.</Text>

        <View style={styles.card}>
          <Text style={styles.label}>Tipo de Sangre</Text>
          <View style={styles.bloodRow}>
            {['A+', 'A-', 'O+', 'O-', 'AB+'].map(tipo => (
              <TouchableOpacity 
                key={tipo} 
                style={[styles.bloodBtn, ficha.tipo_sangre === tipo && styles.bloodBtnActive]}
                onPress={() => setFicha({...ficha, tipo_sangre: tipo})}
              >
                <Text style={[styles.bloodText, ficha.tipo_sangre === tipo && styles.bloodTextActive]}>{tipo}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <InputFicha label="EPS / Prepagada" icon="hospital-building" value={ficha.eps} onChangeText={(t) => setFicha({...ficha, eps: t})} />
          <InputFicha label="Alergias" icon="alert-circle-outline" placeholder="Ej: Penicilina, polen..." value={ficha.alergias} onChangeText={(t) => setFicha({...ficha, alergias: t})} multiline />
          <InputFicha label="Enfermedades Crónicas" icon="clipboard-pulse" placeholder="Ej: Diabetes, Asma..." value={ficha.enfermedades_cronicas} onChangeText={(t) => setFicha({...ficha, enfermedades_cronicas: t})} />
          <InputFicha label="Contacto Emergencia" icon="account-alert" value={ficha.contacto_emergencia} onChangeText={(t) => setFicha({...ficha, contacto_emergencia: t})} />
          <InputFicha label="Teléfono Emergencia" icon="phone-alert" keyboardType="phone-pad" value={ficha.telefono_emergencia} onChangeText={(t) => setFicha({...ficha, telefono_emergencia: t})} />

          <TouchableOpacity style={styles.saveBtn} onPress={enviarFicha}>
            <Text style={styles.saveBtnText}>Guardar Información</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// 4. VALIDACIÓN DE PROPS PARA EL COMPONENTE PRINCIPAL
FichaMedicaScreen.propTypes = {
  userId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  onComplete: PropTypes.func.isRequired,
};

const InputFicha = ({ label, icon, ...props }) => (
  <View style={styles.inputGroup}>
    <Text style={styles.inputLabel}>{label}</Text>
    <View style={styles.inputWrapper}>
      <MaterialCommunityIcons name={icon} size={20} color="#1A237E" />
      <TextInput style={styles.input} placeholderTextColor="#94A3B8" {...props} />
    </View>
  </View>
);

// 5. VALIDACIÓN DE PROPS PARA EL SUB-COMPONENTE
InputFicha.propTypes = {
  label: PropTypes.string.isRequired,
  icon: PropTypes.string.isRequired,
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fb', padding: 20 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#1A237E', marginTop: 20 },
  subtitle: { color: '#666', marginBottom: 20 },
  card: { backgroundColor: '#fff', borderRadius: 20, padding: 20, elevation: 3, marginBottom: 50 },
  label: { fontWeight: 'bold', marginBottom: 10, color: '#333' },
  inputGroup: { marginBottom: 15 },
  inputLabel: { fontWeight: '600', color: '#333', marginBottom: 5 },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F0F2F5', borderRadius: 12, paddingHorizontal: 15, minHeight: 50 },
  input: { flex: 1, marginLeft: 10, color: '#333' },
  bloodRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  bloodBtn: { padding: 10, borderRadius: 10, borderWidth: 1, borderColor: '#ddd', minWidth: 50, alignItems: 'center' },
  bloodBtnActive: { backgroundColor: '#1A237E', borderColor: '#1A237E' },
  bloodText: { color: '#1A237E', fontWeight: 'bold' },
  bloodTextActive: { color: '#fff' },
  saveBtn: { backgroundColor: '#1A237E', height: 55, borderRadius: 15, justifyContent: 'center', alignItems: 'center', marginTop: 20 },
  saveBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 }
});