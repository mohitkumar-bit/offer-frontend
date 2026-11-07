import React, { useState } from 'react';
import { Platform, Pressable, StyleSheet, TextInput, TextInputProps, View, ViewStyle, StyleProp } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { AppTheme, Typography } from '@/constants/theme';

type AppTextInputProps = TextInputProps & {
  icon?: React.ComponentProps<typeof MaterialIcons>['name'];
  containerStyle?: StyleProp<ViewStyle>;
  variant?: 'standard' | 'underlined' | 'filled' | 'dark';
  showPasswordToggle?: boolean;
};

export const AppTextInput = React.forwardRef<TextInput, AppTextInputProps>(
  (
    {
      icon,
      style,
      containerStyle,
      variant = 'standard',
      placeholderTextColor,
      secureTextEntry,
      showPasswordToggle,
      ...textInputProps
    },
    ref
  ) => {
    const isUnderlined = variant === 'underlined';
    const isFilled = variant === 'filled';
    const isDark = variant === 'dark';
    const isPasswordField = secureTextEntry === true;
    const canTogglePassword = isPasswordField && (showPasswordToggle ?? true);
    const [isHidden, setIsHidden] = useState(true);

    const resolvedPlaceholderColor = placeholderTextColor ?? (isDark ? '#6B7280' : '#9CA3AF');
    const iconColor = isDark ? '#6B7280' : '#9CA3AF';
    const toggleColor = isDark ? '#9CA3AF' : '#6B7280';

    return (
      <View style={[
        styles.container,
        isUnderlined && styles.underlinedContainer,
        isFilled && styles.filledContainer,
        isDark && styles.darkContainer,
        textInputProps.multiline && styles.multilineContainer,
        containerStyle
      ]}>
        {icon && <MaterialIcons name={icon} size={20} color={iconColor} style={styles.icon} />}
        <TextInput
          ref={ref}
          placeholderTextColor={resolvedPlaceholderColor}
          style={[
            styles.input,
            isDark && styles.darkInput,
            textInputProps.multiline && styles.multilineInput,
            Platform.OS === 'web' && styles.inputWeb,
            Platform.OS === 'web' && isDark && styles.darkInputWebAutofill,
            style
          ]}
          autoCapitalize="none"
          selectionColor={isDark ? '#F87171' : AppTheme.primary}
          underlineColorAndroid="transparent"
          secureTextEntry={canTogglePassword ? isHidden : secureTextEntry}
          {...textInputProps}
        />
        {canTogglePassword && (
          <Pressable
            onPress={() => setIsHidden((prev) => !prev)}
            style={styles.eyeButton}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={isHidden ? 'Show password' : 'Hide password'}>
            <MaterialIcons
              name={isHidden ? 'visibility-off' : 'visibility'}
              size={20}
              color={toggleColor}
            />
          </Pressable>
        )}
      </View>
    );
  },
);

AppTextInput.displayName = 'AppTextInput';

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    height: 48,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  underlinedContainer: {
    borderRadius: 0,
    backgroundColor: 'transparent',
    borderWidth: 0,
    borderBottomWidth: 1,
    paddingHorizontal: 0,
    height: 40,
  },
  filledContainer: {
    backgroundColor: AppTheme.surfaceMuted,
    borderWidth: 1,
    borderColor: AppTheme.borderLight,
  },
  multilineContainer: {
    height: 'auto',
    alignItems: 'flex-start',
    paddingVertical: 12,
  },
  icon: {
    marginRight: 8,
  },
  eyeButton: {
    marginLeft: 8,
    padding: 2,
  },
  darkContainer: {
    backgroundColor: '#0B0F17',
    borderColor: '#374151',
    height: 52,
    borderRadius: 14,
  },
  input: {
    flex: 1,
    fontSize: Typography.md,
    color: '#111827',
    backgroundColor: 'transparent',
    padding: 0,
  },
  darkInput: {
    color: '#F9FAFB',
    fontSize: Typography.md,
    backgroundColor: 'transparent',
  },
  inputWeb: {
    borderWidth: 0,
    borderColor: 'transparent',
    outlineStyle: 'none',
    outlineWidth: 0,
    boxShadow: 'none',
    WebkitAppearance: 'none',
    appearance: 'none',
  } as object,
  darkInputWebAutofill: {
    // Overrides browser autofill white/light-blue background on web
    boxShadow: '0 0 0 1000px #0B0F17 inset',
    WebkitBoxShadow: '0 0 0 1000px #0B0F17 inset',
    WebkitTextFillColor: '#F9FAFB',
  } as object,
  multilineInput: {
    height: 'auto',
    minHeight: 60,
    textAlignVertical: 'top',
    paddingVertical: 8,
  },
});

