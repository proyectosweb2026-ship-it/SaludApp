import React, { useState } from 'react';
import { View, StyleSheet, Platform, StatusBar } from 'react-native';
// 1. IMPORTANTE: Importar el Provider
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

// Importación de Pantallas Base
import LoginScreen from './src/Screens/loginScreen';
import RegistroScreen from './src/Screens/registrerScreen';
import HomeScreen from './src/Screens/HomeScreen';
import HomeMedicoScreen from './src/Screens/HomeMedicoScreen';
import AdminDashboard from './src/Screens/AdminDashboard';
import ListaUsuarios from './src/Screens/ListarUsuariosScreen';

// Pantallas de Gestión de Médicos
import GestionMedicos from './src/Screens/GestionMedicoScreen';
import RegistrarMedico from './src/Screens/RegistrarMedicosScreen';

// Pantallas de Gestión de Consultorios
import GestionConsultorios from './src/Screens/GestionConsultoriosScreen';
import FormularioConsultorio from './src/Screens/FormularioConsultorioScreen';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState('login');
  const [userData, setUserData] = useState(null);

  const [adminSection, setAdminSection] = useState('menu');
  const [medicoSeleccionado, setMedicoSeleccionado] = useState(null);
  const [consultorioSeleccionado, setConsultorioSeleccionado] = useState(null);

  const handleLoginSuccess = (user) => {
    setUserData(user);
    if (user.id_rol === 1) {
      setCurrentScreen('admin');
    } else if (user.id_rol === 2) {
      setCurrentScreen('home_medico');
    } else {
      setCurrentScreen('home');
    }
  };

  const handleLogout = () => {
    setUserData(null);
    setAdminSection('menu');
    setMedicoSeleccionado(null);
    setConsultorioSeleccionado(null);
    setCurrentScreen('login');
  };

  const renderAdminContent = () => {
    switch (adminSection) {
      case 'lista_usuarios':
        return <ListaUsuarios onBack={() => setAdminSection('menu')} />;
      case 'gestion_medicos':
        return (
          <GestionMedicos
            onBack={() => setAdminSection('menu')}
            onAddPath={() => {
              setMedicoSeleccionado(null);
              setAdminSection('formulario_medico');
            }}
            onEditPath={(medico) => {
              setMedicoSeleccionado(medico);
              setAdminSection('formulario_medico');
            }}
          />
        );
      case 'formulario_medico':
        return (
          <RegistrarMedico
            medicoExistente={medicoSeleccionado}
            onBack={() => setAdminSection('gestion_medicos')}
          />
        );
      case 'gestion_consultorios':
        return (
          <GestionConsultorios
            onBack={() => setAdminSection('menu')}
            onAdd={() => {
              setConsultorioSeleccionado(null);
              setAdminSection('formulario_consultorio');
            }}
            onEdit={(cons) => {
              setConsultorioSeleccionado(cons);
              setAdminSection('formulario_consultorio');
            }}
          />
        );
      case 'formulario_consultorio':
        return (
          <FormularioConsultorio
            consultorioExistente={consultorioSeleccionado}
            onBack={() => setAdminSection('gestion_consultorios')}
          />
        );
      default:
        return (
          <AdminDashboard
            user={userData}
            onLogout={handleLogout}
            onNavigate={(section) => setAdminSection(section)}
          />
        );
    }
  };

  // --- RENDERIZADO PRINCIPAL ENVUELTO EN SAFEAREAPROVIDER ---
  return (
    <SafeAreaProvider>
      <View style={styles.mainWrapper}>
        {/* Esto asegura que el contenido de admin no choque con la barra de Android */}
        {currentScreen === 'admin' && (
          <View style={styles.container}>
            {renderAdminContent()}
          </View>
        )}

        {currentScreen === 'home' && <HomeScreen user={userData} onLogout={handleLogout} />}

        {currentScreen === 'home_medico' && <HomeMedicoScreen user={userData} onLogout={handleLogout} />}

        {currentScreen === 'login' && (
          <LoginScreen onGoToRegister={() => setCurrentScreen('register')} onLoginSuccess={handleLoginSuccess} />
        )}

        {currentScreen === 'register' && (
          <RegistroScreen onBack={() => setCurrentScreen('login')} />
        )}
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  mainWrapper: {
    flex: 1,
  },
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    // Refuerzo opcional para Android si la pantalla de Admin no usa internamente SafeArea
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
});