import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    ActivityIndicator,
    RefreshControl,
    SafeAreaView,
    TextInput,
    Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
    ArrowLeft,
    Search,
    Trash2,
    Eye,
    MapPin,
    Calendar,
    AlertTriangle
} from 'lucide-react-native';
import { Theme } from '../theme/Theme';
import { GlassmorphicCard } from '../components/GlassmorphicCard';
import { StatusBadge, SeverityBadge } from '../components/StatusBadge';
import { apiService } from '../services/api.service';

export const LibraryScreen = ({ navigation }: any) => {
    const [splats, setSplats] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    const fetchSplats = async () => {
        try {
            // Kathmandu center (large radius)
            const results = await apiService.searchSplatsByRadius(27.7172, 85.3240, 20000);
            setSplats(results);
        } catch (error) {
            console.error('Failed to fetch splats:', error);
        } finally {
            setIsLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchSplats();
    }, []);

    const onRefresh = () => {
        setRefreshing(true);
        fetchSplats();
    };

    const handleDelete = async (id: string) => {
        try {
            await apiService.deleteSplatCapture(id);
            setSplats(splats.filter((s: any) => s.id !== id));
        } catch (e) {
            alert('Failed to delete splat');
        }
    };

    const filteredSplats = splats.filter((s: any) =>
        s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.disaster_type.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const renderSplatItem = ({ item }: { item: any }) => (
        <GlassmorphicCard style={styles.card}>
            <View style={styles.cardRow}>
                {/* Thumbnail Placeholder */}
                <View style={styles.thumbnail}>
                    {item.thumbnail_url ? (
                        <Image source={{ uri: item.thumbnail_url }} style={styles.image} />
                    ) : (
                        <AlertTriangle size={24} color="rgba(255, 255, 255, 0.2)" />
                    )}
                </View>

                <View style={styles.cardContent}>
                    <Text style={styles.title} numberOfLines={1}>{item.title}</Text>
                    <View style={styles.badgeRow}>
                        <SeverityBadge severity={item.severity} />
                        <View style={{ width: 8 }} />
                        <StatusBadge status={item.status} />
                    </View>

                    <View style={styles.metaRow}>
                        <MapPin size={10} color="rgba(255, 255, 255, 0.4)" />
                        <Text style={styles.metaText}>{item.latitude.toFixed(3)}, {item.longitude.toFixed(3)}</Text>
                        <View style={{ width: 12 }} />
                        <Calendar size={10} color="rgba(255, 255, 255, 0.4)" />
                        <Text style={styles.metaText}>{new Date(item.created_at).toLocaleDateString()}</Text>
                    </View>
                </View>
            </View>

            <View style={styles.actionRow}>
                <TouchableOpacity
                    style={styles.viewBtn}
                    onPress={() => navigation.navigate('Viewer', { splatId: item.id })}
                >
                    <Eye size={16} color="#FFF" />
                    <Text style={styles.viewBtnText}>VIEW 3D</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={styles.deleteBtn}
                    onPress={() => handleDelete(item.id)}
                >
                    <Trash2 size={16} color={Theme.colors.error} />
                </TouchableOpacity>
            </View>
        </GlassmorphicCard>
    );

    return (
        <LinearGradient colors={Theme.colors.background as any} style={styles.container}>
            <SafeAreaView style={styles.safeArea}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                        <ArrowLeft size={18} color="#FFF" />
                    </TouchableOpacity>
                    <View style={{ marginLeft: 16 }}>
                        <Text style={styles.headerTitle}>Asset Library</Text>
                        <Text style={styles.headerSubtitle}>Manage spatial tags and models</Text>
                    </View>
                </View>

                <View style={styles.searchBar}>
                    <Search size={18} color="rgba(255, 255, 255, 0.3)" style={{ marginLeft: 12 }} />
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Search by title or type..."
                        placeholderTextColor="rgba(255, 255, 255, 0.3)"
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                    />
                </View>

                {isLoading && !refreshing ? (
                    <ActivityIndicator size="large" color={Theme.colors.primary} style={{ marginTop: 50 }} />
                ) : (
                    <FlatList
                        data={filteredSplats}
                        renderItem={renderSplatItem}
                        keyExtractor={(item) => item.id}
                        contentContainerStyle={styles.listContent}
                        refreshControl={
                            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#FFF" />
                        }
                        ListEmptyComponent={
                            <View style={styles.emptyState}>
                                <Text style={styles.emptyText}>No matching splats found</Text>
                            </View>
                        }
                    />
                )}
            </SafeAreaView>
        </LinearGradient>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1 },
    safeArea: { flex: 1 },
    header: { flexDirection: 'row', alignItems: 'center', padding: 20 },
    backBtn: { backgroundColor: 'rgba(255, 255, 255, 0.05)', padding: 12, borderRadius: 12 },
    headerTitle: { color: '#FFF', fontSize: 24, fontWeight: 'bold' },
    headerSubtitle: { color: 'rgba(255, 255, 255, 0.5)', fontSize: 12 },
    searchBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(0, 0, 0, 0.3)', margin: 20, marginTop: 0, borderRadius: 12, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.1)' },
    searchInput: { flex: 1, height: 48, color: '#FFF', paddingHorizontal: 12, fontSize: 14 },
    listContent: { padding: 20, paddingTop: 0 },
    card: { padding: 16, marginBottom: 16 },
    cardRow: { flexDirection: 'row' },
    thumbnail: { width: 80, height: 80, backgroundColor: 'rgba(255, 255, 255, 0.05)', borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginRight: 16, overflow: 'hidden' },
    image: { width: '100%', height: '100%' },
    cardContent: { flex: 1, justifyContent: 'space-between' },
    title: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
    badgeRow: { flexDirection: 'row', marginTop: 4 },
    metaRow: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
    metaText: { color: 'rgba(255, 255, 255, 0.4)', fontSize: 10, marginLeft: 4 },
    actionRow: { flexDirection: 'row', marginTop: 16, borderTopWidth: 1, borderTopColor: 'rgba(255, 255, 255, 0.05)', paddingTop: 12 },
    viewBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255, 255, 255, 0.05)', height: 36, borderRadius: 8 },
    viewBtnText: { color: '#FFF', fontSize: 11, fontWeight: 'bold', marginLeft: 8, letterSpacing: 1 },
    deleteBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center', marginLeft: 12 },
    emptyState: { alignItems: 'center', marginTop: 50 },
    emptyText: { color: 'rgba(255, 255, 255, 0.3)', fontSize: 14 },
});
