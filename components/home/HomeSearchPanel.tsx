import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { AppTheme, Typography } from '@/constants/theme';
import { SearchSuggestion } from '@/utils/searchRecommendations';

type HomeSearchPanelProps = {
  query: string;
  suggestions: SearchSuggestion[];
  resultCount: number;
  onSelect: (suggestion: SearchSuggestion) => void;
  onSeeAll: () => void;
};

const iconForType = (type: SearchSuggestion['type']): React.ComponentProps<typeof MaterialIcons>['name'] => {
  switch (type) {
    case 'category':
      return 'category';
    case 'offer':
      return 'local-offer';
    case 'shop':
      return 'storefront';
    default:
      return 'search';
  }
};

export function HomeSearchPanel({
  query,
  suggestions,
  resultCount,
  onSelect,
  onSeeAll,
}: HomeSearchPanelProps) {
  const categorySuggestions = suggestions.filter((item) => item.type === 'category');
  const listSuggestions = suggestions.filter((item) => item.type !== 'category');
  const hasQuery = query.trim().length > 0;
  const visibleItems = (hasQuery ? suggestions : listSuggestions).slice(0, 6);

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>{hasQuery ? 'Suggestions' : 'Recommended for you'}</Text>
        {hasQuery && resultCount > 0 ? (
          <Pressable onPress={onSeeAll} hitSlop={8}>
            <Text style={styles.seeAll}>See all ({resultCount})</Text>
          </Pressable>
        ) : null}
      </View>

      {!hasQuery && categorySuggestions.length > 0 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
          keyboardShouldPersistTaps="handled">
          {categorySuggestions.map((item) => (
            <Pressable
              key={`chip-${item.type}-${item.value}`}
              style={styles.chip}
              onPress={() => onSelect(item)}>
              <MaterialIcons name="category" size={14} color={AppTheme.primary} />
              <Text style={styles.chipText}>{item.label}</Text>
            </Pressable>
          ))}
        </ScrollView>
      ) : null}

      <ScrollView
        style={styles.listScroll}
        nestedScrollEnabled
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <View style={styles.list}>
          {visibleItems.map((item, index) => (
            <Pressable
              key={`${item.type}-${'id' in item ? item.id : item.value}-${index}`}
              style={[styles.row, index === visibleItems.length - 1 && styles.rowLast]}
              onPress={() => onSelect(item)}>
              <View style={styles.iconWrap}>
                <MaterialIcons name={iconForType(item.type)} size={18} color={AppTheme.primary} />
              </View>
              <View style={styles.rowText}>
                <Text numberOfLines={1} style={styles.rowTitle}>
                  {item.label}
                </Text>
                {'subtitle' in item && item.subtitle ? (
                  <Text numberOfLines={1} style={styles.rowSubtitle}>
                    {item.subtitle}
                  </Text>
                ) : null}
              </View>
              <MaterialIcons name="north-west" size={16} color={AppTheme.textMuted} />
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: AppTheme.surface,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: AppTheme.borderLight,
    maxHeight: 360,
    shadowColor: AppTheme.primaryDeep,
    shadowOpacity: 0.18,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 12,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  title: {
    fontSize: Typography.sm,
    fontWeight: '800',
    color: AppTheme.text,
  },
  seeAll: {
    fontSize: Typography.xs,
    fontWeight: '700',
    color: AppTheme.primary,
  },
  chipRow: {
    gap: 8,
    paddingBottom: 10,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: AppTheme.primarySoft,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: AppTheme.pillRadius,
  },
  chipText: {
    fontSize: Typography.xs,
    fontWeight: '700',
    color: AppTheme.primary,
  },
  listScroll: {
    maxHeight: 240,
  },
  list: {
    gap: 0,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: AppTheme.borderLight,
  },
  rowLast: {
    borderBottomWidth: 0,
  },
  iconWrap: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: AppTheme.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowText: {
    flex: 1,
  },
  rowTitle: {
    fontSize: Typography.sm,
    fontWeight: '700',
    color: AppTheme.text,
  },
  rowSubtitle: {
    marginTop: 2,
    fontSize: Typography.xs,
    color: AppTheme.textMuted,
  },
});
