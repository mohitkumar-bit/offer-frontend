import React, { useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { useRouter } from 'expo-router';

import { AppButton } from '@/components/ui/AppButton';
import { AppTextInput } from '@/components/ui/AppTextInput';
import { AuthShell } from '@/components/auth/AuthShell';
import { useAuth } from '../../context/AuthContext';
import { ROUTES } from '../../constants/routes';
import { AppTheme, Typography } from '@/constants/theme';

export default function LoginScreen() {
  const router = useRouter();
  const { login, isLoading } = useAuth();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = async () => {
    if (!identifier || !password) {
      setError('Please enter both email and password');
      return;
    }

    setError('');

    try {
      await login(identifier, password);
      router.replace(ROUTES.TABS.ROOT);
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Invalid credentials';
      setError(message);
    }
  };

  return (
    <AuthShell
      title="Login"
      footerText="Don't have an account?"
      footerLinkText="Sign up"
      onFooterPress={() => router.push(ROUTES.AUTH.SIGNUP)}>
      <AppTextInput
        variant="filled"
        icon="email"
        placeholder="Email or Phone Number"
        keyboardType="email-address"
        autoComplete="email"
        value={identifier}
        onChangeText={(text) => {
          setIdentifier(text);
          if (error) setError('');
        }}
      />
      <AppTextInput
        variant="filled"
        icon="lock-outline"
        placeholder="Password"
        secureTextEntry
        showPasswordToggle
        autoComplete="password"
        value={password}
        onChangeText={(text) => {
          setPassword(text);
          if (error) setError('');
        }}
      />

      {error ? <Text style={styles.errorText}>{error}</Text> : null}

      <AppButton
        label={isLoading ? 'Logging in...' : 'Login'}
        onPress={handleLogin}
        disabled={isLoading || !identifier || !password}
        loading={isLoading}
        size="large"
        style={styles.submitButton}
      />
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  errorText: {
    fontSize: Typography.sm,
    color: AppTheme.error,
    marginTop: -4,
    marginLeft: 4,
  },
  submitButton: {
    marginTop: 4,
    borderRadius: 14,
  },
});
