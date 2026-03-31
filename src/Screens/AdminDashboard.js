import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
  StatusBar, ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { API_URL } from '../../backend/api';
// 1. IMPORTAR PROP-TYPES
import PropTypes from 'prop-types';

export default function AdminDashboard({ user, onLogout, onNavigate }) {
  const [stats, setStats] = useState({ totalMedicos: 0, totalCitasHoy: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/api/admin/stats`);
      const data = await response.json();
      if (data.success) {
        setStats({
          totalMedicos: data.totalMedicos,
          totalCitasHoy: data.totalCitasHoy
        });
      }
    } catch (error) {
      console.error("Error cargando estadísticas:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.header}>
        <View>
          <Text style={styles.label}>PANEL ADMINISTRATIVO</Text>
          <Text style={styles.welcome}>Dr. {user.nombre} {user.apellido}</Text>
        </View>
        <TouchableOpacity style={styles.logoutCircle} onPress={onLogout}>
          <MaterialCommunityIcons name="power" size={24} color="#FF5252" />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.mainStatusCard}>
          <View>
            <Text style={styles.statusTitle}>Personal Médico</Text>
            {loading ? (
              <ActivityIndicator color="#FFF" style={{ marginVertical: 10 }} />
            ) : (
              <Text style={styles.statusNumber}>{stats.totalMedicos}</Text>
            )}
            <Text style={styles.statusFooter}>Especialistas registrados</Text>
          </View>
          <View style={styles.iconCircleWhite}>
            <MaterialCommunityIcons name="shield-check" size={40} color="#FFF" />
          </View>
        </View>

        <View style={styles.miniStatsRow}>
          <View style={styles.miniCard}>
            <Text style={styles.miniLabel}>Citas Programadas para Hoy</Text>
            <Text style={styles.miniValue}>{loading ? '...' : stats.totalCitasHoy}</Text>
          </View>
          <TouchableOpacity style={styles.refreshBtn} onPress={fetchStats}>
            <MaterialCommunityIcons name="refresh" size={22} color="#1A237E" />
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>Gestión de Plataforma</Text>

        <View style={styles.menuGrid}>
          <AdminButton
            title="Personal Médico" 
            subtitle="Gestionar, editar o dar de alta"
            icon="doctor"
            onPress={() => onNavigate('gestion_medicos')} 
          />
          <AdminButton
            title="Gestionar Consultorios"
            subtitle="Ubicación y disponibilidad"
            icon="hospital-building"
            onPress={() => onNavigate('gestion_consultorios')}
          />
          <AdminButton
            title="Lista de Usuarios"
            subtitle="Control de accesos y roles"
            icon="account-group"
            onPress={() => onNavigate('lista_usuarios')}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// 2. VALIDACIÓN PARA EL COMPONENTE PRINCIPAL
AdminDashboard.propTypes = {
  user: PropTypes.shape({
    nombre: PropTypes.string.isRequired,
    apellido: PropTypes.string.isRequired,
  }).isRequired,
  onLogout: PropTypes.func.isRequired,
  onNavigate: PropTypes.func.isRequired,
};

const AdminButton = ({ title, subtitle, icon, onPress }) => (
  <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
    <View style={styles.iconContainer}>
      <MaterialCommunityIcons name={icon} size={26} color="#1A237E" />
    </View>
    <View style={styles.cardTextContainer}>
      <Text style={styles.cardTitle}>{title}</Text>
      <Text style={styles.cardSubtitle}>{subtitle}</Text>
    </View>
    <MaterialCommunityIcons name="chevron-right" size={20} color="#CBD5E1" />
  </TouchableOpacity>
);

// 3. VALIDACIÓN PARA EL SUB-COMPONENTE
AdminButton.propTypes = {
  title: PropTypes.string.isRequired,
  subtitle: PropTypes.string.isRequired,
  icon: PropTypes.string.isRequired,
  onPress: PropTypes.func.isRequired,
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  header: {
    paddingHorizontal: 24,
    paddingVertical: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9'
  },
  label: { fontSize: 10, fontWeight: '800', color: '#94A3B8', letterSpacing: 1.5 },
  welcome: { fontSize: 20, fontWeight: '700', color: '#1A237E', marginTop: 2 },
  logoutCircle: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#FFF5F5',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FFE0E0'
  },
  scrollContent: { paddingHorizontal: 24, paddingTop: 20 },
  mainStatusCard: {
    backgroundColor: '#1A237E',
    borderRadius: 22,
    padding: 22,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    elevation: 4,
  },
  statusTitle: { color: 'rgba(255,255,255,0.8)', fontSize: 14, fontWeight: '600' },
  statusNumber: { color: '#FFF', fontSize: 42, fontWeight: '800', marginVertical: 2 },
  statusFooter: { color: 'rgba(255,255,255,0.6)', fontSize: 12 },
  iconCircleWhite: { width: 60, height: 60, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.15)', justifyContent: 'center', alignItems: 'center' },
  miniStatsRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 30, justifyContent: 'space-between' },
  miniCard: { backgroundColor: '#FFF', padding: 18, borderRadius: 20, borderWidth: 1, borderColor: '#F1F5F9', flex: 1, marginRight: 10 },
  miniLabel: { fontSize: 12, color: '#64748B', fontWeight: '600' },
  miniValue: { fontSize: 22, fontWeight: '800', color: '#1A237E', marginTop: 4 },
  refreshBtn: { backgroundColor: '#EEF2FF', width: 55, height: 55, borderRadius: 18, justifyContent: 'center', alignItems: 'center' },
  sectionTitle: { fontSize: 13, fontWeight: '700', color: '#64748B', marginBottom: 15, textTransform: 'uppercase' },
  menuGrid: { gap: 12, marginBottom: 30 },
  card: { backgroundColor: '#FFF', flexDirection: 'row', alignItems: 'center', padding: 18, borderRadius: 20, borderWidth: 1, borderColor: '#F1F5F9' },
  iconContainer: { width: 50, height: 50, borderRadius: 14, backgroundColor: '#EEF2FF', justifyContent: 'center', alignItems: 'center' },
  cardTextContainer: { flex: 1, marginLeft: 16 },
  cardTitle: { fontSize: 16, fontWeight: '700', color: '#1E293B' },
  cardSubtitle: { fontSize: 12, color: '#94A3B8', marginTop: 2 },
});