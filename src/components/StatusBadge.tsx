import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Theme } from '../theme/Theme';

interface StatusBadgeProps {
    status: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
    const getStatusColor = () => {
        switch (status.toLowerCase()) {
            case 'completed': return Theme.colors.success;
            case 'failed': return Theme.colors.error;
            case 'processing': return Theme.colors.warning;
            default: return Theme.colors.textSecondary;
        }
    };

    const color = getStatusColor();

    return (
        <View style={[styles.badge, { borderColor: color + '40', backgroundColor: color + '15' }]}>
            <View style={[styles.dot, { backgroundColor: color }]} />
            <Text style={[styles.text, { color }]}>{status.toUpperCase()}</Text>
        </View>
    );
};

interface SeverityBadgeProps {
    severity: string;
}

export const SeverityBadge: React.FC<SeverityBadgeProps> = ({ severity }) => {
    const getSeverityColor = () => {
        switch (severity.toLowerCase()) {
            case 'critical': return Theme.colors.accentCritical;
            case 'high': return Theme.colors.accentHigh;
            case 'medium': return Theme.colors.accentMedium;
            default: return Theme.colors.accentLow;
        }
    };

    const color = getSeverityColor();

    return (
        <View style={[styles.badge, { borderColor: color + '40', backgroundColor: color + '15' }]}>
            <Text style={[styles.text, { color }]}>{severity.toUpperCase()}</Text>
        </View>
    );
};

const styles = StyleSheet.create({
    badge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
        borderWidth: 1,
    },
    dot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        marginRight: 6,
    },
    text: {
        fontSize: 10,
        fontWeight: 'bold',
        letterSpacing: 0.5,
    },
});
