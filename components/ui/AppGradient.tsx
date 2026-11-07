import React from 'react';
import { Platform, StyleSheet, View, ViewStyle, StyleProp } from 'react-native';

export const HEADER_GRADIENT_STOPS = [
  '#312E81',
  '#3730A3',
  '#4338CA',
  '#4F46E5',
  '#5548E8',
  '#6366F1',
  '#6F6CF3',
  '#7B79F5',
  '#818CF8',
];

export const LIGHT_GRADIENT_STOPS = [
  '#E0E7FF',
  '#DDD6FE',
  '#E9D5FF',
  '#F3E8FF',
  '#FEF3C7',
  '#FDE68A',
];

export type GradientVariant = 'header' | 'light';

type AppGradientProps = {
  variant?: GradientVariant;
  style?: StyleProp<ViewStyle>;
};

export function AppGradient({ variant = 'header', style }: AppGradientProps) {
  const isLight = variant === 'light';

  if (Platform.OS === 'web') {
    return (
      <View
        pointerEvents="none"
        style={[
          styles.fill,
          style,
          {
            backgroundImage: isLight
              ? 'linear-gradient(135deg, #E0E7FF 0%, #DDD6FE 45%, #FEF3C7 100%)'
              : 'linear-gradient(135deg, #312E81 0%, #4F46E5 50%, #818CF8 100%)',
          } as object,
        ]}
      />
    );
  }

  const stops = isLight ? LIGHT_GRADIENT_STOPS : HEADER_GRADIENT_STOPS;

  return (
    <View style={[styles.fill, styles.row, style]} pointerEvents="none">
      {stops.map((color) => (
        <View key={`${variant}-${color}`} style={[styles.slice, { backgroundColor: color }]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: {
    ...StyleSheet.absoluteFillObject,
  },
  row: {
    flexDirection: 'row',
  },
  slice: {
    flex: 1,
  },
});
