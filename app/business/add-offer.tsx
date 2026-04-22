import React, { useState } from 'react';
import {
    Modal,
    Platform,
    Pressable,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { MaterialIcons } from '@expo/vector-icons';
import { AppButton } from '../../components/ui/AppButton';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppHeader } from '../../components/ui/AppHeader';
import { AppTextInput } from '../../components/ui/AppTextInput';

import couponService from '../../services/coupon.service';
import { useAuth } from '../../context/AuthContext';

const CATEGORIES = [
    'Fashion',
    'Electronics',
    'Grocery',
    'Restaurants',
    'Beauty',
    'Home',
    'Automotive',
    'Other'
];

export default function AddOfferScreen() {
    const router = useRouter();
    const params = useLocalSearchParams<{ id?: string }>();
    const { businesses } = useAuth();
    const [isLoading, setIsLoading] = useState(false);
    const insets = useSafeAreaInsets();

    // Pickers State
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [showCategoryModal, setShowCategoryModal] = useState(false);

    const [formData, setFormData] = useState({
        title: '',
        discount: '',
        description: '',
        expiryDate: '',
        category: 'Fashion',
    });

    const business = businesses.find(b => b._id === params.id) || businesses[0];

    const updateField = (field: string, value: string) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
    };

    const handleDateChange = (event: any, date?: Date) => {
        if (Platform.OS === 'android') {
            setShowDatePicker(false);
        }
        if (event.type === 'set' && date) {
            setSelectedDate(date);
            // Format as YYYY-MM-DD
            const formattedDate = date.toISOString().split('T')[0];
            updateField('expiryDate', formattedDate);
            if (Platform.OS === 'ios') {
                setShowDatePicker(false);
            }
        } else if (event.type === 'dismissed') {
            setShowDatePicker(false);
        }
    };

    const handleCreate = async () => {
        if (!formData.title || !formData.discount || !business?._id) {
            alert('Please fill in required fields');
            return;
        }

        setIsLoading(true);
        try {
            let parsedDate = undefined;
            if (formData.expiryDate) {
                // If the user manually entered a valid date, parse it.
                parsedDate = new Date(formData.expiryDate).toISOString();
            }

            await couponService.createCoupon({
                businessId: business._id,
                title: formData.title,
                discount: formData.discount,
                detail: formData.description,
                category: formData.category,
                location: business.location || 'Ranchi',
                expiryDate: parsedDate,
            });
            alert('Offer published successfully!');
            router.back();
        } catch (error: any) {
            console.error('Failed to create offer:', error);
            alert(error.response?.data?.message || 'Failed to publish offer');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" />
            <AppHeader title="Create New Offer" />

            <ScrollView
                style={styles.scroll}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}>

                <View style={styles.formSection}>
                    <Text style={styles.label}>Offer Title</Text>
                    <AppTextInput
                        placeholder="e.g. Summer Special Sale"
                        variant="filled"
                        value={formData.title}
                        onChangeText={(v) => updateField('title', v)}
                        containerStyle={styles.mb16}
                    />

                    <Text style={styles.label}>Discount Value (e.g. 20% OFF)</Text>
                    <AppTextInput
                        placeholder="e.g. 20% OFF"
                        variant="filled"
                        value={formData.discount}
                        onChangeText={(v) => updateField('discount', v)}
                        containerStyle={styles.mb16}
                    />

                    <Text style={styles.label}>Expiry Date (YYYY-MM-DD)</Text>
                    <View style={styles.dateInputContainer}>
                        <AppTextInput
                            placeholder="YYYY-MM-DD"
                            variant="filled"
                            value={formData.expiryDate}
                            onChangeText={(v) => updateField('expiryDate', v)}
                            containerStyle={styles.dateInput}
                        />
                        <Pressable
                            style={styles.calendarIconBtn}
                            onPress={() => setShowDatePicker(true)}
                        >
                            <MaterialIcons name="calendar-today" size={24} color="#6B7280" />
                        </Pressable>
                    </View>

                    {showDatePicker && (
                        <DateTimePicker
                            value={selectedDate}
                            mode="date"
                            display="default"
                            onChange={handleDateChange}
                            minimumDate={new Date()}
                        />
                    )}

                    <Text style={styles.label}>Category</Text>
                    <Pressable
                        style={styles.pickerButton}
                        onPress={() => setShowCategoryModal(true)}
                    >
                        <Text style={styles.pickerText}>{formData.category}</Text>
                        <MaterialIcons name="arrow-drop-down" size={24} color="#6B7280" />
                    </Pressable>

                    <Text style={styles.label}>Offer Description</Text>
                    <AppTextInput
                        placeholder="Describe your offer details..."
                        variant="filled"
                        multiline
                        numberOfLines={4}
                        value={formData.description}
                        onChangeText={(v) => updateField('description', v)}
                        style={styles.textArea}
                    />
                </View>

                <AppButton
                    label={isLoading ? "Publishing..." : "Publish Offer"}
                    onPress={handleCreate}
                    disabled={isLoading}
                    style={styles.publishBtn}
                />
                <View style={{ height: Math.max(24, insets.bottom + 10) }} />
            </ScrollView>

            {/* Category Modal */}
            <Modal
                visible={showCategoryModal}
                transparent
                animationType="slide"
                onRequestClose={() => setShowCategoryModal(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Select Category</Text>
                            <Pressable onPress={() => setShowCategoryModal(false)}>
                                <MaterialIcons name="close" size={24} color="#374151" />
                            </Pressable>
                        </View>
                        <ScrollView style={styles.modalScroll}>
                            {CATEGORIES.map((cat) => (
                                <Pressable
                                    key={cat}
                                    style={styles.categoryOption}
                                    onPress={() => {
                                        updateField('category', cat);
                                        setShowCategoryModal(false);
                                    }}
                                >
                                    <Text style={[
                                        styles.categoryOptionText,
                                        formData.category === cat && styles.categoryOptionSelected
                                    ]}>{cat}</Text>
                                    {formData.category === cat && (
                                        <MaterialIcons name="check" size={20} color="#2563EB" />
                                    )}
                                </Pressable>
                            ))}
                        </ScrollView>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F3F4F6',
    },
    scroll: {
        flex: 1,
    },
    scrollContent: {
        padding: 16,
        paddingBottom: 32,
    },
    formSection: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 20,
        borderWidth: 1,
        borderColor: '#E5E7EB',
        marginBottom: 24,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: '#374151',
        marginBottom: 8,
    },
    mb16: {
        marginBottom: 16,
    },
    textArea: {
        height: 100,
        textAlignVertical: 'top',
    },
    publishBtn: {
        marginTop: 8,
    },
    dateInputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
        gap: 12,
    },
    dateInput: {
        flex: 1,
        marginBottom: 0,
    },
    calendarIconBtn: {
        height: 48,
        paddingHorizontal: 16,
        backgroundColor: '#F3F4F6',
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    pickerButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#F3F4F6',
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 14,
        marginBottom: 16,
    },
    pickerText: {
        fontSize: 14,
        color: '#111827',
    },
    placeholderText: {
        color: '#9CA3AF',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: '#FFFFFF',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        maxHeight: '70%',
        paddingBottom: Platform.OS === 'ios' ? 40 : 20,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#E5E7EB',
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#111827',
    },
    modalScroll: {
        paddingHorizontal: 20,
    },
    categoryOption: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 16,
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderBottomColor: '#E5E7EB',
    },
    categoryOptionText: {
        fontSize: 16,
        color: '#374151',
    },
    categoryOptionSelected: {
        color: '#2563EB',
        fontWeight: '600',
    },
});
