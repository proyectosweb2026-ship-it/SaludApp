import React, { useState, useEffect } from 'react';
import { 
  View, Text, StyleSheet, TouchableOpacity, ScrollView, 
  ActivityIndicator, RefreshControl, Alert 
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { API_URL } from '../../backend/api';
import PropTypes from 'prop-types';

export default function ExamenesScreen({ user, onBack }) {
  const [examenes, setExamenes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const cargarExamenes = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/api/examenes/paciente/${user.id}`);
      const data = await response.json();
      if (data.success) {
        setExamenes(data.examenes);
      }
    } catch (error) {
      console.error("Error al cargar exámenes:", error);
      Alert.alert("Error", "No se pudo conectar con el servidor.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    cargarExamenes();
  }, []);

  // SOLUCIÓN SONARQUBE: Extraer lógica compleja del render (Ternarias anidadas)
  const renderContent = () => {
    if (loading) {
      return <ActivityIndicator size="large" color="#1A237E" style={styles.loader} />;
    }

    if (examenes.length === 0) {
      return (
        <View style={styles.empty}>
          <MaterialCommunityIcons name="folder-open-outline" size={70} color="#CBD5E1" />
          <Text style={styles.emptyText}>No tienes órdenes de exámenes registradas.</Text>
        </View>
      );
    }

    return examenes.map((item) => (
      <View key={item.id_examen_solicitado || item.id_examen} style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.iconBox}>
            <MaterialCommunityIcons name="clipboard-text-search" size={24} color="#1A237E" />
          </View>
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={styles.examName}>{item.nombre_examen}</Text>
            <Text style={styles.doctorName}>Ordenado por: Dr. {item.nombre_medico} {item.apellido_medico}</Text>
          </View>
        </View>

        <View style={styles.infoRow}>
          <MaterialCommunityIcons name="calendar" size={16} color="#64748B" />
          <Text style={styles.infoText}>
            Fecha: {new Date(item.fecha_solicitud).toLocaleDateString('es-ES')}
          </Text>
        </View>

        <View style={styles.obsBox}>
          <Text style={styles.obsLabel}>INDICACIONES / OBSERVACIONES:</Text>
          <Text style={styles.obsText}>{item.observaciones || "Sin indicaciones específicas."}</Text>
        </View>
      </View>
    ));
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <MaterialCommunityIcons name="arrow-left" size={26} color="#1A237E" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Órdenes Médicas</Text>
      </View>

      <ScrollView 
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={cargarExamenes} />}
      >
        {renderContent()}
      </ScrollView>
    </View>
  );
}

ExamenesScreen.propTypes = {
  user: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  }).isRequired,
  onBack: PropTypes.func.isRequired,
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  header: { paddingTop: 50, paddingBottom: 15, paddingHorizontal: 20, backgroundColor: '#FFF', flexDirection: 'row', alignItems: 'center', elevation: 2 },
  backBtn: { marginLeft: 15, padding: 5 },
  headerTitle: { fontSize: 20, fontWeight: 'bold', marginLeft: 10, color: '#1E293B' },
  content: { padding: 20 },
  loader: { marginTop: 40 },
  card: { backgroundColor: '#FFF', borderRadius: 15, padding: 15, marginBottom: 15, elevation: 3 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  iconBox: { width: 45, height: 45, backgroundColor: '#E8EAF6', borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  examName: { fontSize: 17, fontWeight: 'bold', color: '#1A237E' },
  doctorName: { fontSize: 13, color: '#64748B' },
  infoRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  infoText: { fontSize: 14, color: '#475569', marginLeft: 5 },
  obsBox: { backgroundColor: '#F1F5F9', padding: 12, borderRadius: 8, marginTop: 5 },
  obsLabel: { fontSize: 11, fontWeight: 'bold', color: '#94A3B8', marginBottom: 4 },
  obsText: { fontSize: 13, color: '#334155', lineHeight: 18 },
  empty: { alignItems: 'center', marginTop: 100 },
  emptyText: { fontSize: 16, color: '#94A3B8', marginTop: 10 }
});