import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import {
  View, Text, StyleSheet, TouchableOpacity,
  ScrollView, ActivityIndicator, RefreshControl
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { API_URL } from '../../backend/api';


import PerfilMedicoScreen from './PerfilMedicoScreen';
import GestionHorariosScreen from './GestionarHorariosScreen';
import AtencionCitaScreen from './AtencionCitaScreen';

export default function HomeMedicoScreen({ user, onLogout }) {

  const insets = useSafeAreaInsets();

  // Estados
  const [mostrarRegistroPerfil, setMostrarRegistroPerfil] = useState(false);
  const [mostrarHorarios, setMostrarHorarios] = useState(false);
  const [citaSeleccionada, setCitaSeleccionada] = useState(null);
  const [citas, setCitas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    cargarCitas();
  }, []);

  const cargarCitas = async () => {
    try {
      const response = await fetch(`${API_URL}/api/citas-medico/${user.id}`);
      const data = await response.json();
      if (data.success) {

        setCitas(data.citas.filter(c => c.estado !== 'completada'));
      }
    } catch (error) {
      console.error("Error al obtener citas:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    cargarCitas();
  };


  if (mostrarRegistroPerfil) {
    return <PerfilMedicoScreen user={user} onBack={() => { setMostrarRegistroPerfil(false); cargarCitas(); }} />;
  }

  if (mostrarHorarios) {
    return <GestionHorariosScreen user={user} onBack={() => { setMostrarHorarios(false); cargarCitas(); }} />;
  }

  if (citaSeleccionada) {
    return (
      <AtencionCitaScreen
        cita={citaSeleccionada}
        onBack={() => {
          setCitaSeleccionada(null);
          cargarCitas();
        }}
      />
    );
  }


  return (
    <View style={styles.container}>
      {/* StatusBar configura los iconos de la barra superior (hora, batería) */}
      <StatusBar style="dark" translucent backgroundColor="transparent" />


      <View style={[styles.header, { paddingTop: insets.top + 15 }]}>
        <View>
          <Text style={styles.welcome}>Panel Médico</Text>
          <Text style={styles.userName}>Dr. {user.nombre} {user.apellido}</Text>
        </View>
        <TouchableOpacity onPress={onLogout} style={styles.logoutBtn}>
          <MaterialCommunityIcons name="power" size={24} color="#FF5252" />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.sectionTitle}>Mi Consultorio Virtual</Text>

        {/* ACCESOS RÁPIDOS */}
        <View style={styles.grid}>
          <TouchableOpacity
            style={styles.menuCard}
            onPress={() => setMostrarRegistroPerfil(true)}
          >
            <View style={[styles.iconCircle, { backgroundColor: '#E8EAF6' }]}>
              <MaterialCommunityIcons name="doctor" size={28} color="#1A237E" />
            </View>
            <Text style={styles.menuText}>Mi Perfil</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.menuCard}
            onPress={() => setMostrarHorarios(true)}
          >
            <View style={[styles.iconCircle, { backgroundColor: '#E1F5FE' }]}>
              <MaterialCommunityIcons name="clock-edit-outline" size={28} color="#0288D1" />
            </View>
            <Text style={styles.menuText}>Horarios</Text>
          </TouchableOpacity>
        </View>

        {/* TARJETA DE RESUMEN */}
        <View style={styles.statsCard}>
          <View style={styles.statsInfo}>
            <Text style={styles.statsTitle}>Citas por Atender</Text>
            {loading ? (
              <ActivityIndicator color="#fff" style={{ marginTop: 10 }} />
            ) : (
              <Text style={styles.statsNumber}>{citas.length}</Text>
            )}
            <Text style={styles.statsSub}>Hoy es un buen día para ayudar</Text>
          </View>
          <MaterialCommunityIcons name="calendar-check" size={60} color="rgba(255,255,255,0.2)" />
        </View>

        {/* LISTADO DE CITAS */}
        <View style={styles.agendaHeader}>
          <Text style={styles.sectionTitle}>Próximos Pacientes</Text>
          <TouchableOpacity onPress={cargarCitas} style={styles.refreshIcon}>
            <MaterialCommunityIcons name="refresh" size={20} color="#1A237E" />
          </TouchableOpacity>
        </View>

        {citas.length === 0 ? (
          <View style={styles.emptyContainer}>
            <MaterialCommunityIcons name="calendar-blank-outline" size={60} color="#CFD8DC" />
            <Text style={styles.emptyText}>No tienes citas pendientes.</Text>
          </View>
        ) : (
          citas.map((item) => (
            <TouchableOpacity
              key={item.id_cita}
              style={styles.citaCard}
              onPress={() => setCitaSeleccionada(item)}
              activeOpacity={0.7}
            >
              <View style={styles.horaBadge}>
                <Text style={styles.horaText}>{item.hora_cita.substring(0, 5)}</Text>
                <Text style={styles.amPmText}>{Number.parseInt(item.hora_cita.substring(0, 2)) >= 12 ? 'PM' : 'AM'}</Text>
              </View>

              <View style={styles.citaInfo}>
                <Text style={styles.pacienteNombre} numberOfLines={1}>
                  {item.nombre_paciente} {item.apellido_paciente}
                </Text>
                <Text style={styles.pacienteDoc}>C.C. {item.documento_paciente}</Text>
                <View style={styles.motivoContainer}>
                  <MaterialCommunityIcons name="comment-text-outline" size={14} color="#78909C" />
                  <Text style={styles.motivoText} numberOfLines={1}> {item.motivo_consulta}</Text>
                </View>
              </View>

              <View style={styles.actionIcon}>
                <MaterialCommunityIcons name="chevron-right" size={24} color="#B0BEC5" />
              </View>
            </TouchableOpacity>
          ))
        )}

        <View style={{ height: 50 + insets.bottom }} />
      </ScrollView>
    </View>
  );
}

HomeMedicoScreen.propTypes = {
  user: PropTypes.shape({
    id: PropTypes.number.isRequired,
    nombre: PropTypes.string.isRequired,
    apellido: PropTypes.string.isRequired,
  }).isRequired,
  onLogout: PropTypes.func.isRequired,
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FF' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 25,
    paddingBottom: 20,
    backgroundColor: '#fff',
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    elevation: 10,
    shadowColor: '#1A237E',
    shadowOpacity: 0.1,
    shadowRadius: 10
  },
  welcome: { fontSize: 13, color: '#90A4AE', fontWeight: 'bold', textTransform: 'uppercase' },
  userName: { fontSize: 20, fontWeight: 'bold', color: '#1A237E', marginTop: 2 },
  logoutBtn: { backgroundColor: '#FFEBEE', padding: 10, borderRadius: 14 },

  content: { padding: 20 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#37474F', letterSpacing: -0.5 },

  grid: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 15, marginBottom: 25 },
  menuCard: {
    backgroundColor: '#fff',
    width: '48%',
    padding: 20,
    borderRadius: 24,
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 15
  },
  iconCircle: { width: 55, height: 55, borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  menuText: { fontSize: 14, fontWeight: 'bold', color: '#455A64' },

  statsCard: {
    backgroundColor: '#1A237E',
    padding: 25,
    borderRadius: 28,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 30,
    elevation: 8,
  },
  statsInfo: { flex: 1 },
  statsTitle: { color: 'rgba(255,255,255,0.7)', fontSize: 14, fontWeight: '600' },
  statsNumber: { color: '#fff', fontSize: 48, fontWeight: 'bold', marginVertical: 2 },
  statsSub: { color: 'rgba(255,255,255,0.5)', fontSize: 12 },

  agendaHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  refreshIcon: { padding: 5 },

  citaCard: {
    backgroundColor: '#fff',
    flexDirection: 'row',
    padding: 16,
    borderRadius: 22,
    alignItems: 'center',
    marginBottom: 14,
    elevation: 2,
  },
  horaBadge: {
    backgroundColor: '#F0F2F5',
    width: 65,
    height: 65,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center'
  },
  horaText: { color: '#1A237E', fontWeight: 'bold', fontSize: 16 },
  amPmText: { color: '#78909C', fontSize: 10, fontWeight: 'bold' },

  citaInfo: { flex: 1, marginLeft: 15 },
  pacienteNombre: { fontSize: 16, fontWeight: 'bold', color: '#263238' },
  pacienteDoc: { fontSize: 12, color: '#90A4AE', marginBottom: 4 },
  motivoContainer: { flexDirection: 'row', alignItems: 'center' },
  motivoText: { fontSize: 12, color: '#546E7A', fontStyle: 'italic', flex: 1 },

  emptyContainer: { alignItems: 'center', marginTop: 40, opacity: 0.6 },
  emptyText: { color: '#90A4AE', marginTop: 15, fontSize: 15, textAlign: 'center' }
});