import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    RefreshIndicator,
    ActivityIndicator,
    Dimensions,
    SafeAreaView,
    Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
    Settings,
    Satellite,
    Layers,
    Clock,
    AlertTriangle,
    Map as MapIcon,
    Video,
    CloudSync,
    FolderOpen,
    ChevronRight,
    Wifi,
    Dns
} from 'lucide-react-native';
import { Theme } from '../theme/Theme';
import { GlassmorphicCard } from '../components/GlassmorphicCard';
import { apiService } from '../services/api.service';

const { width } = Dimensions.get('window');

export const DashboardScreen = ({ navigation }: any) => {
    const [isLoading, setIsLoading] = useState(false);
    const [stats, setStats] = useState({
        total: 0,
        completed: 0,
        failed: 0,
        processing: 0,
    });

    const fetchStats = async () => {
        setIsLoading(true);
        try {
            // Kathmandu center (large radius)
            const allSplats = await apiService.searchSplatsByRadius(27.7172, 85.3240, 20000);

            let completed = 0;
            let failed = 0;
            let processing = 0;

            allSplats.forEach((splat: any) => {
                if (splat.status === 'completed') completed++;
                else if (splat.status === 'failed') failed++;
                else processing++;
            });

            setStats({
                total: allSplats.length,
                completed,
                failed,
                processing,
            });
        } catch (error) {
            console.error('Failed to load stats:', error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchStats();
    }, []);

    const renderMetricCard = (label: string, value: string, color: string, Icon: any) => (
        <GlassmorphicCard style={styles.metricCard} borderColor={color + '33'}>
            <View style={styles.metricHeader}>
                <Icon size={20} color="rgba(255, 255, 255, 0.3)" />
                {isLoading ? (
                    <ActivityIndicator size="small" color="rgba(255, 255, 255, 0.2)" />
                ) : (
                    <View style={[styles.statusDot, { backgroundColor: color }]} />
                )}
            </View>
            <View>
                <Text style={styles.metricValue}>{value}</Text>
                <Text style={styles.metricLabel}>{label.toUpperCase()}</Text>
            </View>
        </GlassmorphicCard>
    );

    const renderNavCard = (title: string, subtitle: string, color: string, Icon: any, route: string) => (
        <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => navigation.navigate(route)}
            style={styles.navCardContainer}
        >
            <GlassmorphicCard style={styles.navCard} borderColor={color + '40'}>
                <View style={[styles.navIconContainer, { backgroundColor: color + '1F', borderColor: color + '4D' }]}>
                    <Icon size={24} color={color} />
                </View>
                <View style={styles.navTextContainer}>
                    <Text style={styles.navTitle}>{title}</Text>
                    <Text style={styles.navSubtitle}>{subtitle}</Text>
                </View>
                <ChevronRight size={16} color="rgba(255, 255, 255, 0.3)" />
            </GlassmorphicCard>
        </TouchableOpacity>
    );

    return (
        <LinearGradient colors={Theme.colors.background as any} style={styles.container}>
            <SafeAreaView style={styles.safeArea}>
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                >
                    {/* Header */}
                    <View style={styles.header}>
                        <View>
                            <View style={styles.onlineStatus}>
                                <View style={styles.onlineDot} />
                                <Text style={styles.onlineText}>ONLINE AI ENGINE</Text>
                            </View>
                            <Text style={styles.headerTitle}>Splatting Hub</Text>
                        </View>
                        <TouchableOpacity
                            style={styles.settingsBtn}
                            onPress={() => Alert.alert('Settings', 'API Base URL: ' + apiService.getBaseUrl())}
                        >
                            <Settings size={20} color="rgba(255, 255, 255, 0.7)" />
                        </TouchableOpacity>
                    </View>

                    {/* Host Info */}
                    <View style={styles.hostChip}>
                        <Dns size={12} color={Theme.colors.primary} />
                        <Text style={styles.hostText}>HOST: {apiService.getBaseUrl()}</Text>
                    </View>

                    <Text style={styles.sectionTitle}>Spatial Network Metrics</Text>

                    {/* Stats Grid */}
                    <View style={styles.statsGrid}>
                        {renderMetricCard('Total Captures', stats.total.toString(), Theme.colors.primary, Satellite)}
                        {renderMetricCard('Active Splats', stats.completed.toString(), Theme.colors.success, Layers)}
                        {renderMetricCard('Training Queue', stats.processing.toString(), Theme.colors.warning, Clock)}
                        {renderMetricCard('Failed Jobs', stats.failed.toString(), Theme.colors.error, AlertTriangle)}
                    </View>

                    <Text style={styles.sectionTitle}>Task Navigation Launchpad</Text>

                    {/* Nav Cards */}
                    {renderNavCard('Geospatial Radar Map', 'Locate completed 3D splats in a Radius', Theme.colors.primary, MapIcon, 'Map')}
                    {renderNavCard('Upload & Trigger Reconstruction', 'Direct splat files or drone video clips', Theme.colors.success, Video, 'Upload')}
                    {renderNavCard('Active Reconstruction Queue', 'Monitor background Celery model outputs', Theme.colors.warning, CloudSync, 'Jobs')}
                    {renderNavCard('Splat Capture Library', 'Manage spatial tags and downloaded .ply', Theme.colors.secondary, FolderOpen, 'Library')}

                </ScrollView>
            </SafeAreaView>

            {/* FAB */}
            <TouchableOpacity
                style={styles.fab}
                activeOpacity={0.8}
                onPress={() => navigation.navigate('Upload')}
            >
                <Video size={24} color="#FFF" />
            </TouchableOpacity>
        </LinearGradient>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    safeArea: {
        flex: 1,
    },
    scrollContent: {
        padding: 20,
        paddingBottom: 100,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 20,
    },
    onlineStatus: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 4,
    },
    onlineDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#10B981',
        marginRight: 6,
        shadowColor: '#10B981',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 1,
        shadowRadius: 10,
    },
    onlineText: {
        color: '#10B981',
        fontSize: 10,
        fontWeight: 'bold',
        letterSpacing: 1,
    },
    headerTitle: {
        color: '#FFF',
        fontSize: 28,
        fontWeight: 'bold',
    },
    settingsBtn: {
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        padding: 12,
        borderRadius: 12,
    },
    hostChip: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
        alignSelf: 'flex-start',
        marginBottom: 30,
    },
    hostText: {
        color: 'rgba(255, 255, 255, 0.6)',
        fontSize: 11,
        fontWeight: 'bold',
        fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
        marginLeft: 6,
    },
    sectionTitle: {
        color: 'rgba(255, 255, 255, 0.7)',
        fontSize: 14,
        fontWeight: 'bold',
        marginBottom: 12,
    },
    statsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        marginBottom: 30,
    },
    metricCard: {
        width: (width - 54) / 2,
        height: 100,
        marginBottom: 14,
        justifyContent: 'space-between',
    },
    metricHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    statusDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
    },
    metricValue: {
        color: '#FFF',
        fontSize: 24,
        fontWeight: 'bold',
    },
    metricLabel: {
        color: 'rgba(255, 255, 255, 0.4)',
        fontSize: 9,
        fontWeight: 'bold',
    },
    navCardContainer: {
        marginBottom: 14,
    },
    navCard: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 18,
        paddingHorizontal: 20,
    },
    navIconContainer: {
        padding: 12,
        borderRadius: 12,
        borderWidth: 1.2,
        marginRight: 16,
    },
    navTextContainer: {
        flex: 1,
    },
    navTitle: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: 'bold',
    },
    navSubtitle: {
        color: 'rgba(255, 255, 255, 0.5)',
        fontSize: 12,
        marginTop: 2,
    },
    fab: {
        position: 'absolute',
        bottom: 30,
        right: 20,
        width: 60,
        height: 60,
        borderRadius: 16,
        backgroundColor: '#EF4444',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#EF4444',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 10,
        elevation: 8,
    },
});
