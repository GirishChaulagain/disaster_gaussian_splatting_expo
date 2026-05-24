import React, { useState, useEffect, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ActivityIndicator,
    SafeAreaView,
    Dimensions,
} from 'react-native';
import { WebView } from 'react-native-webview';
import Slider from '@react-native-community/slider';
import { ArrowLeft, Maximize, RotateCcw, Save, Settings } from 'lucide-react-native';
import { Theme } from '../theme/Theme';
import { GlassmorphicCard } from '../components/GlassmorphicCard';
import { apiService } from '../services/api.service';

const { width } = Dimensions.get('window');

export const ViewerScreen = ({ route, navigation }: any) => {
    const { splatId } = route.params;
    const webViewRef = useRef<WebView>(null);
    const [splat, setSplat] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);

    // Calibration State
    const [pitch, setPitch] = useState(0);
    const [yaw, setYaw] = useState(0);
    const [roll, setRoll] = useState(0);
    const [scale, setScale] = useState(1);

    useEffect(() => {
        const fetchDetails = async () => {
            try {
                const details = await apiService.getSplatDetails(splatId);
                setSplat(details);
                setPitch(details.pitch || 0);
                setYaw(details.yaw || 0);
                setRoll(details.roll || 0);
                setScale(details.scale_x || 1); // Assuming uniform scale for simplicity
            } catch (e) {
                console.error('Failed to fetch splat details:', e);
            } finally {
                setIsLoading(false);
            }
        };
        fetchDetails();
    }, [splatId]);

    const updateRenderer = () => {
        const script = `
      if (window.updateCalibration) {
        window.updateCalibration(${pitch}, ${yaw}, ${roll}, ${scale});
      }
    `;
        webViewRef.current?.injectJavaScript(script);
    };

    useEffect(() => {
        updateRenderer();
    }, [pitch, yaw, roll, scale]);

    const handleSave = async () => {
        try {
            await apiService.updateSplatCalibration(splatId, {
                pitch,
                yaw,
                roll,
                scale_x: scale,
                scale_y: scale,
                scale_z: scale,
            });
            alert('Calibration saved successfully');
        } catch (e) {
            alert('Failed to save calibration');
        }
    };

    const viewerHtml = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
      <style>
        body { margin: 0; background: #000; color: #fff; font-family: sans-serif; overflow: hidden; }
        #canvas { width: 100vw; height: 100vh; }
        #loading { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); }
      </style>
    </head>
    <body>
      <div id="loading">Initialing 3D Engine...</div>
      <canvas id="canvas"></canvas>
      <script>
        // Mock Gaussian Splat Renderer for demo
        // In real apps, this would be the Antimatter15 or Luma renderer logic
        window.updateCalibration = (p, y, r, s) => {
          console.log('Updating 3D params:', p, y, r, s);
          // Logic to update the 3D scene would go here
        };

        const canvas = document.getElementById('canvas');
        document.getElementById('loading').style.display = 'none';
        
        // Simulating the 3D model loading
        console.log('Loading splat from: ${splat?.file_url}');
      </script>
    </body>
    </html>
  `;

    return (
        <View style={styles.container}>
            <SafeAreaView style={styles.safeArea}>
                {/* Header Overlay */}
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                        <ArrowLeft size={18} color="#FFF" />
                    </TouchableOpacity>
                    <View style={{ flex: 1, marginLeft: 16 }}>
                        <Text style={styles.title}>{splat?.title || '3D Viewer'}</Text>
                        <Text style={styles.subtitle}>WGS84: {splat?.latitude.toFixed(4)}, {splat?.longitude.toFixed(4)}</Text>
                    </View>
                    <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
                        <Save size={18} color="#FFF" />
                    </TouchableOpacity>
                </View>

                {/* 3D Canvas */}
                <View style={styles.canvasContainer}>
                    {splat ? (
                        <WebView
                            ref={webViewRef}
                            originWhitelist={['*']}
                            source={{ html: viewerHtml }}
                            style={styles.webview}
                            scrollEnabled={false}
                            onMessage={(event) => console.log(event.nativeEvent.data)}
                        />
                    ) : (
                        <ActivityIndicator size="large" color="#FFF" />
                    )}
                </View>

                {/* Calibration Console */}
                <GlassmorphicCard style={styles.console} blur={30} opacity={0.8}>
                    <View style={styles.consoleHeader}>
                        <Settings size={14} color={Theme.colors.primary} />
                        <Text style={styles.consoleTitle}>LIVE CALIBRATION CONSOLE</Text>
                    </View>

                    <View style={styles.sliderRow}>
                        <Text style={styles.sliderLabel}>PITCH ({pitch.toFixed(1)}°)</Text>
                        <Slider
                            style={styles.slider}
                            minimumValue={-180}
                            maximumValue={180}
                            value={pitch}
                            onValueChange={setPitch}
                            minimumTrackTintColor={Theme.colors.primary}
                            thumbTintColor={Theme.colors.primary}
                        />
                    </View>

                    <View style={styles.sliderRow}>
                        <Text style={styles.sliderLabel}>YAW ({yaw.toFixed(1)}°)</Text>
                        <Slider
                            style={styles.slider}
                            minimumValue={-180}
                            maximumValue={180}
                            value={yaw}
                            onValueChange={setYaw}
                            minimumTrackTintColor={Theme.colors.primary}
                            thumbTintColor={Theme.colors.primary}
                        />
                    </View>

                    <View style={styles.sliderRow}>
                        <Text style={styles.sliderLabel}>SCALE ({scale.toFixed(1)}x)</Text>
                        <Slider
                            style={styles.slider}
                            minimumValue={0.1}
                            maximumValue={5}
                            value={scale}
                            onValueChange={setScale}
                            minimumTrackTintColor={Theme.colors.primary}
                            thumbTintColor={Theme.colors.primary}
                        />
                    </View>
                </GlassmorphicCard>
            </SafeAreaView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#000' },
    safeArea: { flex: 1 },
    header: {
        position: 'absolute',
        top: 50,
        left: 20,
        right: 20,
        zIndex: 10,
        flexDirection: 'row',
        alignItems: 'center'
    },
    backBtn: { backgroundColor: 'rgba(0, 0, 0, 0.4)', padding: 12, borderRadius: 12, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.1)' },
    saveBtn: { backgroundColor: Theme.colors.success, padding: 12, borderRadius: 12 },
    title: { color: '#FFF', fontSize: 18, fontWeight: 'bold' },
    subtitle: { color: 'rgba(255, 255, 255, 0.5)', fontSize: 10, letterSpacing: 0.5 },
    canvasContainer: { flex: 1, backgroundColor: '#000', justifyContent: 'center' },
    webview: { flex: 1, backgroundColor: 'transparent' },
    console: { position: 'absolute', bottom: 30, left: 20, right: 20, padding: 20 },
    consoleHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
    consoleTitle: { color: Theme.colors.primary, fontSize: 10, fontWeight: 'bold', marginLeft: 8, letterSpacing: 1 },
    sliderRow: { marginBottom: 12 },
    sliderLabel: { color: 'rgba(255, 255, 255, 0.4)', fontSize: 9, fontWeight: 'bold', marginBottom: 8 },
    slider: { width: '100%', height: 20 },
});
