import React from 'react';
import { View, StyleSheet, ViewStyle, Platform } from 'react-native';
import { BlurView } from 'expo-blur';
import { Theme } from '../theme/Theme';

interface GlassmorphicCardProps {
    children: React.ReactNode;
    style?: ViewStyle;
    padding?: number;
    borderColor?: string;
    opacity?: number;
    blur?: number;
}

export const GlassmorphicCard: React.FC<GlassmorphicCardProps> = ({
    children,
    style,
    padding = Theme.spacing.md,
    borderColor = Theme.colors.border,
    opacity = 1,
    blur = 20,
}) => {
    return (
        <View style={[styles.container, { borderColor, opacity }, style]}>
            {Platform.OS !== 'web' ? (
                <BlurView intensity={blur} tint="dark" style={[styles.blur, { padding }]}>
                    {children}
                </BlurView>
            ) : (
                <View style={[styles.fallback, { padding }]}>
                    {children}
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        borderRadius: Theme.borderRadius.lg,
        borderWidth: 1.2,
        overflow: 'hidden',
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        ...Platform.select({
            ios: {
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.1,
                shadowRadius: 10,
            },
            android: {
                elevation: 4,
            },
        }),
    },
    blur: {
        flexGrow: 1,
    },
    fallback: {
        backgroundColor: 'rgba(20, 24, 40, 0.8)',
        flexGrow: 1,
    },
});
