import React, { useState } from 'react';
import { Pressable, ScrollView, StatusBar, StyleSheet, Text, View, Alert } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppTextInput } from '@/components/ui/AppTextInput';
import { AppButton } from '@/components/ui/AppButton';
import { useAuth } from '@/context/AuthContext';
import * as ImagePicker from 'expo-image-picker';
import { Image } from 'expo-image';

export default function ProfileAccountScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, updateProfile } = useAuth();

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [avatar, setAvatar] = useState(user?.avatar || '');
  const [isUpdating, setIsUpdating] = useState(false);

  const pickImage = async () => {
    // No permissions request is necessary for launching the image library
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });

    if (!result.canceled) {
      setAvatar(result.assets[0].uri);
    }
  };

  const handleSave = async () => {
    setIsUpdating(true);
    try {
      await updateProfile({ name, phone, avatar });
      Alert.alert('Success', 'Profile updated successfully');
      router.back();
    } catch (error) {
      Alert.alert('Error', 'Failed to update profile');
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <View style={[styles.header, { paddingTop: Math.max(12, insets.top) }]}>
        <Text style={styles.backText} onPress={() => router.back()}>
          {'<Back'}
        </Text>
        <Text style={styles.headerTitle}>Account</Text>
        <View style={styles.headerAvatarPlaceholder} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>

        <View style={styles.avatarContainer}>
          <Pressable onPress={pickImage}>
            <Image
              source={{ uri: avatar || 'https://i.pravatar.cc/150?u=guest' }}
              style={styles.avatar}
            />
            <View style={styles.editIconContainer}>
              <MaterialIcons name="camera-alt" size={20} color="#FFFFFF" />
            </View>
          </Pressable>
        </View>

        <Text style={styles.sectionTitle}>Profile details</Text>

        <View style={styles.form}>
          <AppTextInput
            icon="person-outline"
            placeholder="Full Name"
            value={name}
            onChangeText={setName}
          />
          <AppTextInput
            icon="email"
            placeholder="Email"
            value={user?.email}
            editable={false}
          />
          <AppTextInput
            icon="phone-android"
            placeholder="Phone Number"
            value={phone}
            onChangeText={setPhone}
          />
        </View>

        <Text style={[styles.sectionTitle, { marginTop: 24 }]}>Security</Text>
        <View style={styles.form}>
          <AppTextInput icon="lock-outline" placeholder="Change Password" secureTextEntry />
        </View>

        <View style={styles.buttonWrapper}>
          <AppButton
            label={isUpdating ? "Saving..." : "Save Changes"}
            onPress={handleSave}
            disabled={isUpdating}
          />
        </View>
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
  header: {
    backgroundColor: '#B91C1C',
    paddingTop: 12,
    paddingHorizontal: 16,
    paddingBottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backText: {
    fontSize: 14,
    color: '#F9FAFB',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#F9FAFB',
  },
  headerAvatarPlaceholder: {
    width: 34,
    height: 34,
  },
  avatarContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#D1D5DB',
  },
  editIconContainer: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#DC2626',
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 12,
  },
  form: {
    gap: 14,
  },
  buttonWrapper: {
    marginTop: 24,
  },
});

