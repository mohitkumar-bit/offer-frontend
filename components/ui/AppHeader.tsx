import React from 'react';
import { Pressable, StyleSheet, Text, View, StyleProp, ViewStyle } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type AppHeaderProps = {
    title: string;
    showBack?: boolean;
    onBack?: () => void;
    rightElement?: React.ReactNode;
    style?: StyleProp<ViewStyle>;
};

export function AppHeader({
    title,
    showBack = true,
    onBack,
    rightElement,
    style
}: AppHeaderProps) {
    const router = useRouter();
    const insets = useSafeAreaInsets();

    const handleBack = () => {
        if (onBack) {
            onBack();
        } else {
            router.back();
        }
    };

    return (
        <View style={[styles.header, style, { paddingTop: Math.max(12, insets.top) }]}>
            <View style={styles.leftContainer}>
                {showBack && (
                    <Pressable onPress={handleBack} style={styles.backButton}>
                        <MaterialIcons name="chevron-left" size={28} color="#000" />
                        <Text style={styles.backText}>Back</Text>
                    </Pressable>
                )}
            </View>

            <Text style={styles.headerTitle} numberOfLines={1}>{title}</Text>

            <View style={styles.rightContainer}>
                {rightElement || <View style={{ width: 24 }} />}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    header: {
        backgroundColor: '#FFFFFF',
        paddingTop: 12,
        paddingHorizontal: 16,
        paddingBottom: 12,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottomWidth: 1,
        borderBottomColor: '#F3F4F6',
    },
    leftContainer: {
        flex: 1,
        alignItems: 'flex-start',
    },
    rightContainer: {
        flex: 1,
        alignItems: 'flex-end',
    },
    backButton: {
        flexDirection: 'row',
        alignItems: 'center',
        marginLeft: -4,
    },
    backText: {
        fontSize: 16,
        fontWeight: '500',
        color: '#000',
        marginLeft: -4,
    },
    headerTitle: {
        fontSize: 15,
        fontWeight: '700',
        color: '#000',
        textAlign: 'center',
        flex: 2,
    },
});
