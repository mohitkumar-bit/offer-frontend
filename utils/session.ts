import { DeviceEventEmitter } from 'react-native';
import storage from './storage';

let isForcingLogout = false;

export function isAuthError(error: unknown): boolean {
  const err = error as {
    response?: { status?: number; data?: { message?: string } };
    message?: string;
  };

  const status = err?.response?.status;
  if (status === 401 || status === 403) return true;

  const message = (
    err?.response?.data?.message ||
    err?.message ||
    ''
  ).toLowerCase();

  return (
    message.includes('invalid or expired') ||
    message.includes('access token') ||
    message.includes('refresh token') ||
    message.includes('no token provided') ||
    message.includes('authorization denied') ||
    message.includes('token is not valid') ||
    message.includes('unauthorized')
  );
}

/** Clear session and notify the app to send the user to login. */
export async function forceSessionExpired(): Promise<void> {
  if (isForcingLogout) return;
  isForcingLogout = true;

  try {
    await storage.clearAuth();
    DeviceEventEmitter.emit('unauthorized');
  } finally {
    setTimeout(() => {
      isForcingLogout = false;
    }, 1500);
  }
}
