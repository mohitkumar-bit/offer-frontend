import React, { useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { useRouter } from 'expo-router';

import { AppButton } from '@/components/ui/AppButton';
import { AppTextInput } from '@/components/ui/AppTextInput';
import { AuthShell } from '@/components/auth/AuthShell';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { ROUTES } from '../../constants/routes';
import { AppTheme, Typography } from '@/constants/theme';

export default function SignupScreen() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const { signUp, isLoading } = useAuth();
  const { showToast } = useToast();

  const isFormValid =
    name.trim().length > 0 &&
    phone.length === 10 &&
    email.trim().length > 0 &&
    password.length > 0 &&
    confirmPassword.length > 0;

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
      router.replace(ROUTES.AUTH.SETUP_LOCATION as any);
    } catch (error: any) {
      const msg = error.response?.data?.message || 'Registration failed. Please try again.';
      showToast({ message: msg, type: 'error' });
    }
  };

  return (
    <AuthShell
      title="Sign up"
      footerText="Already have an account?"
      footerLinkText="Login"
      onFooterPress={() => router.replace(ROUTES.AUTH.LOGIN)}>
      <AppTextInput
        variant="filled"
        icon="person-outline"
        placeholder="Full Name"
        autoCapitalize="words"
        autoComplete="name"
        value={name}
        onChangeText={setName}
      />
      <AppTextInput
        variant="filled"
        icon="phone-android"
        placeholder="Mobile Number"
        keyboardType="phone-pad"
        autoComplete="tel"
        value={phone}
        onChangeText={setPhone}
        maxLength={10}
      />
      {phone.length > 0 && phone.length !== 10 && (
        <Text style={styles.errorHint}>Mobile number must be 10 digits</Text>
      )}
      <AppTextInput
        variant="filled"
        icon="email"
        placeholder="Email Address"
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        value={email}
        onChangeText={setEmail}
      />
      <AppTextInput
        variant="filled"
        icon="lock-outline"
        placeholder="Create Password"
        secureTextEntry
        showPasswordToggle
        autoComplete="new-password"
        value={password}
        onChangeText={setPassword}
      />
      <AppTextInput
        variant="filled"
        icon="lock-outline"
        placeholder="Confirm Password"
        secureTextEntry
        showPasswordToggle
        autoComplete="new-password"
        value={confirmPassword}
        onChangeText={setConfirmPassword}
      />

      <AppButton
        label={isLoading ? 'Please wait...' : 'Create account'}
        onPress={handleSignup}
        disabled={isLoading || !isFormValid}
        loading={isLoading}
        size="large"
        style={styles.submitButton}
      />
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  errorHint: {
    fontSize: Typography.xs,
    color: AppTheme.error,
    marginTop: -8,
    marginLeft: 4,
  },
  submitButton: {
    marginTop: 4,
    borderRadius: 14,
  },
});
