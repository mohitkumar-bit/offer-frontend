import React from 'react';
import { Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { Image } from 'expo-image';
import { MaterialIcons } from '@expo/vector-icons';
import { AppTheme, Typography } from '@/constants/theme';

const DEFAULT_IMAGE =
  'https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=2070&auto=format&fit=crop';

type ShopCardProps = {
  shopName: string;
  thumbnail?: string;
  onPress: () => void;
  style?: ViewStyle;
};

export function ShopCard({ shopName, thumbnail, onPress, style }: ShopCardProps) {
  return (
    <Pressable style={[styles.card, style]} onPress={onPress}>
      <Image source={{ uri: thumbnail || DEFAULT_IMAGE }} style={styles.image} contentFit="cover" />
      <View style={styles.body}>
        <Text numberOfLines={1} style={styles.name}>{shopName}</Text>
        <View style={styles.visitRow}>
          <Text style={styles.visitText}>Visit shop</Text>
          <MaterialIcons name="chevron-right" size={14} color={AppTheme.textMuted} />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 148,
    borderRadius: 16,
    backgroundColor: AppTheme.surface,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: AppTheme.border,
  },
  image: {
    height: 96,
    width: '100%',
    backgroundColor: AppTheme.surfaceMuted,
  },
  body: {
    padding: 12,
  },
  name: {
    fontSize: Typography.sm,
    fontWeight: '700',
    color: AppTheme.text,
  },
  visitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  visitText: {
    fontSize: Typography.xs,
    fontWeight: '500',
    color: AppTheme.textMuted,
  },
});
