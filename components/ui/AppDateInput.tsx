import React, { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View, ViewStyle, StyleProp } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { MaterialIcons } from '@expo/vector-icons';
import { AppTheme, Typography } from '@/constants/theme';

type AppDateInputProps = {
    value: string;
    onChange: (value: string) => void;
    minimumDate?: Date;
    containerStyle?: StyleProp<ViewStyle>;
    placeholder?: string;
};

const formatDate = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

export function AppDateInput({
    value,
    onChange,
    minimumDate = new Date(),
    containerStyle,
    placeholder = 'Select expiry date',
}: AppDateInputProps) {
    const [showPicker, setShowPicker] = useState(false);
    const [selectedDate, setSelectedDate] = useState(() => {
        if (value) {
            const parsed = new Date(value);
            if (!Number.isNaN(parsed.getTime())) return parsed;
        }
        return new Date();
    });

    const minDateString = formatDate(minimumDate);

    if (Platform.OS === 'web') {
        return (
            <View style={[styles.container, containerStyle]}>
                <input
                    type="date"
                    value={value}
                    min={minDateString}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => onChange(e.target.value)}
                    style={{
                        width: '100%',
                        height: 48,
                        fontSize: Typography.md,
                        paddingLeft: 16,
                        paddingRight: 16,
                        borderRadius: 12,
                        border: `1px solid ${AppTheme.border}`,
                        backgroundColor: AppTheme.surfaceMuted,
                        color: AppTheme.text,
                        outline: 'none',
                        boxSizing: 'border-box',
                    }}
                />
            </View>
        );
    }

    const handleNativeChange = (event: any, date?: Date) => {
        if (Platform.OS === 'android') {
            setShowPicker(false);
        }

        if (event.type === 'set' && date) {
            setSelectedDate(date);
            onChange(formatDate(date));
            if (Platform.OS === 'ios') {
                setShowPicker(false);
            }
        } else if (event.type === 'dismissed') {
            setShowPicker(false);
        }
    };

    const openPicker = () => {
        if (value) {
            const parsed = new Date(value);
            if (!Number.isNaN(parsed.getTime())) {
                setSelectedDate(parsed);
            }
        }
        setShowPicker(true);
    };

    return (
        <>
            <Pressable
                style={[styles.container, styles.nativeField, containerStyle]}
                onPress={openPicker}
            >
                <Text style={[styles.nativeText, !value && styles.placeholder]}>
                    {value || placeholder}
                </Text>
                <MaterialIcons name="calendar-today" size={22} color="#6B7280" />
            </Pressable>

            {showPicker && (
                <DateTimePicker
                    value={selectedDate}
                    mode="date"
                    display={Platform.OS === 'android' ? 'calendar' : 'default'}
                    onChange={handleNativeChange}
                    minimumDate={minimumDate}
                />
            )}
        </>
    );
}

const styles = StyleSheet.create({
    container: {
        marginBottom: 16,
    },
    nativeField: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: AppTheme.surfaceMuted,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: AppTheme.border,
        paddingHorizontal: 16,
        height: 48,
    },
    nativeText: {
        fontSize: Typography.md,
        color: AppTheme.text,
        fontWeight: '500',
    },
    placeholder: {
        color: '#9CA3AF',
    },
});
