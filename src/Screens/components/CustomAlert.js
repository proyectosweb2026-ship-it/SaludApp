import React from 'react';
import { Modal, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function CustomAlert({ visible, title, message, type = 'success', onClose, onConfirm }) {
  const isConfirm = type === 'confirm';
  const iconName = type === 'success' ? 'check-circle' : (type === 'error' ? 'close-circle' : 'alert-circle');
  const iconColor = type === 'success' ? '#4CAF50' : (type === 'error' ? '#FF5252' : '#FF9800');

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.alertBox}>
          <View style={[styles.iconContainer, { backgroundColor: iconColor + '20' }]}>
            <MaterialCommunityIcons name={iconName} size={40} color={iconColor} />
          </View>
          
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.message}>{message}</Text>

          <View style={isConfirm ? styles.row : styles.column}>
            {isConfirm && (
              <TouchableOpacity 
                style={[styles.button, styles.cancelButton]} 
                onPress={onClose}
              >
                <Text style={styles.cancelButtonText}>Cancelar</Text>
              </TouchableOpacity>
            )}
            
            <TouchableOpacity 
              style={[styles.button, { backgroundColor: '#1A237E', flex: isConfirm ? 1 : 0 }]} 
              onPress={onConfirm ? onConfirm : onClose}
            >
              <Text style={styles.buttonText}>{isConfirm ? 'Sí, continuar' : 'Aceptar'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  alertBox: { width: '85%', backgroundColor: '#FFF', borderRadius: 25, padding: 25, alignItems: 'center', elevation: 10 },
  iconContainer: { width: 70, height: 70, borderRadius: 35, justifyContent: 'center', alignItems: 'center', marginBottom: 15 },
  title: { fontSize: 20, fontWeight: 'bold', color: '#1A237E', marginBottom: 10 },
  message: { fontSize: 15, color: '#78909C', textAlign: 'center', marginBottom: 20, lineHeight: 22 },
  row: { flexDirection: 'row', gap: 10 },
  column: { width: '100%' },
  button: { paddingVertical: 14, borderRadius: 15, alignItems: 'center', minWidth: 100 },
  cancelButton: { flex: 1, backgroundColor: '#ECEFF1' },
  buttonText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
  cancelButtonText: { color: '#546E7A', fontWeight: 'bold', fontSize: 16 }
});