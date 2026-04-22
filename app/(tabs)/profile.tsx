import React from 'react';
import {
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { ROUTES } from '../../constants/routes';
import { useAuth } from '../../context/AuthContext';
import { AppHeader } from '../../components/ui/AppHeader';
import { AppButton } from '../../components/ui/AppButton';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type ProfileItem = {
  id: string;
  icon: React.ComponentProps<typeof MaterialIcons>['name'];
  label: string;
  danger?: boolean;
};

const PROFILE_ITEMS: ProfileItem[] = [
  { id: '1', icon: 'dashboard', label: 'Business Dashboard' },
  { id: '2', icon: 'favorite-border', label: 'Saved Offers' },
  { id: '3', icon: 'history', label: 'Recently Viewed' },
  { id: '4', icon: 'star-border', label: 'Reviews' },
  { id: '5', icon: 'person-outline', label: 'Account Settings' },
  { id: '6', icon: 'logout', label: 'Logout', danger: true },
];

export default function ProfileScreen() {
  const router = useRouter();
  const { user, logout, businesses } = useAuth();
  const insets = useSafeAreaInsets();

  const handleItemPress = (item: ProfileItem) => {
    switch (item.label) {
      case 'Business Dashboard':
        if (businesses.length > 0) {
          router.push(ROUTES.BUSINESS.DASHBOARD as never);
        } else {
          router.push(ROUTES.PROFILE.BUSINESS_OWNER as never);
        }
        break;
      case 'My Saved Offers':
      case 'Saved Offers':
        router.push(ROUTES.TABS.SAVED as never);
        break;
      case 'Recently Viewed':
        router.push(ROUTES.PROFILE.RECENTLY_VIEWED as never);
        break;
      case 'Reviews':
        router.push(ROUTES.PROFILE.REVIEWS as never);
        break;
      case 'Account Settings':
        router.push(ROUTES.PROFILE.ACCOUNT as never);
        break;
      case 'Logout':
        logout().then(() => router.replace(ROUTES.AUTH.LOGIN));
        break;
      default:
        break;
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <AppHeader
        title="Profile"
        showBack={false}
        rightElement={
          <Pressable onPress={() => router.push(ROUTES.PROFILE.ACCOUNT as never)}>
            <View style={styles.headerSettingsBadge}>
              <MaterialIcons name="settings" size={20} color="#F9FAFB" />
            </View>
          </Pressable>
        }
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        {/* Profile card */}
        <View style={styles.profileCard}>
          <View style={styles.profileRow}>
            <Image
              source={{ uri: user?.avatar || 'https://i.pravatar.cc/150?u=guest' }}
              style={styles.avatar}
            />
            <View style={styles.profileInfo}>
              <Text style={styles.profileName}>{user?.name || 'Guest User'}</Text>
              <Text style={styles.profileEmail}>{user?.email || 'guest@example.com'}</Text>
            </View>
            <AppButton
              label="Edit Profile"
              variant="outline"
              size="small"
              style={styles.editBtn}
              labelStyle={styles.editBtnLabel}
              onPress={() => router.push(ROUTES.PROFILE.ACCOUNT as never)}
            />
          </View>
        </View>

        {/* Vendor CTA */}
        <View style={styles.vendorRow}>
          <Text style={styles.vendorText}>Become a Vendor</Text>
          <AppButton
            label={businesses.length > 0 ? 'Go to Dashboard' : 'Start Selling'}
            size="small"
            onPress={() => {
              if (businesses.length > 0) {
                router.push(ROUTES.BUSINESS.DASHBOARD as never);
              } else {
                router.push(ROUTES.PROFILE.BUSINESS_OWNER as never);
              }
            }}
          />
        </View>

        {/* Menu items */}
        <View style={styles.list}>
          {PROFILE_ITEMS.map((item) => (
            <Pressable
              key={item.id}
              style={styles.listItem}
              android_ripple={{ color: '#F3F4F6' }}
              onPress={() => handleItemPress(item)}>
              <View style={styles.listLeft}>
                <View style={styles.iconCircle}>
                  <MaterialIcons
                    name={item.icon}
                    size={18}
                    color={item.danger ? '#DC2626' : '#4B5563'}
                  />
                </View>
                <Text
                  style={[
                    styles.listLabel,
                    item.danger && styles.listLabelDanger,
                  ]}>
                  {item.label}
                </Text>
              </View>
              <MaterialIcons
                name="chevron-right"
                size={20}
                color="#9CA3AF"
              />
            </Pressable>
          ))}
        </View>
        <View style={{ height: Math.max(24, insets.bottom + 10) }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  headerSettingsBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#DC2626',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 24,
  },
  profileCard: {
    borderRadius: 18,
    backgroundColor: '#DC2626',
    padding: 16,
    marginBottom: 16,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#FCD34D',
    marginRight: 12,
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  profileEmail: {
    marginTop: 4,
    fontSize: 13,
    color: '#FEE2E2',
  },
  editBtn: {
    backgroundColor: '#FFFFFF',
    borderColor: '#FFFFFF',
    borderRadius: 999,
    paddingHorizontal: 12,
  },
  editBtnLabel: {
    color: '#DC2626',
  },
  vendorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginBottom: 16,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#E5E7EB',
  },
  vendorText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  list: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#E5E7EB',
    overflow: 'hidden',
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E5E7EB',
  },
  listLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  listLabel: {
    fontSize: 14,
    color: '#111827',
  },
  listLabelDanger: {
    color: '#DC2626',
  },
});


