import React, { useState, useEffect, useCallback } from 'react';
import PropTypes from 'prop-types';
import { 
  View, Text, StyleSheet, TouchableOpacity, 
  ActivityIndicator, ScrollView, RefreshControl, Modal 
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { API_URL } from '../../backend/api';

// IMPORTACIÓN DE PANTALLAS
import FichaMedicaScreen from './FichaMedicaScreen';
import AgendarCitaScreen from './AgendarCitaScreen';
import HistoriaClinicaScreen from './HistoriaClinicaScreen';
import ExamenesScreen from './ExamenesScreen';

export default function HomeScreen({ user, onLogout }) {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [perfilCompleto, setPerfilCompleto] = useState(false);
  
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [mostrarAgenda, setMostrarAgenda] = useState(false);
  const [mostrarHistoria, setMostrarHistoria] = useState(false);
  const [mostrarExamenes, setMostrarExamenes] = useState(false);
  
  const [citas, setCitas] = useState([]);
  const [citaSeleccionada, setCitaSeleccionada] = useState(null);

  const cargarDatos = useCallback(async () => {
    if (!user?.id) return;
    try {
      const resPerfil = await fetch(`${API_URL}/api/verificar-perfil/${user.id}`);
      const dataPerfil = await resPerfil.json();
      setPerfilCompleto(dataPerfil.completo || false);

      const resCitas = await fetch(`${API_URL}/api/citas-paciente/${user.id}`);
      const dataCitas = await resCitas.json();
      
      if (dataCitas.success) {
        const ordenadas = (dataCitas.citas || []).sort((a, b) => {
          if (a.estado === 'pendiente' && b.estado !== 'pendiente') return -1;
          if (a.estado !== 'pendiente' && b.estado === 'pendiente') return 1;
          return new Date(a.fecha_cita) - new Date(b.fecha_cita);
        });
        setCitas(ordenadas);
      }
    } catch (error) {
      console.error("Error cargando datos:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user.id]);

  useEffect(() => { cargarDatos(); }, [cargarDatos]);

  const obtenerDia = (fechaStr) => {
    if (!fechaStr) return "00";
    const fecha = new Date(fechaStr);
    return (fecha.getUTCDate()).toString().padStart(2, '0');
  };

  const obtenerMes = (fechaStr) => {
    if (!fechaStr) return "---";
    const meses = ["ENE", "FEB", "MAR", "ABR", "MAY", "JUN", "JUL", "AGO", "SEP", "OCT", "NOV", "DIC"];
    const fecha = new Date(fechaStr);
    return meses[fecha.getUTCMonth()];
  };

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" color="#1A237E" /></View>;

  if (mostrarFormulario) return <FichaMedicaScreen userId={user.id} onComplete={() => { setMostrarFormulario(false); cargarDatos(); }} />;
  if (mostrarAgenda) return <AgendarCitaScreen user={user} onBack={() => { setMostrarAgenda(false); cargarDatos(); }} />;
  if (mostrarHistoria) return <HistoriaClinicaScreen user={user} onBack={() => setMostrarHistoria(false)} />;
  if (mostrarExamenes) return <ExamenesScreen user={user} onBack={() => setMostrarExamenes(false)} />;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView 
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); cargarDatos(); }} color="#1A237E" />}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.welcome}>Bienvenido,</Text>
            <Text style={styles.userName}>{user.nombre}</Text>
          </View>
          <TouchableOpacity onPress={onLogout} style={styles.logoutBtn}>
            <MaterialCommunityIcons name="power" size={26} color="#FF5252" />
          </TouchableOpacity>
        </View>

        <View style={styles.content}>
          {!perfilCompleto && (
            <TouchableOpacity style={styles.warningCard} onPress={() => setMostrarFormulario(true)}>
              <MaterialCommunityIcons name="account-alert-outline" size={30} color="#E65100" />
              <View style={{ flex: 1, marginLeft: 15 }}>
                <Text style={styles.warningTitle}>Ficha Médica Incompleta</Text>
                <Text style={styles.warningText}>Completa tus datos para agendar.</Text>
              </View>
              <MaterialCommunityIcons name="chevron-right" size={24} color="#E65100" />
            </TouchableOpacity>
          )}

          <Text style={styles.sectionTitle}>Servicios Disponibles</Text>
          <View style={styles.grid}>
            <ActionCard title="Agendar" icon="calendar-plus" color="#E8EAF6" iconColor="#1A237E" disabled={!perfilCompleto} onPress={() => setMostrarAgenda(true)} />
            <ActionCard title="Historia" icon="file-document-outline" color="#E8EAF6" iconColor="#1A237E" disabled={!perfilCompleto} onPress={() => setMostrarHistoria(true)} />
            <ActionCard title="Exámenes" icon="clipboard-pulse-outline" color="#E8EAF6" iconColor="#1A237E" disabled={!perfilCompleto} onPress={() => setMostrarExamenes(true)} />
          </View>

          <Text style={styles.sectionTitle}>Mis Citas</Text>

          {citas.length > 0 ? (
            citas.map((cita) => (
              <TouchableOpacity 
                key={cita.id_cita} 
                style={[styles.citaCard, cita.estado === 'completada' && { opacity: 0.8 }]} 
                onPress={() => setCitaSeleccionada(cita)}
              >
                <View style={[styles.dateBox, cita.estado === 'completada' && { backgroundColor: '#F1F5F9' }]}>
                  <Text style={[styles.dateDay, cita.estado === 'completada' && { color: '#64748B' }]}>{obtenerDia(cita.fecha_cita)}</Text>
                  <Text style={[styles.dateMonth, cita.estado === 'completada' && { color: '#94A3B8' }]}>{obtenerMes(cita.fecha_cita)}</Text>
                </View>
                
                <View style={styles.citaInfoContainer}>
                  <Text style={styles.doctorName}>Dr. {cita.nombre_medico} {cita.apellido_medico}</Text>
                  <Text style={styles.specialtyText}>{cita.especialidad}</Text>
                  <View style={styles.detailsRow}>
                    <MaterialCommunityIcons name="clock-outline" size={14} color="#1A237E" />
                    <Text style={styles.detailsText}> {cita.hora_cita.substring(0, 5)} hs</Text>
                  </View>
                </View>

                <View style={[styles.statusBadge, { backgroundColor: cita.estado === 'pendiente' ? '#FFF3E0' : '#E8F5E9' }]}>
                  <Text style={[styles.statusText, { color: cita.estado === 'pendiente' ? '#E65100' : '#2E7D32' }]}>
                    {cita.estado.toUpperCase()}
                  </Text>
                </View>
              </TouchableOpacity>
            ))
          ) : (
            <View style={styles.emptyCard}><Text style={styles.emptyText}>No hay citas registradas.</Text></View>
          )}
        </View>
      </ScrollView>

      {/* MODAL DETALLE */}
      <Modal visible={citaSeleccionada !== null} animationType="slide" transparent onRequestClose={() => setCitaSeleccionada(null)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Detalle de la Cita</Text>
              <TouchableOpacity onPress={() => setCitaSeleccionada(null)}><MaterialCommunityIcons name="close" size={28} color="#1A237E" /></TouchableOpacity>
            </View>
            {citaSeleccionada && (
              <ScrollView>
                <DetailItem icon="doctor" label="Médico" value={`Dr. ${citaSeleccionada.nombre_medico} ${citaSeleccionada.apellido_medico}`} />
                <DetailItem icon="stethoscope" label="Especialidad" value={citaSeleccionada.especialidad} />
                <DetailItem icon="calendar" label="Fecha" value={new Date(citaSeleccionada.fecha_cita).toLocaleDateString('es-ES', {timeZone: 'UTC'})} />
                <DetailItem icon="office-building" label="Consultorio" value={citaSeleccionada.numero_consultorio || "Por asignar"} />
                <View style={styles.motivoContainer}>
                  <Text style={styles.motivoLabel}>Motivo:</Text>
                  <Text style={styles.motivoText}>{citaSeleccionada.motivo_consulta || "Sin especificar"}</Text>
                </View>
                <TouchableOpacity style={styles.btnCerrarModal} onPress={() => setCitaSeleccionada(null)}><Text style={styles.btnCerrarText}>Volver</Text></TouchableOpacity>
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

HomeScreen.propTypes = {
  user: PropTypes.shape({
    id: PropTypes.number.isRequired,
    nombre: PropTypes.string.isRequired,
  }).isRequired,
  onLogout: PropTypes.func.isRequired,
};

// AUXILIARES
const ActionCard = ({ title, icon, color, iconColor, onPress, disabled }) => (
  <TouchableOpacity style={[styles.card, { backgroundColor: color, opacity: disabled ? 0.6 : 1 }]} onPress={onPress} disabled={disabled}>
    <MaterialCommunityIcons name={icon} size={28} color={iconColor} />
    <Text style={[styles.cardTitle, { color: iconColor }]}>{title}</Text>
  </TouchableOpacity>
);

ActionCard.propTypes = {
  title: PropTypes.string.isRequired,
  icon: PropTypes.string.isRequired,
  color: PropTypes.string.isRequired,
  iconColor: PropTypes.string.isRequired,
  onPress: PropTypes.func.isRequired,
  disabled: PropTypes.bool,
};

const DetailItem = ({ icon, label, value }) => (
  <View style={styles.detailRow}>
    <MaterialCommunityIcons name={icon} size={22} color="#1A237E" />
    <View style={{ marginLeft: 15 }}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  </View>
);

DetailItem.propTypes = {
  icon: PropTypes.string.isRequired,
  label: PropTypes.string.isRequired,
  value: PropTypes.string.isRequired,
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fb' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 25, paddingTop: 50, paddingBottom: 20, backgroundColor: '#fff', borderBottomLeftRadius: 30, borderBottomRightRadius: 30, elevation: 4 },
  welcome: { fontSize: 13, color: '#78909C' },
  userName: { fontSize: 20, fontWeight: 'bold', color: '#1A237E' },
  logoutBtn: { backgroundColor: '#FFEBEE', padding: 8, borderRadius: 12 },
  content: { padding: 20 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#263238', marginBottom: 15 },
  grid: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 25 },
  card: { width: '31%', paddingVertical: 20, borderRadius: 20, alignItems: 'center', elevation: 2 },
  cardTitle: { marginTop: 8, fontSize: 12, fontWeight: '700' },
  warningCard: { backgroundColor: '#FFF3E0', padding: 15, borderRadius: 20, flexDirection: 'row', alignItems: 'center', marginBottom: 25, borderWidth: 1, borderColor: '#FFE0B2' },
  warningTitle: { fontWeight: 'bold', color: '#E65100' },
  warningText: { color: '#EF6C00', fontSize: 12 },
  citaCard: { backgroundColor: '#fff', borderRadius: 24, padding: 16, flexDirection: 'row', alignItems: 'center', marginBottom: 12, elevation: 3 },
  dateBox: { backgroundColor: '#E8EAF6', paddingVertical: 10, paddingHorizontal: 10, borderRadius: 18, alignItems: 'center', minWidth: 65 },
  dateDay: { fontSize: 22, fontWeight: 'bold', color: '#1A237E' },
  dateMonth: { fontSize: 11, fontWeight: '800', color: '#7986CB' },
  citaInfoContainer: { flex: 1, marginLeft: 15 },
  doctorName: { fontSize: 16, fontWeight: 'bold', color: '#1E293B' },
  specialtyText: { fontSize: 13, color: '#64748B', marginBottom: 4 },
  detailsText: { fontSize: 12, color: '#1A237E', fontWeight: 'bold' },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 12 },
  statusText: { fontSize: 10, fontWeight: '900' },
  emptyCard: { padding: 30, alignItems: 'center' },
  emptyText: { color: '#78909C' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#fff', borderTopLeftRadius: 30, borderTopRightRadius: 30, padding: 25, maxHeight: '85%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 25 },
  modalTitle: { fontSize: 22, fontWeight: 'bold', color: '#1A237E' },
  detailRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  detailLabel: { fontSize: 12, color: '#78909C' },
  detailValue: { fontSize: 16, fontWeight: 'bold', color: '#263238' },
  motivoContainer: { backgroundColor: '#F5F6FA', padding: 15, borderRadius: 15, marginVertical: 20 },
  motivoLabel: { fontWeight: 'bold', color: '#1A237E', marginBottom: 5 },
  motivoText: { color: '#455A64' },
  btnCerrarModal: { backgroundColor: '#1A237E', padding: 15, borderRadius: 15, alignItems: 'center' },
  btnCerrarText: { color: '#fff', fontWeight: 'bold' }
});