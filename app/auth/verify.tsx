import React, { useState } from 'react';
import { useRouter } from 'expo-router';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';

import { AuthScreen } from '@/components/layout/AuthScreen';
import { AppButton } from '@/components/ui/AppButton';
import { AppTextInput } from '@/components/ui/AppTextInput';

import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { ROUTES } from '../../constants/routes';

export default function LoginVerificationScreen() {
  const router = useRouter();
  const { login, isLoading } = useAuth();
  const { showToast } = useToast();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = async () => {
    if (!identifier || !password) {
      Alert.alert('Error', 'Please enter both email and password');
      return;
    }
    try {
      await login(identifier, password);
      router.replace(ROUTES.TABS.ROOT);
    } catch (error: any) {
      const msg = error.response?.data?.message || 'Login failed. Please check your credentials.';
      showToast({ message: msg, type: 'error' });
    }
  };

  return (
    <AuthScreen>
      <View style={styles.top}>
        <Text style={styles.title}>Sign In</Text>
        <Text style={styles.subtitle}>
          Enter your email and password to access exclusive local offers near you.
        </Text>

        <View style={styles.form}>
          <AppTextInput
            placeholder="Email or Phone Number"
            keyboardType="email-address"
            value={identifier}
            onChangeText={setIdentifier}
          />
          <AppTextInput
            placeholder="Password"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />
        </View>
      </View>

      <View style={styles.bottom}>
        <AppButton
          label={isLoading ? "Logging in..." : "Login"}
          onPress={handleLogin}
          disabled={isLoading || !identifier}
        />

        <View style={styles.bottomRow}>
          <Text style={styles.bottomText}>Want to list your shop? </Text>
          <TouchableOpacity onPress={() => router.push(ROUTES.PROFILE.BUSINESS_OWNER)}>
            <Text style={styles.bottomLink}>Register Business Owner</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.bottomRow}>
          <Text style={styles.bottomText}>Not a business?</Text>
          <TouchableOpacity onPress={() => router.push(ROUTES.AUTH.SIGNUP)}>
            <Text style={styles.bottomLink}>Sign Up as User</Text>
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
  bottom: {
    gap: 12,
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

