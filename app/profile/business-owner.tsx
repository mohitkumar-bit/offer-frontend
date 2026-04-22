import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
  Image,
  ActivityIndicator,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import { AppHeader } from '../../components/ui/AppHeader';
import { AppTextInput } from '../../components/ui/AppTextInput';
import { AppButton } from '../../components/ui/AppButton';
import businessService from '../../services/business.service';
import { ROUTES } from '../../constants/routes';

export default function ProfileBusinessOwnerScreen() {
  const router = useRouter();
  const { user, refreshBusinesses } = useAuth();
  // setBusiness removed as per instruction
  const [formData, setFormData] = useState({
    shopName: '',
    ownerName: '',
    phoneNumber: '',
    address: '',
    details: '',
  });
  const [image, setImage] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const updateField = (field: keyof typeof formData, value: string) => {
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

  const handleSubmit = async () => {
    if (!formData.shopName || !formData.ownerName) {
      alert('Please fill in required fields');
      return;
    }

    try {
      setIsUploading(true);
      const formDataToSend = new FormData();
      formDataToSend.append('shopName', formData.shopName);
      formDataToSend.append('ownerName', formData.ownerName);
      formDataToSend.append('phone', formData.phoneNumber);
      formDataToSend.append('location', formData.address);
      formDataToSend.append('businessType', 'Custom Store');
      formDataToSend.append('email', user?.email || '');

      if (image) {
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

      // Call the business service to register the business
      await businessService.registerBusiness(formDataToSend);

      // Refresh the business context after successful registration
      await refreshBusinesses();

      alert('Business registered successfully!');
      // Navigate to the business dashboard
      router.replace(ROUTES.BUSINESS.DASHBOARD as never);
    } catch (error: any) {
      console.error('Registration failed:', error);
      alert(error.response?.data?.message || 'Failed to register business');
      setIsUploading(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <AppHeader title="Become a Business Owner" />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>

        {/* Banner */}
        <View style={styles.bannerCard}>
          <Text style={styles.bannerText}>
            List Your Shop and Start Growing Your Business !
          </Text>
        </View>

        {/* Business Information Section */}
        <View style={styles.formSection}>
          <Text style={styles.sectionHeading}>Business Information</Text>
          <AppTextInput
            placeholder="Shop Name"
            variant="filled"
            value={formData.shopName}
            onChangeText={(v) => updateField('shopName', v)}
            containerStyle={styles.mb10}
          />
          <AppTextInput
            placeholder="Owner Name"
            variant="filled"
            value={formData.ownerName}
            onChangeText={(v) => updateField('ownerName', v)}
            containerStyle={styles.mb10}
          />
          <AppTextInput
            placeholder="Phone Number"
            variant="filled"
            keyboardType="phone-pad"
            value={formData.phoneNumber}
            onChangeText={(v) => updateField('phoneNumber', v)}
          />
        </View>

        {/* Categories / Photos Section */}
        <View style={styles.formSection}>
          <Text style={styles.sectionHeading}>Shop Photo</Text>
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

        {/* Address & Details Section */}
        <View style={styles.detailsSection}>
          <AppTextInput
            placeholder="Shop Address"
            variant="underlined"
            value={formData.address}
            onChangeText={(v) => updateField('address', v)}
            containerStyle={styles.mb8}
          />
          <AppTextInput
            placeholder="Add your shop more details"
            variant="underlined"
            multiline
            value={formData.details}
            onChangeText={(v) => updateField('details', v)}
          />
        </View>

        {/* Submit Button */}
        <AppButton
          label="Submit for Approval"
          onPress={handleSubmit}
          loading={isUploading}
          style={styles.submitBtn}
        />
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
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 24,
  },
  bannerCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginBottom: 14,
  },
  bannerText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#9CA3AF',
    textAlign: 'center',
    lineHeight: 22,
  },
  formSection: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginBottom: 14,
  },
  sectionHeading: {
    fontSize: 15,
    fontWeight: '700',
    color: '#000',
    marginBottom: 10,
  },
  photoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  photoBtn: {
    width: '48%',
    borderRadius: 8,
  },
  photoBtnLabel: {
    fontSize: 12,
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
  detailsSection: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginBottom: 10,
  },
  submitBtn: {
    marginTop: 6,
  },
  mb10: {
    marginBottom: 10,
  },
  mb8: {
    marginBottom: 8,
  },
});

