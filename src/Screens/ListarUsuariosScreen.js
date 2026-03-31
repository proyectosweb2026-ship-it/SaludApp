import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import {
    View, Text, StyleSheet, FlatList, ActivityIndicator,
    TextInput, Modal, Pressable, KeyboardAvoidingView,
    Platform, ScrollView, TouchableOpacity
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { API_URL } from '../../backend/api';
import CustomAlert from './components/CustomAlert';

export default function ListaUsuarios({ onBack }) {
    const [usuarios, setUsuarios] = useState([]);
    const [usuariosFiltrados, setUsuariosFiltrados] = useState([]);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);

    const [modalVisible, setModalVisible] = useState(false);
    const [userSelected, setUserSelected] = useState(null);
    const [editNombre, setEditNombre] = useState('');
    const [editApellido, setEditApellido] = useState('');
    const [updating, setUpdating] = useState(false);

    const [alertConfig, setAlertConfig] = useState({
        visible: false,
        title: '',
        message: '',
        type: 'info',
        onConfirm: null
    });

    useEffect(() => { fetchUsuarios(); }, []);

    const mostrarAlerta = (title, message, type = 'info', onConfirm = null) => {
        setAlertConfig({ visible: true, title, message, type, onConfirm });
    };

    const cerrarAlerta = () => setAlertConfig(prev => ({ ...prev, visible: false }));

    const fetchUsuarios = async () => {
        try {
            setLoading(true);
            const response = await fetch(`${API_URL}/api/admin/usuarios`);
            const data = await response.json();
            if (data.success) {
                setUsuarios(data.usuarios);
                setUsuariosFiltrados(data.usuarios);
            }
        } catch (error) {
            console.error("Error fetching usuarios:", error);
            mostrarAlerta("Error", "No se pudieron cargar los usuarios.", "error");
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (text) => {
        setSearch(text);
        const filtered = usuarios.filter(user =>
            `${user.nombre} ${user.apellido} ${user.email}`.toLowerCase().includes(text.toLowerCase())
        );
        setUsuariosFiltrados(filtered);
    };

    const openDetails = (user) => {
        setUserSelected(user);
        setEditNombre(user.nombre);
        setEditApellido(user.apellido);
        setModalVisible(true);
    };

    const verificarSiEstaActivo = (user) => {
        if (!user?.estado) return true;
        return user.estado.toString().toLowerCase().trim() === 'activo';
    };


    const toggleEstado = async () => {
        const actualmenteActivo = verificarSiEstaActivo(userSelected);
        const nuevoEstado = actualmenteActivo ? 'inactivo' : 'activo';

        mostrarAlerta(
            "Confirmar Acción",
            `¿Estás seguro de que deseas ${actualmenteActivo ? 'DESACTIVAR' : 'ACTIVAR'} a este usuario?`,
            "confirm",
            async () => {
                cerrarAlerta();
                try {
                    setUpdating(true);
                    const response = await fetch(`${API_URL}/api/admin/usuarios/${userSelected.id_usuario}/estado`, {
                        method: 'PATCH',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ estado: nuevoEstado })
                    });
                    const data = await response.json();

                    if (data.success) {

                        mostrarAlerta(
                            "¡Éxito!",
                            `Usuario ${nuevoEstado === 'activo' ? 'activado' : 'desactivado'} correctamente.`,
                            "success",
                            () => {
                                cerrarAlerta();
                                setModalVisible(false);
                                fetchUsuarios();
                            }
                        );
                    }
                } catch (error) {
                    console.error("Error changing user status:", error);
                    mostrarAlerta("Error", "Error de red al cambiar estado.", "error");
                } finally {
                    setUpdating(false);
                }
            }
        );
    };

    const guardarCambios = async () => {
        if (!editNombre.trim() || !editApellido.trim()) {
            return mostrarAlerta("Atención", "Completa todos los campos.", "info");
        }
        try {
            setUpdating(true);
            const response = await fetch(`${API_URL}/api/admin/usuarios/${userSelected.id_usuario}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ nombre: editNombre, apellido: editApellido })
            });
            const data = await response.json();
            if (data.success) {
                mostrarAlerta(
                    "¡Actualizado!",
                    "Datos guardados correctamente.",
                    "success",
                    () => {
                        cerrarAlerta();
                        setModalVisible(false);
                        fetchUsuarios();
                    }
                );
            }
        } catch (error) {
            console.error("Error saving user information:", error);
            mostrarAlerta("Error", "No se pudo guardar la información.", "error");
        } finally {
            setUpdating(false);
        }
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Pressable onPress={onBack} style={styles.backBtn}>
                    <MaterialCommunityIcons name="arrow-left" size={26} color="#1A237E" />
                </Pressable>
                <Text style={styles.headerTitle}>Gestión de Usuarios</Text>
                <View style={{ width: 40 }} />
            </View>

            <View style={styles.searchContainer}>
                <View style={styles.searchBar}>
                    <MaterialCommunityIcons name="magnify" size={20} color="#64748B" />
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Buscar usuario..."
                        value={search}
                        onChangeText={handleSearch}
                    />
                </View>
            </View>

            {loading ? (
                <View style={styles.center}><ActivityIndicator size="large" color="#1A237E" /></View>
            ) : (
                <FlatList
                    data={usuariosFiltrados}
                    keyExtractor={(item) => item.id_usuario.toString()}
                    renderItem={({ item }) => {
                        const esActivo = verificarSiEstaActivo(item);
                        return (
                            <TouchableOpacity
                                style={[styles.card, !esActivo && styles.cardInactivo]}
                                onPress={() => openDetails(item)}
                            >
                                <View style={[styles.avatar, !esActivo && styles.avatarInactivo]}>
                                    <Text style={[styles.avatarText, !esActivo && styles.textInactivo]}>
                                        {item.nombre?.charAt(0).toUpperCase()}
                                    </Text>
                                </View>
                                <View style={styles.cardInfo}>
                                    <Text style={[styles.userName, !esActivo && styles.textInactivo]}>
                                        {item.nombre} {item.apellido}
                                    </Text>
                                    <Text style={styles.userEmail}>{item.email}</Text>


                                    <View style={styles.badgeRow}>
                                        <View style={styles.badge}>
                                            <Text style={styles.badgeText}>{item.nombre_rol || 'Usuario'}</Text>
                                        </View>
                                        {!esActivo && (
                                            <View style={styles.badgeInactivo}>
                                                <Text style={styles.badgeTextInactivo}>INACTIVO</Text>
                                            </View>
                                        )}
                                    </View>
                                </View>
                                <MaterialCommunityIcons
                                    name="chevron-right"
                                    size={22}
                                    color={esActivo ? "#1A237E" : "#CBD5E1"}
                                />
                            </TouchableOpacity>
                        );
                    }}
                    contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
                />
            )}

            <Modal visible={modalVisible} animationType="slide" transparent onRequestClose={() => setModalVisible(false)}>
                <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalIndicator} />
                        <ScrollView showsVerticalScrollIndicator={false}>
                            <View style={styles.modalHeader}>
                                <View style={[styles.largeAvatar, !verificarSiEstaActivo(userSelected) && styles.avatarInactivo]}>
                                    <Text style={[styles.largeAvatarText, !verificarSiEstaActivo(userSelected) && styles.textInactivo]}>
                                        {userSelected?.nombre?.charAt(0)}
                                    </Text>
                                </View>
                                <Text style={styles.modalUserEmail}>{userSelected?.email}</Text>
                            </View>

                            <Text style={styles.inputLabel}>Nombre</Text>
                            <TextInput style={styles.input} value={editNombre} onChangeText={setEditNombre} />

                            <Text style={styles.inputLabel}>Apellido</Text>
                            <TextInput style={styles.input} value={editApellido} onChangeText={setEditApellido} />

                            <View style={styles.actionSection}>
                                <TouchableOpacity
                                    style={[styles.btnPrimary, updating && { opacity: 0.7 }]}
                                    onPress={guardarCambios}
                                    disabled={updating}
                                >
                                    {updating ? <ActivityIndicator color="#FFF" /> : <Text style={styles.btnTextWhite}>Actualizar Información</Text>}
                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={[styles.btnOutline, { borderColor: verificarSiEstaActivo(userSelected) ? '#EF4444' : '#10B981' }]}
                                    onPress={toggleEstado}
                                    disabled={updating}
                                >
                                    <MaterialCommunityIcons
                                        name={verificarSiEstaActivo(userSelected) ? "account-off" : "account-check"}
                                        size={22}
                                        color={verificarSiEstaActivo(userSelected) ? '#EF4444' : '#10B981'}
                                    />
                                    <Text style={[styles.btnTextOutline, { color: verificarSiEstaActivo(userSelected) ? '#EF4444' : '#10B981' }]}>
                                        {verificarSiEstaActivo(userSelected) ? "Desactivar Usuario" : "Activar Usuario"}
                                    </Text>
                                </TouchableOpacity>

                                <TouchableOpacity style={styles.btnGhost} onPress={() => setModalVisible(false)}>
                                    <Text style={styles.btnTextGhost}>Cancelar</Text>
                                </TouchableOpacity>
                            </View>
                        </ScrollView>
                    </View>
                </KeyboardAvoidingView>
            </Modal>

            <CustomAlert
                visible={alertConfig.visible}
                title={alertConfig.title}
                message={alertConfig.message}
                type={alertConfig.type}
                onClose={cerrarAlerta}
                onConfirm={alertConfig.onConfirm}
            />
        </View>
    );
}

ListaUsuarios.propTypes = {
    onBack: PropTypes.func.isRequired
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F1F5F9' },
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 50, paddingBottom: 20, backgroundColor: '#FFF' },
    headerTitle: { fontSize: 20, fontWeight: '700', color: '#1A237E' },
    backBtn: { padding: 8 },
    searchContainer: { padding: 16, backgroundColor: '#FFF' },
    searchBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F8FAFC', borderRadius: 12, paddingHorizontal: 12, height: 45, borderWidth: 1, borderColor: '#E2E8F0' },
    searchInput: { flex: 1, marginLeft: 10, fontSize: 15 },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    card: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', borderRadius: 16, padding: 16, marginBottom: 12, elevation: 2 },
    cardInactivo: { backgroundColor: '#F8FAFC' },
    avatar: { width: 50, height: 50, borderRadius: 25, backgroundColor: '#E8EAF6', justifyContent: 'center', alignItems: 'center' },
    avatarInactivo: { backgroundColor: '#E2E8F0' },
    avatarText: { fontSize: 18, fontWeight: 'bold', color: '#1A237E' },
    textInactivo: { color: '#94A3B8' },
    cardInfo: { flex: 1, marginLeft: 12 },
    userName: { fontSize: 16, fontWeight: '700', color: '#1E293B' },
    userEmail: { fontSize: 13, color: '#64748B', marginBottom: 4 },
    badgeRow: { flexDirection: 'row', gap: 6 },
    badge: { backgroundColor: '#E0E7FF', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
    badgeText: { fontSize: 11, color: '#4338CA', fontWeight: '600' },
    badgeInactivo: { backgroundColor: '#FEE2E2', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
    badgeTextInactivo: { fontSize: 11, color: '#B91C1C', fontWeight: 'bold' },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
    modalContent: { backgroundColor: '#FFF', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, maxHeight: '85%' },
    modalIndicator: { width: 40, height: 4, backgroundColor: '#E2E8F0', borderRadius: 2, alignSelf: 'center', marginBottom: 20 },
    modalHeader: { alignItems: 'center', marginBottom: 20 },
    largeAvatar: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#E8EAF6', justifyContent: 'center', alignItems: 'center', marginBottom: 10 },
    largeAvatarText: { fontSize: 32, fontWeight: 'bold', color: '#1A237E' },
    modalUserEmail: { color: '#64748B', fontSize: 14 },
    inputLabel: { fontSize: 14, fontWeight: '600', color: '#475569', marginBottom: 8 },
    input: { backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 12, padding: 12, marginBottom: 20, color: '#1E293B' },
    actionSection: { gap: 12 },
    btnPrimary: { backgroundColor: '#1A237E', paddingVertical: 15, borderRadius: 12, alignItems: 'center' },
    btnTextWhite: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
    btnOutline: { flexDirection: 'row', gap: 8, borderWidth: 1, paddingVertical: 14, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
    btnTextOutline: { fontWeight: 'bold', fontSize: 16 },
    btnGhost: { paddingVertical: 10, alignItems: 'center' },
    btnTextGhost: { color: '#94A3B8', fontSize: 15 }
});