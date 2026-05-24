import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    TextInput,
    ActivityIndicator,
    Alert,
    Platform,
    SafeAreaView,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import {
    ArrowLeft,
    Video as VideoIcon,
    Box,
    MapPin,
    Upload as UploadIcon,
    CheckCircle,
    FileText,
    AlertCircle
} from 'lucide-react-native';
import { Theme } from '../theme/Theme';
import { GlassmorphicCard } from '../components/GlassmorphicCard';
import { apiService } from '../services/api.service';

export const UploadScreen = ({ navigation }: any) => {
    const [activeTab, setActiveTab] = useState(0); // 0 = Video, 1 = Direct
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [latitude, setLatitude] = useState('');
    const [longitude, setLongitude] = useState('');
    const [altitude, setAltitude] = useState('0.0');
    const [disasterType, setDisasterType] = useState('landslide');
    const [severity, setSeverity] = useState('medium');
    const [selectedFile, setSelectedFile] = useState<any>(null);

    const [isLocating, setIsLocating] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);

    const disasterTypes = ['landslide', 'flood', 'wildfire', 'earthquake', 'other'];
    const severities = ['low', 'medium', 'high', 'critical'];

    const fetchGPS = async () => {
        setIsLocating(true);
        try {
            const { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                Alert.alert('Permission Denied', 'Location permission is required.');
                return;
            }

            const location = await Location.getCurrentPositionAsync({
                accuracy: Location.Accuracy.High,
            });

            setLatitude(location.coords.latitude.toFixed(6));
            setLongitude(location.coords.longitude.toFixed(6));
            setAltitude(location.coords.altitude?.toFixed(1) || '0.0');
        } catch (error) {
            console.error('Failed to get location:', error);
            Alert.alert('Error', 'Could not fetch GPS coordinates.');
        } finally {
            setIsLocating(false);
        }
    };

    const pickMedia = async () => {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert('Permission Denied', 'Media library permission is required.');
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: activeTab === 0 ? ImagePicker.MediaTypeOptions.Videos : ImagePicker.MediaTypeOptions.All,
            quality: 1,
        });

        if (!result.canceled) {
            setSelectedFile(result.assets[0]);
        }
    };

    const handleUpload = async () => {
        if (!title || !latitude || !longitude || !selectedFile) {
            Alert.alert('Error', 'Please fill in all required fields and select a file.');
            return;
        }

        setIsUploading(true);
        try {
            if (activeTab === 0) {
                // Video upload
                const job = await apiService.uploadDisasterVideo({
                    title,
                    description,
                    disaster_type: disasterType,
                    severity,
                    latitude: parseFloat(latitude),
                    longitude: parseFloat(longitude),
                    altitude: parseFloat(altitude),
                    videoUri: selectedFile.uri,
                });
                Alert.alert('Success', 'Video uploaded. Job ID: ' + job.id);
                navigation.navigate('Jobs');
            } else {
                // Direct Splat
                const splat = await apiService.createSplatMetadata({
                    title,
                    description,
                    disaster_type: disasterType,
                    severity,
                    latitude: parseFloat(latitude),
                    longitude: parseFloat(longitude),
                    altitude: parseFloat(altitude),
                });
                await apiService.uploadDirectSplatFile(splat.id, selectedFile.uri);
                Alert.alert('Success', '3D model registered.');
                navigation.navigate('Library');
            }
        } catch (error) {
            console.error('Upload failed:', error);
            Alert.alert('Upload Failed', 'There was an error transmitting data.');
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <LinearGradient colors={Theme.colors.background as any} style={styles.container}>
            <SafeAreaView style={styles.safeArea}>
                <ScrollView contentContainerStyle={styles.scrollContent}>
                    {/* Header */}
                    <View style={styles.header}>
                        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                            <ArrowLeft size={18} color="#FFF" />
                        </TouchableOpacity>
                        <View style={{ marginLeft: 16 }}>
                            <Text style={styles.headerTitle}>Capture & Upload</Text>
                            <Text style={styles.headerSubtitle}>Record video or upload 3D model</Text>
                        </View>
                    </View>

                    {/* Tabs */}
                    <View style={styles.tabs}>
                        <TouchableOpacity
                            style={[styles.tab, activeTab === 0 && styles.activeTabVideo]}
                            onPress={() => { setActiveTab(0); setSelectedFile(null); }}
                        >
                            <VideoIcon size={18} color={activeTab === 0 ? '#10B981' : 'rgba(255, 255, 255, 0.4)'} />
                            <Text style={[styles.tabText, activeTab === 0 && styles.activeTabText]}>Video Capture</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.tab, activeTab === 1 && styles.activeTabSplat]}
                            onPress={() => { setActiveTab(1); setSelectedFile(null); }}
                        >
                            <Box size={18} color={activeTab === 1 ? '#6366F1' : 'rgba(255, 255, 255, 0.4)'} />
                            <Text style={[styles.tabText, activeTab === 1 && styles.activeTabText]}>Direct PLY/SPLAT</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Media Picker Section */}
                    <GlassmorphicCard style={styles.mediaCard} borderColor={activeTab === 0 ? '#10B98133' : '#6366F133'}>
                        <Text style={styles.sectionLabel}>MEDIA SOURCE</Text>
                        <TouchableOpacity style={styles.pickerBtn} onPress={pickMedia}>
                            {selectedFile ? (
                                <View style={styles.selectedFile}>
                                    <CheckCircle size={24} color={Theme.colors.success} />
                                    <Text style={styles.fileName} numberOfLines={1}>
                                        {selectedFile.uri.split('/').pop()}
                                    </Text>
                                </View>
                            ) : (
                                <View style={styles.pickerPlaceholder}>
                                    <UploadIcon size={32} color="rgba(255, 255, 255, 0.2)" />
                                    <Text style={styles.pickerText}>Select {activeTab === 0 ? 'Video' : '3D Model'} File</Text>
                                </View>
                            )}
                        </TouchableOpacity>
                    </GlassmorphicCard>

                    {/* Form Section */}
                    <GlassmorphicCard style={styles.formCard}>
                        <Text style={styles.sectionLabel}>SPATIAL INCIDENT TAGS</Text>

                        <Text style={styles.fieldLabel}>Incident Title / Location Name</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="e.g. Kathmandu Mudslide Area A"
                            placeholderTextColor="rgba(255, 255, 255, 0.2)"
                            value={title}
                            onChangeText={setTitle}
                        />

                        <Text style={styles.fieldLabel}>Damage Description</Text>
                        <TextInput
                            style={[styles.input, styles.textArea]}
                            placeholder="Describe the spatial scope..."
                            placeholderTextColor="rgba(255, 255, 255, 0.2)"
                            multiline
                            numberOfLines={3}
                            value={description}
                            onChangeText={setDescription}
                        />

                        <View style={styles.row}>
                            <View style={{ flex: 1 }}>
                                <Text style={styles.fieldLabel}>Disaster Type</Text>
                                <View style={styles.dropdownFallback}>
                                    <Text style={styles.dropdownText}>{disasterType.toUpperCase()}</Text>
                                </View>
                            </View>
                            <View style={{ width: 15 }} />
                            <View style={{ flex: 1 }}>
                                <Text style={styles.fieldLabel}>Severity Level</Text>
                                <View style={styles.dropdownFallback}>
                                    <Text style={styles.dropdownText}>{severity.toUpperCase()}</Text>
                                </View>
                            </View>
                        </View>

                        <View style={styles.geoHeader}>
                            <Text style={styles.sectionLabel}>WGS84 COORDINATES</Text>
                            <TouchableOpacity style={styles.gpsBtn} onPress={fetchGPS}>
                                {isLocating ? (
                                    <ActivityIndicator size="small" color="#A5B4FC" />
                                ) : (
                                    <>
                                        <MapPin size={12} color="#A5B4FC" />
                                        <Text style={styles.gpsBtnText}>GET GPS</Text>
                                    </>
                                )}
                            </TouchableOpacity>
                        </View>

                        <View style={styles.row}>
                            <View style={{ flex: 1 }}>
                                <Text style={styles.fieldLabel}>Latitude</Text>
                                <TextInput
                                    style={styles.input}
                                    keyboardType="numeric"
                                    value={latitude}
                                    onChangeText={setLatitude}
                                />
                            </View>
                            <View style={{ width: 10 }} />
                            <View style={{ flex: 1 }}>
                                <Text style={styles.fieldLabel}>Longitude</Text>
                                <TextInput
                                    style={styles.input}
                                    keyboardType="numeric"
                                    value={longitude}
                                    onChangeText={setLongitude}
                                />
                            </View>
                            <View style={{ width: 10 }} />
                            <View style={{ flex: 1 }}>
                                <Text style={styles.fieldLabel}>Alt (m)</Text>
                                <TextInput
                                    style={styles.input}
                                    keyboardType="numeric"
                                    value={altitude}
                                    onChangeText={setAltitude}
                                />
                            </View>
                        </View>

                    </GlassmorphicCard>

                    {/* Submit Button */}
                    <TouchableOpacity
                        style={[styles.submitBtn, { backgroundColor: activeTab === 0 ? Theme.colors.success : Theme.colors.primary }]}
                        onPress={handleUpload}
                        disabled={isUploading}
                    >
                        {isUploading ? (
                            <ActivityIndicator color="#FFF" />
                        ) : (
                            <>
                                <UploadIcon size={20} color="#FFF" />
                                <Text style={styles.submitBtnText}>
                                    {activeTab === 0 ? 'TRIGGER AI RECONSTRUCTION' : 'INGEST & SAVE 3D SPLAT'}
                                </Text>
                            </>
                        )}
                    </TouchableOpacity>

                </ScrollView>
            </SafeAreaView>

            {/* Uploading Overlay */}
            {isUploading && (
                <View style={styles.uploadingOverlay}>
                    <GlassmorphicCard style={styles.uploadingCard}>
                        <ActivityIndicator size="large" color="#FFF" />
                        <Text style={styles.uploadingTitle}>TRANSMITTING MULTIPART CHUNKS</Text>
                        <Text style={styles.uploadingSubtitle}>Pushing binary arrays to FastAPI backend. Keep the app open.</Text>
                    </GlassmorphicCard>
                </View>
            )}
        </LinearGradient>
    );
};

// ... Styles implementation
const styles = StyleSheet.create({
    container: { flex: 1 },
    safeArea: { flex: 1 },
    scrollContent: { padding: 20, paddingBottom: 50 },
    header: { flexDirection: 'row', alignItems: 'center', marginBottom: 24 },
    backBtn: { backgroundColor: 'rgba(255, 255, 255, 0.05)', padding: 12, borderRadius: 12 },
    headerTitle: { color: '#FFF', fontSize: 24, fontWeight: 'bold' },
    headerSubtitle: { color: 'rgba(255, 255, 255, 0.5)', fontSize: 12 },
    tabs: {
        flexDirection: 'row',
        backgroundColor: 'rgba(0, 0, 0, 0.3)',
        borderRadius: 14,
        padding: 4,
        marginBottom: 24,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
    },
    tab: {
        flex: 1,
        flexDirection: 'row',
        height: 44,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 10,
    },
    activeTabVideo: { backgroundColor: 'rgba(16, 185, 129, 0.15)', borderWidth: 1, borderColor: 'rgba(16, 185, 129, 0.3)' },
    activeTabSplat: { backgroundColor: 'rgba(99, 102, 241, 0.15)', borderWidth: 1, borderColor: 'rgba(99, 102, 241, 0.3)' },
    tabText: { color: 'rgba(255, 255, 255, 0.6)', fontWeight: 'bold', fontSize: 12, marginLeft: 8 },
    activeTabText: { color: '#FFF' },
    mediaCard: { padding: 20, marginBottom: 24 },
    sectionLabel: { color: 'rgba(255, 255, 255, 0.4)', fontSize: 10, fontWeight: 'bold', letterSpacing: 1, marginBottom: 16 },
    pickerBtn: { height: 120, borderStyle: 'dashed', borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.2)', borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
    pickerPlaceholder: { alignItems: 'center' },
    pickerText: { color: 'rgba(255, 255, 255, 0.3)', fontSize: 13, marginTop: 10 },
    selectedFile: { alignItems: 'center', paddingHorizontal: 20 },
    fileName: { color: '#FFF', fontSize: 14, marginTop: 8 },
    formCard: { padding: 20, marginBottom: 24 },
    fieldLabel: { color: 'rgba(255, 255, 255, 0.6)', fontSize: 12, marginBottom: 8, marginTop: 16 },
    input: { backgroundColor: 'rgba(0, 0, 0, 0.3)', borderRadius: 10, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.1)', color: '#FFF', paddingHorizontal: 12, height: 44 },
    textArea: { height: 80, paddingVertical: 12, textAlignVertical: 'top' },
    row: { flexDirection: 'row' },
    dropdownFallback: { height: 44, backgroundColor: 'rgba(0, 0, 0, 0.3)', borderRadius: 10, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.1)', justifyContent: 'center', paddingHorizontal: 12 },
    dropdownText: { color: '#FFF', fontSize: 12, fontWeight: 'bold' },
    geoHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 24, marginBottom: 8 },
    gpsBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255, 255, 255, 0.05)', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 20 },
    gpsBtnText: { color: '#A5B4FC', fontSize: 10, fontWeight: 'bold', marginLeft: 4 },
    submitBtn: { flexDirection: 'row', height: 56, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
    submitBtnText: { color: '#FFF', fontWeight: 'bold', marginLeft: 10, letterSpacing: 0.5 },
    uploadingOverlay: { position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, backgroundColor: 'rgba(0, 0, 0, 0.8)', justifyContent: 'center', alignItems: 'center', padding: 20 },
    uploadingCard: { padding: 30, alignItems: 'center' },
    uploadingTitle: { color: '#FFF', fontSize: 14, fontWeight: 'bold', marginTop: 20, letterSpacing: 1 },
    uploadingSubtitle: { color: 'rgba(255, 255, 255, 0.5)', fontSize: 11, textAlign: 'center', marginTop: 8 },
});

import { LinearGradient } from 'expo-linear-gradient';
