import React, { useState, useEffect } from 'react';
import { 
  View, Text, StyleSheet, TouchableOpacity, ScrollView, 
  RefreshControl, Alert, Modal, Dimensions
} from 'react-native';
import PropTypes from 'prop-types';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { API_URL } from '../../backend/api';

const { width } = Dimensions.get('window');

export default function HistoriaClinicaScreen({ user, onBack }) {
  const [historia, setHistoria] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);

  const cargarHistoria = async () => {
    try {
      const response = await fetch(`${API_URL}/api/historia-clinica/${user.id}`);
      const data = await response.json();
      if (data.success) setHistoria(data.historia || []);
    } catch (error) {
      console.error("Error loading historia clínica:", error);
      Alert.alert("Error", "No se pudo conectar con el servidor.");
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => { cargarHistoria(); }, []);

const generarPDFProfesional = async (item) => {
    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <style>
            /* Elimina cabeceras y pies de página del navegador/sistema */
            @page { 
              margin: 10mm; 
              size: auto;
            }
            body { 
              font-family: 'Helvetica', Arial, sans-serif; 
              color: #333; 
              padding: 0; 
              margin: 0;
            }
            /* Contenedor principal para simular hoja carta */
            .page-container {
              padding: 20px;
            }
            .header-table {
              width: 100%;
              border-bottom: 2px solid #1A237E;
              margin-bottom: 20px;
            }
            .title {
              color: #1A237E;
              font-size: 22px;
              font-weight: bold;
              margin: 0;
            }
            .subtitle {
              font-size: 10px;
              color: #666;
              text-transform: uppercase;
              letter-spacing: 1px;
            }
            
            /* Tablas de contenido - Usamos tablas porque son más estables en PDF */
            .info-table {
              width: 100%;
              border-collapse: collapse;
              margin-bottom: 20px;
            }
            .info-table th {
              background-color: #F8FAFC;
              text-align: left;
              padding: 8px;
              font-size: 11px;
              color: #475569;
              border: 1px solid #E2E8F0;
              width: 30%;
            }
            .info-table td {
              padding: 8px;
              font-size: 12px;
              border: 1px solid #E2E8F0;
              color: #1E293B;
            }

            .section-header {
              background-color: #1A237E;
              color: white;
              padding: 6px 10px;
              font-size: 12px;
              font-weight: bold;
              border-radius: 4px;
              margin-top: 20px;
              margin-bottom: 10px;
            }

            .observations-box {
              border: 1px solid #E2E8F0;
              padding: 15px;
              font-size: 12px;
              min-height: 100px;
              background-color: #FDFDFD;
            }

            .signature-area {
              margin-top: 80px;
              text-align: center;
            }
            .line {
              width: 200px;
              border-top: 1px solid #000;
              margin: 0 auto 5px auto;
            }
            .footer {
              text-align: center;
              font-size: 9px;
              color: #94A3B8;
              margin-top: 50px;
            }
          </style>
        </head>
        <body>
          <div class="page-container">
            <table class="header-table">
              <tr>
                <td style="padding-bottom: 10px;">
                  <div class="title">SALUDAPP DIGITAL</div>
                  <div class="subtitle">Historia Clínica Electrónica - Reporte Oficial</div>
                </td>
                <td style="text-align: right; font-size: 10px; color: #666;">
                  <strong>Documento No:</strong> HC-${new Date(item.fecha).getTime().toString().slice(-6)}<br>
                  <strong>Fecha de emisión:</strong> ${new Date().toLocaleDateString()}
                </td>
              </tr>
            </table>

            <div class="section-header">DATOS DEL PACIENTE</div>
            <table class="info-table">
              <tr>
                <th>Nombre del Paciente:</th>
                <td>${user.nombre} ${user.apellido}</td>
              </tr>
              <tr>
                <th>ID de Usuario:</th>
                <td>${user.id}</td>
              </tr>
            </table>

            <div class="section-header">INFORMACIÓN DE LA CONSULTA</div>
            <table class="info-table">
              <tr>
                <th>Médico Tratante:</th>
                <td>Dr. ${item.nombre_medico} ${item.apellido_medico}</td>
              </tr>
              <tr>
                <th>Especialidad:</th>
                <td>${item.especialidad}</td>
              </tr>
              <tr>
                <th>Fecha de Atención:</th>
                <td>${new Date(item.fecha).toLocaleDateString()}</td>
              </tr>
            </table>

            <div class="section-header">DETALLES CLÍNICOS</div>
            <table class="info-table">
              <tr>
                <th>Síntomas:</th>
                <td>${item.sintomas || 'No registrados'}</td>
              </tr>
              <tr>
                <th>Signos Vitales:</th>
                <td>Presión: ${item.presion_arterial || 'N/A'} | Temp: ${item.temperatura ? item.temperatura + '°C' : 'N/A'}</td>
              </tr>
            </table>

            <div class="section-header">DIAGNÓSTICO Y PLAN</div>
            <div class="observations-box">
              <strong>DIAGNÓSTICO:</strong><br>
              ${item.diagnostico}<br><br>
              <strong>TRATAMIENTO INDICADO:</strong><br>
              ${item.tratamiento}<br><br>
              <strong>MEDICAMENTOS:</strong><br>
              ${item.medicamentos_recetados || 'Ninguno'}
            </div>

            <div class="signature-area">
              <div class="line"></div>
              <div style="font-size: 12px; font-weight: bold;">Dr. ${item.nombre_medico} ${item.apellido_medico}</div>
              <div style="font-size: 10px; color: #64748B;">Registro Médico Verificado</div>
            </div>

            <div class="footer">
              Este reporte es un documento informativo generado por la plataforma SaludApp.<br>
              La información contenida es confidencial y para uso exclusivo del paciente y personal médico autorizado.
            </div>
          </div>
        </body>
      </html>
    `;

    try {
      const { uri } = await Print.printToFileAsync({ 
        html,
        base64: false 
      });
      await Sharing.shareAsync(uri, { UTI: '.pdf', mimeType: 'application/pdf' });
    } catch (error) {
      console.error("Error generating PDF:", error);
      Alert.alert("Error", "No se pudo generar el documento.");
    }
  };
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backCircle}>
          <MaterialCommunityIcons name="arrow-left" size={24} color="#1A237E" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Mi Historial</Text>
      </View>

      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => {setRefreshing(true); cargarHistoria();}} />}
      >
        {historia.map((item, index) => (
          <TouchableOpacity 
            key={index} 
            style={styles.timelineItem} 
            activeOpacity={0.7}
            onPress={() => setSelectedItem(item)}
          >
            <View style={styles.timeLineContainer}>
              <View style={styles.dot} />
              {index !== historia.length - 1 && <View style={styles.line} />}
            </View>
            
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.cardDate}>{new Date(item.fecha).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric'})}</Text>
                <MaterialCommunityIcons name="chevron-right" size={20} color="#CBD5E1" />
              </View>
              <Text style={styles.cardDoctor}>Dr. {item.nombre_medico} {item.apellido_medico}</Text>
              <Text style={styles.cardSpec}>{item.especialidad}</Text>
              <Text style={styles.cardDiag} numberOfLines={1}>{item.diagnostico}</Text>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <Modal visible={!!selectedItem} animationType="slide" transparent={true} onRequestClose={() => setSelectedItem(null)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Detalle de Consulta</Text>
              <TouchableOpacity onPress={() => setSelectedItem(null)}>
                <MaterialCommunityIcons name="close" size={24} color="#64748B" />
              </TouchableOpacity>
            </View>

            {selectedItem && (
              <ScrollView style={styles.modalBody}>
                <View style={styles.doctorInfo}>
                  <View style={styles.avatar}>
                    <MaterialCommunityIcons name="account-tie-outline" size={30} color="#3F51B5" />
                  </View>
                  <View>
                    <Text style={styles.docNameModal}>Dr. {selectedItem.nombre_medico} {selectedItem.apellido_medico}</Text>
                    <Text style={styles.docSpecModal}>{selectedItem.especialidad}</Text>
                  </View>
                </View>

                <View style={styles.detailSection}>
                  <Text style={styles.detailLabel}>SÍNTOMAS</Text>
                  <Text style={styles.detailValue}>{selectedItem.sintomas || 'No reportados'}</Text>
                </View>

                <View style={[styles.detailSection, { backgroundColor: '#E8EAF6' }]}>
                  <Text style={[styles.detailLabel, { color: '#3F51B5' }]}>DIAGNÓSTICO</Text>
                  <Text style={[styles.detailValue, { fontWeight: '700' }]}>{selectedItem.diagnostico}</Text>
                </View>

                <View style={styles.detailSection}>
                  <Text style={styles.detailLabel}>TRATAMIENTO</Text>
                  <Text style={styles.detailValue}>{selectedItem.tratamiento}</Text>
                  {selectedItem.medicamentos_recetados && (
                    <View style={styles.medTag}>
                      <MaterialCommunityIcons name="pill" size={16} color="#1A237E" />
                      <Text style={styles.medText}>{selectedItem.medicamentos_recetados}</Text>
                    </View>
                  )}
                </View>

                <TouchableOpacity 
                  style={styles.downloadBtn}
                  onPress={() => generarPDFProfesional(selectedItem)}
                >
                  <MaterialCommunityIcons name="file-pdf-box" size={24} color="#FFF" />
                  <Text style={styles.downloadBtnText}>Descargar Reporte (PDF)</Text>
                </TouchableOpacity>
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

HistoriaClinicaScreen.propTypes = {
  user: PropTypes.shape({
    id: PropTypes.string.isRequired,
    nombre: PropTypes.string.isRequired,
    apellido: PropTypes.string.isRequired,
  }).isRequired,
  onBack: PropTypes.func.isRequired,
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F1F5F9' },
  header: { paddingTop: 60, paddingBottom: 20, paddingHorizontal: 20, backgroundColor: '#FFF', flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#E2E8F0' },
  backCircle: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#F8FAFC', justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  headerTitle: { fontSize: 20, fontWeight: '700', color: '#1E293B' },
  scrollContent: { padding: 20 },
  timelineItem: { flexDirection: 'row', marginBottom: 5 },
  timeLineContainer: { width: 30, alignItems: 'center' },
  dot: { width: 12, height: 12, borderRadius: 6, backgroundColor: '#3F51B5', marginTop: 24, zIndex: 1 },
  line: { width: 2, flex: 1, backgroundColor: '#CBD5E1', marginTop: -10 },
  card: { flex: 1, backgroundColor: '#FFF', borderRadius: 16, padding: 16, marginBottom: 20, marginLeft: 10, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between' },
  cardDate: { fontSize: 12, color: '#64748B', fontWeight: '600' },
  cardDoctor: { fontSize: 16, fontWeight: '700', color: '#1E293B', marginTop: 5 },
  cardSpec: { fontSize: 13, color: '#3F51B5', fontWeight: '500' },
  cardDiag: { fontSize: 14, color: '#475569', marginTop: 8, fontStyle: 'italic' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#FFF', borderTopLeftRadius: 30, borderTopRightRadius: 30, height: '85%', padding: 25 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 18, fontWeight: '800', color: '#1E293B' },
  modalBody: { flex: 1 },
  doctorInfo: { flexDirection: 'row', alignItems: 'center', marginBottom: 25, backgroundColor: '#F8FAFC', padding: 15, borderRadius: 20 },
  avatar: { width: 50, height: 50, borderRadius: 25, backgroundColor: '#E8EAF6', justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  docNameModal: { fontSize: 17, fontWeight: '700', color: '#1E293B' },
  docSpecModal: { fontSize: 14, color: '#64748B' },
  detailSection: { padding: 15, borderRadius: 15, marginBottom: 15, borderLeftWidth: 3, borderLeftColor: '#E2E8F0', backgroundColor: '#F8FAFC' },
  detailLabel: { fontSize: 10, fontWeight: '800', color: '#94A3B8', marginBottom: 5, letterSpacing: 1 },
  detailValue: { fontSize: 15, color: '#334155', lineHeight: 22 },
  medTag: { flexDirection: 'row', alignItems: 'center', marginTop: 10, backgroundColor: '#FFF', alignSelf: 'flex-start', padding: 8, borderRadius: 10, borderWidth: 1, borderColor: '#E2E8F0' },
  medText: { marginLeft: 8, color: '#1A237E', fontWeight: '600', fontSize: 13 },
  downloadBtn: { backgroundColor: '#1A237E', flexDirection: 'row', justifyContent: 'center', alignItems: 'center', padding: 18, borderRadius: 20, marginTop: 10, marginBottom: 30 },
  downloadBtnText: { color: '#FFF', fontWeight: '700', marginLeft: 10, fontSize: 16 }
});