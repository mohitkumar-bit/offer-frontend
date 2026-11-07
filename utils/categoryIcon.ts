import { getCategoryIcon as getFallbackCategoryIcon } from '@/constants/theme';

export function resolveCategoryIcon(name: string, icon?: string | null) {
  if (icon && icon.trim()) {
    return icon.trim();
  }
  return getFallbackCategoryIcon(name);
}
