import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  Platform, Image, KeyboardAvoidingView, ScrollView, ActivityIndicator, Modal
} from 'react-native';
import { FontAwesome, MaterialIcons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useFonts, Poppins_400Regular, Poppins_700Bold } from '@expo-google-fonts/poppins';
import { API_URL } from '../../backend/api';

function LoginScreen({ onGoToRegister, onLoginSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  // Estados para la conexión
  const [conexionBD, setConexionBD] = useState('Verificando...');
  const [conexionColor, setConexionColor] = useState('#FFA500');

  // Estados para el Modal de Error
  const [errorMsg, setErrorMsg] = useState('');
  const [showErrorModal, setShowErrorModal] = useState(false);

  let [fontsLoaded] = useFonts({ Poppins_400Regular, Poppins_700Bold });

  // Ejecutar prueba de conexión al cargar
  useEffect(() => { probarConexion(); }, []);

  const probarConexion = async () => {
    try {
      const response = await fetch(`${API_URL}/api/test-db`);
      const data = await response.json();
      if (data.success) {
        setConexionBD('Online');
        setConexionColor('#4CAF50');
      } else {
        setConexionBD('Error de Enlace');
        setConexionColor('#F44336');
      }
    } catch (error) {
      console.error('Error al probar conexión:', error);
      setConexionBD('Sin Conexión');
      setConexionColor('#F44336');
    }
  };

  const handleLogin = async () => {
    if (!email || !password) {
      setErrorMsg('Por favor, ingresa tu correo y contraseña para continuar.');
      setShowErrorModal(true);
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/api/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (data.success) {
        onLoginSuccess(data.user);
      } else {
        setErrorMsg(data.message || 'Credenciales inválidas. Revisa tus datos e intenta de nuevo.');
        setShowErrorModal(true);
      }
    } catch (error) {
      console.error('Error during login:', error);
      setErrorMsg('No se pudo establecer comunicación con el servidor.');
      setShowErrorModal(true);
    } finally {
      setLoading(false);
    }
  };

  if (!fontsLoaded && Platform.OS !== 'web') return null;

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>

      {/* MODAL EMERGENTE PERSONALIZADO */}
      <Modal
        visible={showErrorModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowErrorModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.alertBox}>
            <View style={[styles.iconCircle, { backgroundColor: '#FFEBEE' }]}>
              <MaterialCommunityIcons name="shield-alert-outline" size={40} color="#F44336" />
            </View>
            <Text style={styles.alertTitle}>Acceso Denegado</Text>
            <Text style={styles.alertMessage}>{errorMsg}</Text>
            <TouchableOpacity
              style={styles.alertButton}
              onPress={() => setShowErrorModal(false)}
            >
              <Text style={styles.alertButtonText}>Reintentar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <ScrollView contentContainerStyle={styles.container}>

        {/* BADGE DE CONEXIÓN (MANTENIDO) */}
        <View style={[styles.conexionBadge, { backgroundColor: conexionColor }]}>
          <Text style={styles.conexionText}>{conexionBD}</Text>
        </View>

        <Image source={require('../../assets/log.png')} style={styles.logo} resizeMode="contain" />

        <Text style={styles.title}>Iniciar Sesión</Text>
        <Text style={styles.subtitle}>Gestión de Citas Médicas</Text>

        <View style={styles.form}>
          <View style={styles.inputContainer}>
            <FontAwesome name="user-o" size={18} color="#1A237E" style={styles.icon} />
            <TextInput
              style={styles.input}
              placeholder="Correo electrónico"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              editable={!loading}
            />
          </View>

          <View style={styles.inputContainer}>
            <FontAwesome name="lock" size={20} color="#1A237E" style={styles.icon} />
            <TextInput
              style={styles.input}
              placeholder="Contraseña"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              editable={!loading}
            />
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
              <MaterialIcons name={showPassword ? "visibility" : "visibility-off"} size={22} color="#B0BEC5" />
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.button, loading && { opacity: 0.7 }]}
          onPress={handleLogin}
          disabled={loading}
        >
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Entrar</Text>}
        </TouchableOpacity>

        <TouchableOpacity onPress={onGoToRegister} style={{ marginTop: 25 }}>
          <Text style={styles.registerText}>¿Aún no tienes cuenta? <Text style={styles.registerLink}>Regístrate aquí</Text></Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 30, justifyContent: 'center', backgroundColor: '#F8F9FF' },
  conexionBadge: {
    position: 'absolute',
    top: 50,
    right: 30,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 10,
    elevation: 2
  },
  conexionText: { color: '#FFF', fontSize: 10, fontWeight: 'bold', fontFamily: 'Poppins_700Bold' },
  logo: { width: '100%', height: 110, marginBottom: 15 },
  title: { fontSize: 26, fontFamily: 'Poppins_700Bold', color: '#1A237E', textAlign: 'center' },
  subtitle: { fontSize: 14, fontFamily: 'Poppins_400Regular', color: '#78909C', textAlign: 'center', marginBottom: 30 },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 15,
    paddingHorizontal: 15,
    marginBottom: 15,
    height: 55,
    borderWidth: 1,
    borderColor: '#ECEFF1'
  },
  icon: { marginRight: 12 },
  input: { flex: 1, fontSize: 14, fontFamily: 'Poppins_400Regular', color: '#263238' },
  button: {
    backgroundColor: '#1A237E',
    height: 55,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
    elevation: 4
  },
  buttonText: { color: '#FFF', fontSize: 16, fontFamily: 'Poppins_700Bold' },
  registerText: { color: '#78909C', textAlign: 'center', fontSize: 14 },
  registerLink: { color: '#1A237E', fontWeight: 'bold' },

  // ESTILOS DEL MODAL
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', alignItems: 'center' },
  alertBox: { width: '85%', backgroundColor: '#FFF', borderRadius: 25, padding: 25, alignItems: 'center' },
  iconCircle: { width: 70, height: 70, borderRadius: 35, justifyContent: 'center', alignItems: 'center', marginBottom: 15 },
  alertTitle: { fontSize: 18, fontFamily: 'Poppins_700Bold', color: '#1A237E', marginBottom: 8 },
  alertMessage: { fontSize: 14, fontFamily: 'Poppins_400Regular', color: '#546E7A', textAlign: 'center', marginBottom: 20 },
  alertButton: { backgroundColor: '#1A237E', width: '100%', paddingVertical: 12, borderRadius: 12, alignItems: 'center' },
  alertButtonText: { color: '#FFF', fontFamily: 'Poppins_700Bold' }
});

LoginScreen.propTypes = {
  onGoToRegister: PropTypes.func.isRequired,
  onLoginSuccess: PropTypes.func.isRequired,
};

export default LoginScreen;