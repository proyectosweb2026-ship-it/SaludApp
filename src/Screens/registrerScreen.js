import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, KeyboardAvoidingView, Platform, Modal, ActivityIndicator
} from 'react-native';
import { FontAwesome, MaterialCommunityIcons } from '@expo/vector-icons';
import { API_URL } from '../../backend/api';

export default function RegistroScreen({ onBack }) {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [formData, setFormData] = useState({
    nombre: '', apellido: '', documento: '', tipo_documento: 'CC',
    email: '', telefono: '', direccion: '', fecha_nacimiento: '',
    genero: 'M', password: '', confirmPassword: '', id_rol: 3
  });

  const handleRegistro = async () => {
    if (formData.password !== formData.confirmPassword) {
      alert("Las contraseñas no coinciden");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/api/registro`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (data.success) {
        setShowSuccessModal(true);
      } else {
        alert(data.message || "No se pudo registrar");
      }
    } catch (error) {
      alert("Error de conexión con el servidor");
    } finally {
      setLoading(false);
    }
  };

  const Selector = ({ opciones, valorActual, campo }) => (
    <View style={styles.selectorRow}>
      {opciones.map((opc) => (
        <TouchableOpacity
          key={opc}
          style={[styles.selectorBtn, valorActual === opc && styles.selectorBtnActive]}
          onPress={() => setFormData({ ...formData, [campo]: opc })}
        >
          <Text style={[styles.selectorText, valorActual === opc && styles.selectorTextActive]}>{opc}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={styles.container}>

      {/* MODAL DE ÉXITO AL REGISTRAR */}
      <Modal visible={showSuccessModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.successBox}>
            <View style={styles.iconCircle}>
              <MaterialCommunityIcons name="account-check" size={50} color="#4CAF50" />
            </View>
            <Text style={styles.successTitle}>¡Bienvenido!</Text>
            <Text style={styles.successMessage}>Tu cuenta ha sido creada con éxito. Ya puedes acceder a todos nuestros servicios.</Text>
            <TouchableOpacity style={styles.successButton} onPress={onBack}>
              <Text style={styles.successButtonText}>Ir al Login</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>

        <View style={styles.header}>
          <Text style={styles.title}>Crea tu Cuenta</Text>
          <View style={styles.stepContainer}>
            <Text style={styles.subtitle}>Paso {step} de 2</Text>
            <View style={styles.progressBar}>
              <View style={[styles.progress, { width: step === 1 ? '50%' : '100%' }]} />
            </View>
          </View>
        </View>

        {step === 1 ? (
          <View style={styles.form}>
            <Text style={styles.sectionLabel}>Información Personal</Text>
            <InputIcon icon="account-outline" placeholder="Nombre" value={formData.nombre} onChangeText={(val) => setFormData({ ...formData, nombre: val })} />
            <InputIcon icon="account-outline" placeholder="Apellido" value={formData.apellido} onChangeText={(val) => setFormData({ ...formData, apellido: val })} />

            <Text style={styles.subLabel}>Tipo de Documento</Text>
            <Selector opciones={['CC', 'TI', 'CE', 'PAS']} valorActual={formData.tipo_documento} campo="tipo_documento" />

            <InputIcon icon="card-account-details-outline" placeholder="Número de Documento" keyboardType="numeric" value={formData.documento} onChangeText={(val) => setFormData({ ...formData, documento: val })} />

            <Text style={styles.subLabel}>Género</Text>
            <Selector opciones={['M', 'F', 'Otro']} valorActual={formData.genero} campo="genero" />

            <TouchableOpacity style={styles.mainButton} onPress={() => setStep(2)}>
              <Text style={styles.buttonText}>Siguiente</Text>
              <MaterialCommunityIcons name="chevron-right" size={24} color="#fff" />
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.form}>
            <Text style={styles.sectionLabel}>Seguridad y Contacto</Text>
            <InputIcon icon="email-outline" placeholder="Correo electrónico" keyboardType="email-address" value={formData.email} onChangeText={(val) => setFormData({ ...formData, email: val })} />
            <InputIcon icon="phone-outline" placeholder="Teléfono" keyboardType="phone-pad" value={formData.telefono} onChangeText={(val) => setFormData({ ...formData, telefono: val })} />
            <InputIcon icon="map-marker-outline" placeholder="Dirección" value={formData.direccion} onChangeText={(val) => setFormData({ ...formData, direccion: val })} />
            <InputIcon icon="calendar-month-outline" placeholder="Nacimiento (AAAA-MM-DD)" value={formData.fecha_nacimiento} onChangeText={(val) => setFormData({ ...formData, fecha_nacimiento: val })} />
            <InputIcon icon="lock-outline" placeholder="Contraseña" secureTextEntry value={formData.password} onChangeText={(val) => setFormData({ ...formData, password: val })} />
            <InputIcon icon="lock-check-outline" placeholder="Confirmar contraseña" secureTextEntry value={formData.confirmPassword} onChangeText={(val) => setFormData({ ...formData, confirmPassword: val })} />

            <View style={styles.buttonRow}>
              <TouchableOpacity style={styles.backButton} onPress={() => setStep(1)}>
                <MaterialCommunityIcons name="chevron-left" size={24} color="#1A237E" />
              </TouchableOpacity>
              <TouchableOpacity style={styles.finalButton} onPress={handleRegistro} disabled={loading}>
                {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Finalizar Registro</Text>}
              </TouchableOpacity>
            </View>
          </View>
        )}

        <TouchableOpacity onPress={onBack} style={styles.footerLink}>
          <Text style={styles.footerText}>¿Ya tienes cuenta? <Text style={styles.linkText}>Inicia Sesión</Text></Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const InputIcon = ({ icon, ...props }) => (
  <View style={styles.inputContainer}>
    <MaterialCommunityIcons name={icon} size={20} color="#1A237E" style={styles.icon} />
    <TextInput style={styles.input} placeholderTextColor="#90A4AE" {...props} />
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FF' },
  scrollContainer: { padding: 25, paddingBottom: 50 },
  header: { alignItems: 'center', marginBottom: 30, marginTop: 20 },

  stepContainer: { width: '100%', alignItems: 'center', marginTop: 10 },
  subtitle: { fontSize: 13, color: '#5C6BC0', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1 },
  progressBar: { height: 6, width: '50%', backgroundColor: '#E8EAF6', borderRadius: 3, marginTop: 8, overflow: 'hidden' },
  progress: { height: '100%', backgroundColor: '#1A237E', borderRadius: 3 },

  form: { width: '100%' },
  sectionLabel: { fontSize: 18, fontWeight: 'bold', color: '#1A237E', marginBottom: 20, marginLeft: 5 },
  subLabel: { fontSize: 12, fontWeight: 'bold', color: '#78909C', marginBottom: 10, marginLeft: 10, textTransform: 'uppercase' },
  title: {
    fontSize: 28,
    fontFamily: 'Poppins_700Bold', 
    color: '#1A237E',
    textAlign: 'center',
    letterSpacing: -1,
    marginBottom: 5
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
    borderRadius: 18,
    paddingHorizontal: 15,
    backgroundColor: '#fff',
    height: 58,
    borderWidth: 1,
    borderColor: '#ECEFF1',
    elevation: 2,
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 5
  },
  icon: { marginRight: 12 },
  input: { flex: 1, fontSize: 15, color: '#263238' },

  selectorRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20, gap: 8 },
  selectorBtn: { flex: 1, paddingVertical: 12, alignItems: 'center', borderRadius: 12, backgroundColor: '#FFF', borderWidth: 1, borderColor: '#ECEFF1' },
  selectorBtnActive: { backgroundColor: '#1A237E', borderColor: '#1A237E' },
  selectorText: { color: '#78909C', fontWeight: 'bold', fontSize: 12 },
  selectorTextActive: { color: '#fff' },

  mainButton: { backgroundColor: '#1A237E', height: 58, borderRadius: 18, justifyContent: 'center', alignItems: 'center', flexDirection: 'row', marginTop: 15, elevation: 4 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },

  buttonRow: { flexDirection: 'row', gap: 12, marginTop: 15 },
  backButton: { width: 60, height: 58, backgroundColor: '#E8EAF6', borderRadius: 18, justifyContent: 'center', alignItems: 'center' },
  finalButton: { flex: 1, backgroundColor: '#1A237E', height: 58, borderRadius: 18, justifyContent: 'center', alignItems: 'center', elevation: 4 },

  footerLink: { marginTop: 30, alignItems: 'center' },
  footerText: { color: '#78909C', fontSize: 14 },
  linkText: { color: '#1A237E', fontWeight: 'bold' },

  // MODAL STYLES
  modalOverlay: { flex: 1, backgroundColor: 'rgba(26, 35, 126, 0.5)', justifyContent: 'center', alignItems: 'center' },
  successBox: { width: '85%', backgroundColor: '#FFF', borderRadius: 30, padding: 30, alignItems: 'center' },
  iconCircle: { width: 90, height: 90, borderRadius: 45, backgroundColor: '#E8F5E9', justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
  successTitle: { fontSize: 24, fontWeight: 'bold', color: '#1A237E', marginBottom: 10 },
  successMessage: { fontSize: 15, color: '#78909C', textAlign: 'center', marginBottom: 25, lineHeight: 22 },
  successButton: { backgroundColor: '#1A237E', width: '100%', paddingVertical: 16, borderRadius: 18, alignItems: 'center' },
  successButtonText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 }
});