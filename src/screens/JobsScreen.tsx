import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    ActivityIndicator,
    RefreshControl,
    SafeAreaView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ArrowLeft, Clock, CheckCircle, AlertCircle, FileText, ChevronRight } from 'lucide-react-native';
import { Theme } from '../theme/Theme';
import { GlassmorphicCard } from '../components/GlassmorphicCard';
import { apiService } from '../services/api.service';
import { StatusBadge } from '../components/StatusBadge';

export const JobsScreen = ({ navigation }: any) => {
    const [jobs, setJobs] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchJobs = async () => {
        try {
            // Kathmandu center (large radius) to get all related captures and their jobs
            const allSplats = await apiService.searchSplatsByRadius(27.7172, 85.3240, 20000);

            const jobsList: any = [];
            for (const splat of allSplats) {
                if (splat.status !== 'completed') {
                    try {
                        const job = await apiService.getJobByCapture(splat.id);
                        jobsList.push({ ...job, splatTitle: splat.title });
                    } catch (e) {
                        // Some captures might not have jobs if they were Stage 1 uploads
                    }
                }
            }

            setJobs(jobsList);
        } catch (error) {
            console.error('Failed to fetch jobs:', error);
        } finally {
            setIsLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchJobs();
        const interval = setInterval(fetchJobs, 5000); // Poll every 5s
        return () => clearInterval(interval);
    }, []);

    const onRefresh = () => {
        setRefreshing(true);
        fetchJobs();
    };

    return (
        <LinearGradient colors={Theme.colors.background as any} style={styles.container}>
            <SafeAreaView style={styles.safeArea}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                        <ArrowLeft size={18} color="#FFF" />
                    </TouchableOpacity>
                    <View style={{ marginLeft: 16 }}>
                        <Text style={styles.headerTitle}>Background Pipeline</Text>
                        <Text style={styles.headerSubtitle}>Monitor active reconstruction tasks</Text>
                    </View>
                </View>

                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#FFF" />
                    }
                >
                    {isLoading && jobs.length === 0 ? (
                        <ActivityIndicator size="large" color={Theme.colors.primary} style={{ marginTop: 50 }} />
                    ) : jobs.length === 0 ? (
                        <View style={styles.emptyState}>
                            <CheckCircle size={48} color="rgba(255, 255, 255, 0.1)" />
                            <Text style={styles.emptyText}>No active reconstruction jobs found</Text>
                        </View>
                    ) : (
                        jobs.map((job: any) => (
                            <GlassmorphicCard key={job.id} style={styles.jobCard}>
                                <View style={styles.jobHeader}>
                                    <View style={{ flex: 1 }}>
                                        <Text style={styles.jobTitle}>{job.splatTitle}</Text>
                                        <Text style={styles.jobId}>JOB ID: {job.id}</Text>
                                    </View>
                                    <StatusBadge status={job.progress === 100 ? 'completed' : (job.error_log ? 'failed' : 'processing')} />
                                </View>

                                <View style={styles.progressSection}>
                                    <View style={styles.progressHeader}>
                                        <Text style={styles.progressText}>{job.status_message}</Text>
                                        <Text style={styles.percentText}>{job.progress}%</Text>
                                    </View>
                                    <View style={styles.progressBarBg}>
                                        <View style={[styles.progressBarFill, { width: `${job.progress}%`, backgroundColor: job.progress === 100 ? Theme.colors.success : Theme.colors.warning }]} />
                                    </View>
                                </View>

                                {job.error_log && (
                                    <TouchableOpacity style={styles.errorBtn}>
                                        <AlertCircle size={14} color={Theme.colors.error} />
                                        <Text style={styles.errorBtnText}>INSPECT EXCEPTION LOG</Text>
                                    </TouchableOpacity>
                                )}
                            </GlassmorphicCard>
                        ))
                    )}
                </ScrollView>
            </SafeAreaView>
        </LinearGradient>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1 },
    safeArea: { flex: 1 },
    header: { flexDirection: 'row', alignItems: 'center', padding: 20, borderBottomWidth: 1, borderBottomColor: 'rgba(255, 255, 255, 0.05)' },
    backBtn: { backgroundColor: 'rgba(255, 255, 255, 0.05)', padding: 12, borderRadius: 12 },
    headerTitle: { color: '#FFF', fontSize: 24, fontWeight: 'bold' },
    headerSubtitle: { color: 'rgba(255, 255, 255, 0.5)', fontSize: 12 },
    scrollContent: { padding: 20 },
    jobCard: { padding: 20, marginBottom: 16 },
    jobHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 },
    jobTitle: { color: '#FFF', fontSize: 16, fontWeight: 'bold', marginBottom: 4 },
    jobId: { color: 'rgba(255, 255, 255, 0.3)', fontSize: 10, fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace' },
    progressSection: { marginTop: 8 },
    progressHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
    progressText: { color: 'rgba(255, 255, 255, 0.7)', fontSize: 13 },
    percentText: { color: '#FFF', fontSize: 13, fontWeight: 'bold' },
    progressBarBg: { height: 6, backgroundColor: 'rgba(255, 255, 255, 0.1)', borderRadius: 3, overflow: 'hidden' },
    progressBarFill: { height: '100%', borderRadius: 3 },
    errorBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(239, 68, 68, 0.1)', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8, alignSelf: 'flex-start', marginTop: 16 },
    errorBtnText: { color: Theme.colors.error, fontSize: 11, fontWeight: 'bold', marginLeft: 6 },
    emptyState: { alignItems: 'center', marginTop: 100 },
    emptyText: { color: 'rgba(255, 255, 255, 0.3)', fontSize: 14, marginTop: 16 },
});
