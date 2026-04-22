import React, { useState } from 'react';
import { useRouter } from 'expo-router';
import { ActivityIndicator, Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';

import { AuthScreen } from '@/components/layout/AuthScreen';
import { AppButton } from '@/components/ui/AppButton';
import { AppTextInput } from '@/components/ui/AppTextInput';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { ROUTES } from '../../constants/routes';

export default function SignupScreen() {
  const router = useRouter();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const { signUp, isLoading } = useAuth();
  const { showToast } = useToast();

  const handleSignup = async () => {
    if (!name || !phone || !email || !password) {
      showToast({ message: 'Please fill in all fields', type: 'error' });
      return;
    }
    if (password !== confirmPassword) {
      showToast({ message: 'Passwords do not match', type: 'error' });
      return;
    }
    if (phone.length !== 10) {
      showToast({ message: 'Phone number must be 10 digits', type: 'error' });
      return;
    }

    try {
      await signUp(name, email, phone, password);
      router.replace(ROUTES.TABS.ROOT);
    } catch (error: any) {
      const msg = error.response?.data?.message || 'Registration failed. Please try again.';
      showToast({ message: msg, type: 'error' });
    }
  };

  return (
    <AuthScreen>
      <View style={styles.top}>
        <Text style={styles.title}>Create Account</Text>
        <Text style={styles.subtitle}>
          Discover location-wise shops and exclusive offers near you.
        </Text>

        <View style={styles.form}>
          <AppTextInput
            icon="person-outline"
            placeholder="Full Name"
            autoCapitalize="words"
            value={name}
            onChangeText={setName}
          />
          <AppTextInput
            icon="phone-android"
            placeholder="Mobile Number"
            keyboardType="phone-pad"
            value={phone}
            onChangeText={setPhone}
          />
          {phone.length > 0 && phone.length !== 10 && (
            <Text style={styles.errorHint}>Mobile number must be 10 digits</Text>
          )}
          <AppTextInput
            icon="email"
            placeholder="Email Address"
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
          />
          <AppTextInput
            icon="lock-outline"
            placeholder="Create Password"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />
          <AppTextInput
            icon="lock-outline"
            placeholder="Confirm Password"
            secureTextEntry
            value={confirmPassword}
            onChangeText={setConfirmPassword}
          />
        </View>

        <Text style={styles.hint}>
          By continuing you agree to our Terms & Privacy Policy.
        </Text>
      </View>

      <View style={styles.bottom}>
        <AppButton
          label={isLoading ? "Please wait..." : "Continue"}
          onPress={handleSignup}
          disabled={isLoading || phone.length !== 10}
        />

        <View style={styles.bottomRow}>
          <Text style={styles.bottomText}>Already have an account? </Text>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.bottomLink}>Login</Text>
          </TouchableOpacity>
        </View>
      </View>
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  top: {
    flex: 1,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: '#F9FAFB',
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    color: '#D1D5DB',
    marginBottom: 24,
  },
  form: {
    gap: 14,
  },
  hint: {
    marginTop: 16,
    fontSize: 12,
    color: '#9CA3AF',
  },
  errorHint: {
    fontSize: 11,
    color: '#EF4444',
    marginTop: -8,
    marginLeft: 12,
    marginBottom: 4,
  },
  bottom: {
    gap: 16,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  bottomText: {
    fontSize: 13,
    color: '#9CA3AF',
  },
  bottomLink: {
    fontSize: 13,
    fontWeight: '600',
    color: '#FACC15',
  },
});

