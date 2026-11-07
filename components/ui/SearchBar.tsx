import React from 'react';
import { Pressable, StyleSheet, TextInput, TextInputProps, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { AppTheme, Typography, cardShadowSoft } from '@/constants/theme';

type SearchBarProps = TextInputProps & {
  onClear?: () => void;
  showMic?: boolean;
};

export function SearchBar({ onClear, showMic = true, value, style, ...props }: SearchBarProps) {
  const hasValue = typeof value === 'string' && value.length > 0;

  return (
    <View style={styles.container}>
      <MaterialIcons name="search" size={20} color={AppTheme.textMuted} />
      <TextInput
        placeholderTextColor={AppTheme.textMuted}
        style={[styles.input, style]}
        value={value}
        {...props}
      />
      {hasValue && onClear ? (
        <Pressable onPress={onClear} hitSlop={8}>
          <MaterialIcons name="close" size={18} color={AppTheme.textMuted} />
        </Pressable>
      ) : showMic ? (
        <View style={styles.micButton}>
          <MaterialIcons name="mic" size={16} color={AppTheme.primary} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: AppTheme.surface,
    marginHorizontal: 16,
    marginTop: -14,
    marginBottom: 4,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: AppTheme.borderLight,
    ...cardShadowSoft,
  },
  input: {
    flex: 1,
    marginHorizontal: 10,
    fontSize: Typography.md,
    color: AppTheme.text,
  },
  micButton: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: AppTheme.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
