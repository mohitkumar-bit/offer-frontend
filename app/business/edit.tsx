import React, { useState } from 'react';
import {
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    View,
    Image,
    Pressable,
    ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';
import { AppHeader } from '../../components/ui/AppHeader';
import { AppTextInput } from '../../components/ui/AppTextInput';
import { AppButton } from '../../components/ui/AppButton';
import businessService from '../../services/business.service';

export default function BusinessDetailsEditScreen() {
    const router = useRouter();
    const { businesses, refreshBusinesses } = useAuth();
    const [isLoading, setIsLoading] = useState(false);
    const insets = useSafeAreaInsets();

    const business = businesses[0];

    const [formData, setFormData] = useState({
        shopName: business?.shopName || '',
        location: business?.location || '',
        phone: business?.phone || '',
        email: business?.email || '',
        businessType: business?.businessType || '',
    });

    const [image, setImage] = useState<string | null>(business?.thumbnail || null);

    const updateField = (field: string, value: string) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
    };

    const pickImage = async () => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [16, 9],
            quality: 0.7,
        });

        if (!result.canceled) {
            setImage(result.assets[0].uri);
        }
    };

    const handleSave = async () => {
        if (!business?._id) return;

        setIsLoading(true);
        try {
            const formDataToSend = new FormData();
            formDataToSend.append('shopName', formData.shopName);
            formDataToSend.append('location', formData.location);
            formDataToSend.append('phone', formData.phone);
            formDataToSend.append('email', formData.email);
            formDataToSend.append('businessType', formData.businessType);

            if (image && image !== business.thumbnail) {
                const uri = image;
                const name = uri.split('/').pop();
                const match = /\.(\w+)$/.exec(name || '');
                const type = match ? `image/${match[1]}` : `image`;

                formDataToSend.append('thumbnail', {
                    uri,
                    name,
                    type,
                } as any);
            }

            await businessService.updateBusiness(business._id, formDataToSend);
            await refreshBusinesses();
            alert('Business details updated successfully!');
            router.back();
        } catch (error: any) {
            console.error('Failed to update business:', error);
            alert(error.response?.data?.message || 'Failed to update business');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" />
            <AppHeader title="Edit Business Info" />

            <ScrollView
                style={styles.scroll}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}>

                <View style={styles.formSection}>
                    <Text style={styles.label}>Shop Photo</Text>
                    <Pressable onPress={pickImage} style={styles.imagePicker}>
                        {image ? (
                            <Image source={{ uri: image }} style={styles.previewImage} />
                        ) : (
                            <View style={styles.placeholderContainer}>
                                <MaterialIcons name="add-a-photo" size={32} color="#9CA3AF" />
                                <Text style={styles.placeholderText}>Choose Shop Cover Photo</Text>
                            </View>
                        )}
                    </Pressable>
                </View>

                <View style={styles.formSection}>
                    <Text style={styles.label}>Shop Name</Text>
                    <AppTextInput
                        variant="filled"
                        value={formData.shopName}
                        onChangeText={(v) => updateField('shopName', v)}
                        containerStyle={styles.mb16}
                    />

                    <Text style={styles.label}>Location</Text>
                    <AppTextInput
                        variant="filled"
                        value={formData.location}
                        onChangeText={(v) => updateField('location', v)}
                        containerStyle={styles.mb16}
                    />

                    <Text style={styles.label}>Phone Number</Text>
                    <AppTextInput
                        variant="filled"
                        keyboardType="phone-pad"
                        value={formData.phone}
                        onChangeText={(v) => updateField('phone', v)}
                        containerStyle={styles.mb16}
                    />

                    <Text style={styles.label}>Email Address</Text>
                    <AppTextInput
                        variant="filled"
                        keyboardType="email-address"
                        value={formData.email}
                        onChangeText={(v) => updateField('email', v)}
                        containerStyle={styles.mb16}
                    />

                    <Text style={styles.label}>Business Type</Text>
                    <AppTextInput
                        variant="filled"
                        value={formData.businessType}
                        onChangeText={(v) => updateField('businessType', v)}
                    />
                </View>

                <AppButton
                    label="Save Changes"
                    onPress={handleSave}
                    loading={isLoading}
                    style={styles.saveBtn}
                />
                <View style={{ height: Math.max(24, insets.bottom + 10) }} />
            </ScrollView>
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
        marginBottom: 16,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: '#374151',
        marginBottom: 8,
    },
    imagePicker: {
        width: '100%',
        height: 160,
        backgroundColor: '#F9FAFB',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#E5E7EB',
        borderStyle: 'dashed',
        overflow: 'hidden',
    },
    previewImage: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    placeholderContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
    },
    placeholderText: {
        fontSize: 13,
        color: '#9CA3AF',
        fontWeight: '600',
    },
    mb16: {
        marginBottom: 16,
    },
    saveBtn: {
        marginTop: 8,
    },
});
