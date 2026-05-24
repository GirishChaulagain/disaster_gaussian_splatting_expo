import React, { useState, useEffect, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Dimensions,
    ActivityIndicator,
    Platform,
} from 'react-native';
import MapView, { Marker, Circle, PROVIDER_GOOGLE } from 'react-native-maps';
import Slider from '@react-native-community/slider';
import { ArrowLeft, GpsFixed, Search, Map as MapIcon, Info, Play } from 'lucide-react-native';
import { Theme } from '../theme/Theme';
import { GlassmorphicCard } from '../components/GlassmorphicCard';
import { StatusBadge, SeverityBadge } from '../components/StatusBadge';
import { apiService } from '../services/api.service';

const { width, height } = Dimensions.get('window');

const KATHMANDU = {
    latitude: 27.7172,
    longitude: 85.3240,
    latitudeDelta: 0.1,
    longitudeDelta: 0.1,
};

export const MapScreen = ({ navigation }: any) => {
    const mapRef = useRef<MapView>(null);
    const [searchCenter, setSearchCenter] = useState({
        latitude: 27.7172,
        longitude: 85.3240,
    });
    const [radiusKm, setRadiusKm] = useState(10);
    const [isSearching, setIsSearching] = useState(false);
    const [matchingSplats, setMatchingSplats] = useState([]);
    const [selectedSplat, setSelectedSplat] = useState<any>(null);

    const performSearch = async () => {
        setIsSearching(true);
        try {
            const results = await apiService.searchSplatsByRadius(
                searchCenter.latitude,
                searchCenter.longitude,
                radiusKm
            );
            setMatchingSplats(results);
        } catch (error) {
            console.error('Search failed:', error);
        } finally {
            setIsSearching(false);
        }
    };

    useEffect(() => {
        performSearch();
    }, []);

    const getSeverityColor = (severity: string) => {
        switch (severity.toLowerCase()) {
            case 'critical': return Theme.colors.accentCritical;
            case 'high': return Theme.colors.accentHigh;
            case 'medium': return Theme.colors.accentMedium;
            default: return Theme.colors.accentLow;
        }
    };

    return (
        <View style={styles.container}>
            <MapView
                ref={mapRef}
                style={styles.map}
                initialRegion={KATHMANDU}
                customMapStyle={darkMapStyle}
                onPress={(e) => setSearchCenter(e.nativeEvent.coordinate)}
            >
                {/* Search Center Marker */}
                <Marker coordinate={searchCenter}>
                    <View style={styles.searchCenterMarker}>
                        <View style={styles.searchCenterDot} />
                    </View>
                </Marker>

                {/* Search Radius Circle */}
                <Circle
                    center={searchCenter}
                    radius={radiusKm * 1000}
                    fillColor="rgba(99, 102, 241, 0.08)"
                    strokeColor="rgba(99, 102, 241, 0.35)"
                    strokeWidth={1.5}
                />

                {/* Splat Markers */}
                {matchingSplats.map((splat: any) => (
                    <Marker
                        key={splat.id}
                        coordinate={{ latitude: splat.latitude, longitude: splat.longitude }}
                        onPress={() => setSelectedSplat(splat)}
                    >
                        <View style={[styles.splatMarker, { borderColor: getSeverityColor(splat.severity) }]}>
                            <Text style={{ fontSize: 16 }}>⚠️</Text>
                        </View>
                    </Marker>
                ))}
            </MapView>

            {/* Top Header Controls */}
            <View style={styles.headerContainer}>
                <GlassmorphicCard style={styles.headerCard} blur={15} opacity={0.9}>
                    <View style={styles.headerRow}>
                        <TouchableOpacity
                            style={styles.backBtn}
                            onPress={() => navigation.goBack()}
                        >
                            <ArrowLeft size={18} color="#FFF" />
                        </TouchableOpacity>

                        <View style={styles.searchInfo}>
                            <Text style={styles.searchLabel}>SPATIAL RADAR QUERY</Text>
                            <Text style={styles.searchTitle}>Radius: {radiusKm.toFixed(1)} km</Text>
                            <Text style={styles.searchHint}>(Tap map to move origin)</Text>
                            <Slider
                                style={{ width: '100%', height: 30 }}
                                minimumValue={1}
                                maximumValue={100}
                                value={radiusKm}
                                onValueChange={setRadiusKm}
                                minimumTrackTintColor={Theme.colors.primary}
                                maximumTrackTintColor="rgba(255, 255, 255, 0.1)"
                                thumbTintColor={Theme.colors.primary}
                            />
                        </View>

                        <TouchableOpacity
                            style={[styles.searchBtn, isSearching && styles.searchBtnDisabled]}
                            onPress={performSearch}
                            disabled={isSearching}
                        >
                            {isSearching ? (
                                <ActivityIndicator size="small" color="#FFF" />
                            ) : (
                                <Search size={22} color="#FFF" />
                            )}
                        </TouchableOpacity>
                    </View>
                </GlassmorphicCard>
            </View>

            {/* Splat Details Bottom Card */}
            {selectedSplat && (
                <View style={styles.detailsContainer}>
                    <GlassmorphicCard style={styles.detailsCard} blur={25}>
                        <View style={styles.detailsHeader}>
                            <View style={{ flex: 1 }}>
                                <Text style={styles.detailsTitle}>{selectedSplat.title}</Text>
                                <View style={styles.badgeRow}>
                                    <SeverityBadge severity={selectedSplat.severity} />
                                    <View style={{ width: 8 }} />
                                    <StatusBadge status={selectedSplat.status} />
                                </View>
                            </View>
                            <TouchableOpacity onPress={() => setSelectedSplat(null)}>
                                <Text style={{ color: 'rgba(255, 255, 255, 0.4)' }}>CLOSE</Text>
                            </TouchableOpacity>
                        </View>

                        {selectedSplat.description && (
                            <View style={styles.descSection}>
                                <Text style={styles.sectionLabel}>DAMAGE REPORT / METADATA</Text>
                                <Text style={styles.descText}>{selectedSplat.description}</Text>
                            </View>
                        )}

                        <View style={styles.metaGrid}>
                            <View style={styles.metaItem}>
                                <Text style={styles.metaLabel}>COORDINATES</Text>
                                <Text style={styles.metaValue}>{selectedSplat.latitude.toFixed(5)}, {selectedSplat.longitude.toFixed(5)}</Text>
                            </View>
                            <View style={styles.metaItem}>
                                <Text style={styles.metaLabel}>ALTITUDE</Text>
                                <Text style={styles.metaValue}>{selectedSplat.altitude.toFixed(1)} m</Text>
                            </View>
                        </View>

                        <TouchableOpacity
                            style={styles.launchBtn}
                            onPress={() => navigation.navigate('Viewer', { splatId: selectedSplat.id })}
                        >
                            <Play size={20} color="#FFF" fill="#FFF" />
                            <Text style={styles.launchBtnText}>LAUNCH 3D GAUSSIAN SPLAT VIEWER</Text>
                        </TouchableOpacity>
                    </GlassmorphicCard>
                </View>
            )}
        </View>
    );
};

const darkMapStyle = [
    { "elementType": "geometry", "stylers": [{ "color": "#242f3e" }] },
    { "elementType": "labels.text.fill", "stylers": [{ "color": "#746855" }] },
    { "elementType": "labels.text.stroke", "stylers": [{ "color": "#242f3e" }] },
    { "featureType": "administrative.locality", "elementType": "labels.text.fill", "stylers": [{ "color": "#d59563" }] },
    { "featureType": "poi", "elementType": "labels.text.fill", "stylers": [{ "color": "#d59563" }] },
    { "featureType": "road", "elementType": "geometry", "stylers": [{ "color": "#38414e" }] },
    { "featureType": "road", "elementType": "geometry.stroke", "stylers": [{ "color": "#212a37" }] },
    { "featureType": "road", "elementType": "labels.text.fill", "stylers": [{ "color": "#9ca5b3" }] },
    { "featureType": "water", "elementType": "geometry", "stylers": [{ "color": "#17263c" }] }
];

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0A0C16',
    },
    map: {
        width: width,
        height: height,
    },
    searchCenterMarker: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(99, 102, 241, 0.2)',
        borderWidth: 2,
        borderColor: '#6366F1',
        justifyContent: 'center',
        alignItems: 'center',
    },
    searchCenterDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#6366F1',
    },
    splatMarker: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: '#0E101F',
        borderWidth: 2,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 5,
    },
    headerContainer: {
        position: 'absolute',
        top: 50,
        left: 15,
        right: 15,
    },
    headerCard: {
        padding: 16,
    },
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    backBtn: {
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        padding: 10,
        borderRadius: 10,
    },
    searchInfo: {
        flex: 1,
        paddingHorizontal: 12,
    },
    searchLabel: {
        color: '#A5B4FC',
        fontSize: 9,
        fontWeight: 'bold',
        letterSpacing: 0.5,
    },
    searchTitle: {
        color: '#FFF',
        fontSize: 13,
        fontWeight: 'bold',
    },
    searchHint: {
        color: 'rgba(255, 255, 255, 0.4)',
        fontSize: 10,
    },
    searchBtn: {
        backgroundColor: Theme.colors.primary,
        padding: 12,
        borderRadius: 12,
    },
    searchBtnDisabled: {
        opacity: 0.5,
    },
    detailsContainer: {
        position: 'absolute',
        bottom: 20,
        left: 15,
        right: 15,
    },
    detailsCard: {
        padding: 20,
    },
    detailsHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 16,
    },
    detailsTitle: {
        color: '#FFF',
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 6,
    },
    badgeRow: {
        flexDirection: 'row',
    },
    descSection: {
        marginBottom: 16,
    },
    sectionLabel: {
        color: 'rgba(255, 255, 255, 0.4)',
        fontSize: 10,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    descText: {
        color: 'rgba(255, 255, 255, 0.8)',
        fontSize: 14,
        lineHeight: 20,
    },
    metaGrid: {
        flexDirection: 'row',
        marginBottom: 24,
    },
    metaItem: {
        flex: 1,
    },
    metaLabel: {
        color: 'rgba(255, 255, 255, 0.3)',
        fontSize: 9,
        fontWeight: 'bold',
    },
    metaValue: {
        color: '#FFF',
        fontSize: 13,
        fontWeight: 'bold',
        fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    },
    launchBtn: {
        backgroundColor: Theme.colors.primary,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 16,
        borderRadius: 14,
        shadowColor: Theme.colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 10,
    },
    launchBtnText: {
        color: '#FFF',
        fontWeight: 'bold',
        marginLeft: 10,
        letterSpacing: 0.5,
    },
});
