import React from 'react';
import { StyleSheet, TextInput, TextInputProps, View, ViewStyle, StyleProp } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';

type AppTextInputProps = TextInputProps & {
  icon?: React.ComponentProps<typeof MaterialIcons>['name'];
  containerStyle?: StyleProp<ViewStyle>;
  variant?: 'standard' | 'underlined' | 'filled';
};

export const AppTextInput = React.forwardRef<TextInput, AppTextInputProps>(
  ({ icon, style, containerStyle, variant = 'standard', ...textInputProps }, ref) => {
    const isUnderlined = variant === 'underlined';
    const isFilled = variant === 'filled';

    return (
      <View style={[
        styles.container,
        isUnderlined && styles.underlinedContainer,
        isFilled && styles.filledContainer,
        textInputProps.multiline && styles.multilineContainer,
        containerStyle
      ]}>
        {icon && <MaterialIcons name={icon} size={20} color="#9CA3AF" style={styles.icon} />}
        <TextInput
          ref={ref}
          placeholderTextColor="#9CA3AF"
          style={[
            styles.input,
            textInputProps.multiline && styles.multilineInput,
            style
          ]}
          autoCapitalize="none"
          {...textInputProps}
        />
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
    backgroundColor: '#F3F4F6',
    borderWidth: 0,
  },
  multilineContainer: {
    height: 'auto',
    alignItems: 'flex-start',
    paddingVertical: 12,
  },
  icon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    fontSize: 14,
    color: '#111827',
  },
  multilineInput: {
    height: 'auto',
    minHeight: 60,
    textAlignVertical: 'top',
    paddingVertical: 8,
  },
});

