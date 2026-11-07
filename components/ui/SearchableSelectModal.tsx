import React from 'react';
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { AppTheme, Typography } from '@/constants/theme';

export type SelectOption = {
  id: string;
  label: string;
  subtitle?: string;
};

type SearchableSelectModalProps = {
  visible: boolean;
  title: string;
  placeholder?: string;
  options: SelectOption[];
  selectedId?: string;
  isLoading?: boolean;
  emptyText?: string;
  onClose: () => void;
  onSelect: (option: SelectOption) => void;
};

export function SearchableSelectModal({
  visible,
  title,
  placeholder = 'Search...',
  options,
  selectedId,
  isLoading = false,
  emptyText = 'No results found',
  onClose,
  onSelect,
}: SearchableSelectModalProps) {
  const [searchQuery, setSearchQuery] = React.useState('');

  React.useEffect(() => {
    if (!visible) {
      setSearchQuery('');
    }
  }, [visible]);

  const filteredOptions = React.useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return options;

    return options.filter(
      (option) =>
        option.label.toLowerCase().includes(query) ||
        option.subtitle?.toLowerCase().includes(query)
    );
  }, [options, searchQuery]);

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.content}>
          <View style={styles.header}>
            <Text style={styles.title}>{title}</Text>
            <Pressable onPress={onClose} hitSlop={8}>
              <MaterialIcons name="close" size={24} color={AppTheme.text} />
            </Pressable>
          </View>

          <View style={styles.searchWrap}>
            <MaterialIcons name="search" size={20} color={AppTheme.textMuted} />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder={placeholder}
              placeholderTextColor={AppTheme.textMuted}
              style={styles.searchInput}
              autoCorrect={false}
              autoCapitalize="none"
            />
            {searchQuery ? (
              <Pressable onPress={() => setSearchQuery('')} hitSlop={8}>
                <MaterialIcons name="close" size={18} color={AppTheme.textMuted} />
              </Pressable>
            ) : null}
          </View>

          {isLoading ? (
            <View style={styles.loadingWrap}>
              <ActivityIndicator size="large" color={AppTheme.primary} />
            </View>
          ) : (
            <FlatList
              data={filteredOptions}
              keyExtractor={(item) => item.id}
              keyboardShouldPersistTaps="handled"
              style={styles.list}
              contentContainerStyle={
                filteredOptions.length === 0 ? styles.emptyListContent : undefined
              }
              ListEmptyComponent={<Text style={styles.emptyText}>{emptyText}</Text>}
              renderItem={({ item }) => {
                const isSelected = item.id === selectedId;

                return (
                  <Pressable
                    style={[styles.option, isSelected && styles.optionSelected]}
                    onPress={() => onSelect(item)}>
                    <View style={styles.optionTextWrap}>
                      <Text style={[styles.optionLabel, isSelected && styles.optionLabelSelected]}>
                        {item.label}
                      </Text>
                      {item.subtitle ? (
                        <Text style={styles.optionSubtitle}>{item.subtitle}</Text>
                      ) : null}
                    </View>
                    {isSelected ? (
                      <MaterialIcons name="check" size={20} color={AppTheme.primary} />
                    ) : null}
                  </Pressable>
                );
              }}
            />
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  content: {
    backgroundColor: AppTheme.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '80%',
    paddingBottom: 24,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 12,
  },
  title: {
    fontSize: Typography.lg,
    fontWeight: '800',
    color: AppTheme.text,
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginHorizontal: 20,
    marginBottom: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: AppTheme.surfaceMuted,
    borderWidth: 1,
    borderColor: AppTheme.border,
  },
  searchInput: {
    flex: 1,
    fontSize: Typography.md,
    color: AppTheme.text,
    padding: 0,
  },
  list: {
    paddingHorizontal: 12,
  },
  emptyListContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingVertical: 32,
  },
  emptyText: {
    textAlign: 'center',
    fontSize: Typography.sm,
    color: AppTheme.textMuted,
  },
  loadingWrap: {
    paddingVertical: 48,
    alignItems: 'center',
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderRadius: 12,
    marginBottom: 4,
  },
  optionSelected: {
    backgroundColor: AppTheme.primarySoft,
  },
  optionTextWrap: {
    flex: 1,
    paddingRight: 12,
  },
  optionLabel: {
    fontSize: Typography.md,
    fontWeight: '600',
    color: AppTheme.text,
  },
  optionLabelSelected: {
    color: AppTheme.primary,
  },
  optionSubtitle: {
    marginTop: 2,
    fontSize: Typography.sm,
    color: AppTheme.textMuted,
  },
});
