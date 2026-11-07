import React from 'react';
import { Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { AppTheme, categoryColors, Typography } from '@/constants/theme';
import { resolveCategoryIcon } from '@/utils/categoryIcon';

type CategoryCardProps = {
  name: string;
  count: number;
  icon?: string;
  index?: number;
  onPress: () => void;
  style?: ViewStyle;
};

function formatOfferCount(count: number) {
  return count === 1 ? '1 offer' : `${count} offers`;
}

export function CategoryCard({ name, count, icon, index = 0, onPress, style }: CategoryCardProps) {
  const color = categoryColors[index % categoryColors.length];
  const iconName = resolveCategoryIcon(name, icon) as React.ComponentProps<typeof MaterialIcons>['name'];

  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed, style]}
      onPress={onPress}>
      <View style={[styles.accent, { backgroundColor: color.icon }]} />

      <View style={styles.content}>
        <View style={[styles.iconWrap, { backgroundColor: color.bg }]}>
          <MaterialIcons name={iconName} size={26} color={color.icon} />
        </View>

        <View style={styles.footer}>
          <View style={styles.textBlock}>
            <Text numberOfLines={1} style={styles.title}>{name}</Text>
            <Text style={styles.countText}>{formatOfferCount(count)}</Text>
          </View>
          <MaterialIcons name="chevron-right" size={20} color={AppTheme.textMuted} />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '48%',
    borderRadius: 16,
    backgroundColor: AppTheme.surface,
    borderWidth: 1,
    borderColor: AppTheme.border,
    overflow: 'hidden',
  },
  cardPressed: {
    backgroundColor: AppTheme.surfaceMuted,
  },
  accent: {
    height: 3,
    width: '100%',
  },
  content: {
    padding: 16,
    gap: 16,
  },
  iconWrap: {
    width: 52,
    height: 52,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  textBlock: {
    flex: 1,
    marginRight: 4,
  },
  title: {
    fontSize: Typography.md,
    fontWeight: '700',
    color: AppTheme.text,
    letterSpacing: -0.3,
  },
  countText: {
    fontSize: Typography.xs,
    fontWeight: '500',
    color: AppTheme.textMuted,
    marginTop: 2,
  },
});
