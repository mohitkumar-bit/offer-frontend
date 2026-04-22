import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';

interface ToastOptions {
    message: string;
    type?: 'success' | 'error' | 'info';
    duration?: number;
}

interface ToastContextType {
    showToast: (options: ToastOptions) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function ToastProvider({ children }: { children: ReactNode }) {
    const [toast, setToast] = useState<ToastOptions | null>(null);

    const showToast = useCallback((options: ToastOptions) => {
        setToast(options);
        setTimeout(() => {
            setToast(null);
        }, options.duration || 3000);
    }, []);

    return (
        <ToastContext.Provider value={{ showToast }}>
            {children}
            {toast && (
                <ToastComponent
                    message={toast.message}
                    type={toast.type || 'info'}
                    onHide={() => setToast(null)}
                />
            )}
        </ToastContext.Provider>
    );
}

import { View, Text, StyleSheet, Animated, SafeAreaView } from 'react-native';

function ToastComponent({ message, type, onHide }: { message: string, type: 'success' | 'error' | 'info', onHide: () => void }) {
    const [fadeAnim] = useState(new Animated.Value(0));

    React.useEffect(() => {
        Animated.sequence([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 300,
                useNativeDriver: true,
            }),
            Animated.delay(2400),
            Animated.timing(fadeAnim, {
                toValue: 0,
                duration: 300,
                useNativeDriver: true,
            }),
        ]).start(() => onHide());
    }, []);

    const bgColor = type === 'error' ? '#EF4444' : type === 'success' ? '#10B981' : '#3B82F6';

    return (
        <SafeAreaView style={styles.container} pointerEvents="none">
            <Animated.View style={[styles.toast, { backgroundColor: bgColor, opacity: fadeAnim }]}>
                <Text style={styles.text}>{message}</Text>
            </Animated.View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        ...StyleSheet.absoluteFillObject,
        justifyContent: 'flex-end',
        alignItems: 'center',
        zIndex: 9999,
    },
    toast: {
        marginBottom: 40,
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderRadius: 8,
        minWidth: '80%',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 5,
    },
    text: {
        color: '#FFF',
        textAlign: 'center',
        fontWeight: '600',
    },
});

export function useToast() {
    const context = useContext(ToastContext);
    if (!context) {
        throw new Error('useToast must be used within a ToastProvider');
    }
    return context;
}
