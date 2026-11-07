import React from 'react';
import { StyleSheet, Text, View, ViewStyle, TextStyle, StyleProp } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { AppTheme, Typography } from '@/constants/theme';

type RemainingTime = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
};

const getRemainingTime = (expiryDate?: Date | string | null): RemainingTime | null => {
  if (!expiryDate) return null;

  let expiryTime: number;
  if (typeof expiryDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(expiryDate.trim())) {
    const [y, m, d] = expiryDate.trim().split('-').map(Number);
    expiryTime = new Date(y, m - 1, d, 23, 59, 59, 999).getTime();
  } else {
    expiryTime = new Date(expiryDate).getTime();
  }

  if (Number.isNaN(expiryTime)) return null;

  const diff = expiryTime - Date.now();
  // If expired or absurdly far in the future (> 365 days), do not show a countdown timer
  if (diff <= 0 || diff > 365 * 24 * 60 * 60 * 1000) return null;

  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
    minutes: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
    seconds: Math.floor((diff % (1000 * 60)) / 1000),
  };
};

const formatCountdown = (remaining: RemainingTime, compact?: boolean) => {
  const pad = (value: number) => String(value).padStart(2, '0');

  if (remaining.days > 0) {
    return compact
      ? `${remaining.days}d ${pad(remaining.hours)}h`
      : `${remaining.days}d ${pad(remaining.hours)}h ${pad(remaining.minutes)}m`;
  }

  return `${pad(remaining.hours)}:${pad(remaining.minutes)}:${pad(remaining.seconds)}`;
};

type OfferTimerProps = {
  expiryDate?: Date | string | null;
  variant?: 'pill' | 'overlay' | 'inline';
  compact?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
};

export function OfferTimer({
  expiryDate,
  variant = 'pill',
  compact = false,
  style,
  textStyle,
}: OfferTimerProps) {
  const [remaining, setRemaining] = React.useState<RemainingTime | null>(() =>
    expiryDate ? getRemainingTime(expiryDate) : null
  );

  React.useEffect(() => {
    if (!expiryDate) return;

    const update = () => setRemaining(getRemainingTime(expiryDate));
    update();

    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [expiryDate]);

  if (!expiryDate || !remaining) return null;

  const label = formatCountdown(remaining, compact);
  const isUrgent = remaining.days === 0;

  if (variant === 'overlay') {
    return (
      <View style={[styles.overlay, isUrgent && styles.overlayUrgent, style]}>
        <MaterialIcons name="timer" size={12} color="#FFFFFF" />
        <Text style={styles.overlayText}>{label}</Text>
      </View>
    );
  }

  if (variant === 'inline') {
    return (
      <Text style={[styles.inlineText, isUrgent && styles.inlineTextUrgent, textStyle]}>
        {label}
      </Text>
    );
  }

  return (
    <View style={[styles.pill, isUrgent && styles.pillUrgent, style]}>
      <MaterialIcons
        name="schedule"
        size={12}
        color={isUrgent ? '#D97706' : AppTheme.primary}
      />
      <Text style={[styles.pillText, isUrgent && styles.pillTextUrgent]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(15, 23, 42, 0.72)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  overlayUrgent: {
    backgroundColor: 'rgba(217, 119, 6, 0.9)',
  },
  overlayText: {
    fontSize: Typography.xs,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  inlineText: {
    fontSize: Typography.sm,
    fontWeight: '700',
    color: AppTheme.primary,
  },
  inlineTextUrgent: {
    color: '#D97706',
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
    backgroundColor: AppTheme.primarySoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: AppTheme.pillRadius,
  },
  pillUrgent: {
    backgroundColor: '#FEF3C7',
  },
  pillText: {
    fontSize: Typography.xs,
    fontWeight: '600',
    color: AppTheme.primary,
  },
  pillTextUrgent: {
    color: '#D97706',
  },
});
