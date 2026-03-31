import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { 
  View, Text, StyleSheet, TouchableOpacity, ScrollView, 
  Alert, ActivityIndicator, Modal, FlatList 
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { API_URL } from '../../backend/api';

const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

export default function GestionHorariosScreen({ user, onBack }) {
  const [loading, setLoading] = useState(false);
  const [diaSeleccionado, setDiaSeleccionado] = useState('Lunes');
  const [horarios, setHorarios] = useState([]);
  const [idMedico, setIdMedico] = useState(null);
  const [consultorios, setConsultorios] = useState([]);
  const [consultorioSel, setConsultorioSel] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);

  useEffect(() => {
    inicializar();
  }, []);

  const inicializar = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/api/consultorios`);
      const data = await response.json();
      if (data.success && data.consultorios.length > 0) {
        setConsultorios(data.consultorios);
        setConsultorioSel(data.consultorios[0]);
      }
      
      const resP = await fetch(`${API_URL}/api/obtener-perfil-medico/${user.id}`);
      const dataP = await resP.json();
      if (dataP.success && dataP.medico) {
        setIdMedico(dataP.medico.id_medico);
        cargarHorarios(dataP.medico.id_medico);
      }
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const cargarHorarios = async (medId) => {
    try {
      const response = await fetch(`${API_URL}/api/mis-horarios/${medId}`);
      const data = await response.json();
      if (data.success) setHorarios(data.horarios);
    } catch (e) { console.log(e); }
  };

  const agregarHorario = async (inicio, fin) => {
    if (!consultorioSel) return Alert.alert("Atención", "Seleccione un lugar.");
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/api/guardar-horario`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id_medico: idMedico,
          id_consultorio: consultorioSel.id_consultorio,
          dia_semana: diaSeleccionado,
          hora_inicio: inicio,
          hora_fin: fin
        })
      });
      if ((await response.json()).success) cargarHorarios(idMedico);
    } catch (e) { 
      console.error(e);
      Alert.alert("Error", "Error de conexión"); 
    }
    finally { setLoading(false); }
  };

  const eliminarHorario = (id) => {
    Alert.alert("Confirmar", "¿Eliminar este horario?", [
      { text: "No" },
      { text: "Sí", style: 'destructive', onPress: () => {
        fetch(`${API_URL}/api/eliminar-horario/${id}`, { method: 'DELETE' });
        cargarHorarios(idMedico);
      }}
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <Modal visible={modalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.pickerContainer}>
            <Text style={styles.modalTitle}>Lugar de Consulta</Text>
            <FlatList
              data={consultorios}
              keyExtractor={(item) => item.id_consultorio.toString()}
              renderItem={({ item }) => (
                <TouchableOpacity 
                  style={[styles.pickerItem, consultorioSel?.id_consultorio === item.id_consultorio && styles.pickerItemActive]} 
                  onPress={() => { setConsultorioSel(item); setModalVisible(false); }}
                >
                  <View>
                    <Text style={styles.itemNombre}>{item.nombre}</Text>
                    <Text style={styles.itemDetalle}>Consultorio {item.numero_consultorio} • Piso {item.piso}</Text>
                  </View>
                  {consultorioSel?.id_consultorio === item.id_consultorio && <MaterialCommunityIcons name="check" size={20} color="#1A237E" />}
                </TouchableOpacity>
              )}
            />
            <TouchableOpacity style={styles.closeBtn} onPress={() => setModalVisible(false)}>
              <Text style={styles.closeBtnText}>Cerrar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <View style={styles.header}>
        <TouchableOpacity onPress={onBack}><MaterialCommunityIcons name="arrow-left" size={24} color="#1A1A1A" /></TouchableOpacity>
        <Text style={styles.headerTitle}>Agenda Médica</Text>
        <TouchableOpacity onPress={() => cargarHorarios(idMedico)}><MaterialCommunityIcons name="reload" size={22} color="#1A1A1A" /></TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        
        <Text style={styles.sectionLabel}>Día de la semana</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.daysRow}>
          {DIAS.map(dia => (
            <TouchableOpacity 
              key={dia} 
              style={[styles.dayChip, diaSeleccionado === dia && styles.dayChipActive]}
              onPress={() => setDiaSeleccionado(dia)}
            >
              <Text style={[styles.dayText, diaSeleccionado === dia && styles.dayTextActive]}>{dia}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <Text style={styles.sectionLabel}>Ubicación</Text>
        <TouchableOpacity style={styles.dropdown} onPress={() => setModalVisible(true)}>
          <Text style={styles.dropdownValue}>
            {consultorioSel ? `${consultorioSel.nombre} (${consultorioSel.numero_consultorio})` : "Seleccionar..."}
          </Text>
          <MaterialCommunityIcons name="chevron-down" size={20} color="#999" />
        </TouchableOpacity>

        <Text style={styles.sectionLabel}>Acciones rápidas</Text>
        <View style={styles.quickActions}>
          <TouchableOpacity style={styles.quickBtn} onPress={() => agregarHorario('08:00', '12:00')}>
            <Text style={styles.quickBtnTitle}>Bloque Mañana</Text>
            <Text style={styles.quickBtnTime}>08:00 - 12:00</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.quickBtn} onPress={() => agregarHorario('14:00', '18:00')}>
            <Text style={styles.quickBtnTitle}>Bloque Tarde</Text>
            <Text style={styles.quickBtnTime}>14:00 - 18:00</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.listHeader}>
          <Text style={styles.listTitle}>Horarios Disponibles</Text>
          <Text style={styles.listSubtitle}>{diaSeleccionado}</Text>
        </View>

        {horarios.filter(h => h.dia_semana === diaSeleccionado).map((h) => (
          <View key={h.id_horario} style={styles.card}>
            <View style={styles.cardInfo}>
              <Text style={styles.timeText}>{h.hora_inicio.substring(0, 5)} - {h.hora_fin.substring(0, 5)}</Text>
              <Text style={styles.cardSub}>{h.nombre_consultorio || 'Consultorio'}</Text>
            </View>
            <TouchableOpacity onPress={() => eliminarHorario(h.id_horario)}>
              <MaterialCommunityIcons name="trash-can-outline" size={20} color="#E53935" />
            </TouchableOpacity>
          </View>
        ))}
      </ScrollView>

      {loading && <View style={styles.loader}><ActivityIndicator color="#1A237E" /></View>}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, paddingTop: 40 },
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#1A1A1A' },
  scroll: { padding: 20 },
  sectionLabel: { fontSize: 13, fontWeight: '600', color: '#888', marginBottom: 10, textTransform: 'uppercase', letterSpacing: 1 },
  
  daysRow: { marginBottom: 30 },
  dayChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8, backgroundColor: '#F5F5F5', marginRight: 8 },
  dayChipActive: { backgroundColor: '#1A237E' },
  dayText: { color: '#666', fontWeight: '500', fontSize: 14 },
  dayTextActive: { color: '#FFF' },

  dropdown: { backgroundColor: '#F9F9F9', padding: 15, borderRadius: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 30, borderWidth: 1, borderColor: '#EEE' },
  dropdownValue: { fontSize: 15, color: '#333', fontWeight: '500' },

  quickActions: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 35 },
  quickBtn: { backgroundColor: '#F5F7FF', width: '48%', padding: 15, borderRadius: 12, borderWidth: 1, borderColor: '#E0E6FF' },
  quickBtnTitle: { fontSize: 14, fontWeight: '700', color: '#1A237E' },
  quickBtnTime: { fontSize: 12, color: '#666', marginTop: 4 },

  listHeader: { marginBottom: 20 },
  listTitle: { fontSize: 20, fontWeight: '700', color: '#1A1A1A' },
  listSubtitle: { fontSize: 14, color: '#888', marginTop: 2 },

  card: { backgroundColor: '#FFF', padding: 18, borderRadius: 15, flexDirection: 'row', alignItems: 'center', marginBottom: 12, borderWidth: 1, borderColor: '#F0F0F0' },
  cardInfo: { flex: 1 },
  timeText: { fontSize: 16, fontWeight: '700', color: '#1A1A1A' },
  cardSub: { color: '#888', fontSize: 13, marginTop: 3 },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', padding: 25 },
  pickerContainer: { backgroundColor: '#FFF', borderRadius: 20, padding: 20 },
  modalTitle: { fontSize: 18, fontWeight: '700', color: '#1A1A1A', marginBottom: 15 },
  pickerItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: '#F5F5F5' },
  itemNombre: { fontWeight: '600', color: '#333', fontSize: 15 },
  itemDetalle: { color: '#888', fontSize: 12 },
  closeBtn: { marginTop: 15, alignItems: 'center' },
  closeBtnText: { color: '#1A237E', fontWeight: '700' },
  loader: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(255,255,255,0.8)', justifyContent: 'center', alignItems: 'center' }
});

GestionHorariosScreen.propTypes = {
  user: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  }).isRequired,
  onBack: PropTypes.func.isRequired,
};