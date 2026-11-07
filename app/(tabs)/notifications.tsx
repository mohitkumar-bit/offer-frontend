import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  Pressable,
} from 'react-native';
import axios from '../../services/api';
import { AppTheme, cardShadowSoft, Typography } from '@/constants/theme';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { SafeScreen, useScrollBottomPadding } from '@/components/ui/SafeScreen';
import { useAuth } from '../../context/AuthContext';
import { AppHeader } from '../../components/ui/AppHeader';

interface Notification {
  _id: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export default function NotificationsScreen() {
  const scrollBottom = useScrollBottomPadding(32, true);
  const { refreshAllData } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchNotifications = async () => {
    try {
      const res = await axios.get('/notifications');
      setNotifications(res.data);
    } catch (err) {
      console.error('Error fetching notifications:', err);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const markAsRead = async (id: string) => {
    try {
      await axios.patch(`/notifications/${id}/read`);
      setNotifications(notifications.map((n) => (n._id === id ? { ...n, isRead: true } : n)));
    } catch (err) {
      console.error('Error marking as read:', err);
    }
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const renderItem = ({ item }: { item: Notification }) => (
    <Pressable
      style={[
        styles.notificationCard,
        cardShadowSoft,
        item.isRead ? styles.readCard : styles.unreadCard,
      ]}
      onPress={() => !item.isRead && markAsRead(item._id)}
      disabled={item.isRead}>
      <View style={[styles.iconContainer, !item.isRead && styles.iconContainerUnread]}>
        <MaterialIcons
          name="notifications"
          size={22}
          color={item.isRead ? AppTheme.textMuted : AppTheme.primary}
        />
      </View>
      <View style={styles.contentContainer}>
        <View style={styles.headerRow}>
          <Text style={[styles.title, !item.isRead && styles.titleUnread]}>{item.title}</Text>
          {!item.isRead && <View style={styles.unreadDot} />}
        </View>
        <Text style={styles.message}>{item.message}</Text>
        <Text style={styles.date}>{new Date(item.createdAt).toLocaleString()}</Text>
      </View>
    </Pressable>
  );

  if (isLoading) {
    return (
      <SafeScreen style={styles.centered} withHeader withTabBar>
        <ActivityIndicator size="large" color={AppTheme.primary} />
      </SafeScreen>
    );
  }

  return (
    <SafeScreen style={styles.container} withHeader withTabBar>
      <AppHeader title="Notifications" variant="primary" />

      {unreadCount > 0 && (
        <View style={styles.statsRow}>
          <View style={styles.unreadChip}>
            <Text style={styles.unreadChipText}>{unreadCount} unread</Text>
          </View>
        </View>
      )}

      <FlatList
        data={notifications}
        renderItem={renderItem}
        keyExtractor={(item) => item._id}
        contentContainerStyle={[styles.listContainer, { paddingBottom: scrollBottom }]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              Promise.all([fetchNotifications(), refreshAllData()]);
            }}
            tintColor={AppTheme.primary}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIconWrap}>
              <MaterialIcons name="notifications-none" size={40} color={AppTheme.primary} />
            </View>
            <Text style={styles.emptyTitle}>All caught up</Text>
            <Text style={styles.emptyText}>No notifications yet</Text>
          </View>
        }
      />
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: AppTheme.background,
  },
  statsRow: {
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 4,
  },
  unreadChip: {
    alignSelf: 'flex-start',
    backgroundColor: AppTheme.primarySoft,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: AppTheme.pillRadius,
  },
  unreadChipText: {
    fontSize: Typography.xs,
    fontWeight: '700',
    color: AppTheme.primary,
  },
  listContainer: {
    padding: 16,
    paddingTop: 8,
  },
  notificationCard: {
    flexDirection: 'row',
    padding: 16,
    borderRadius: 18,
    marginBottom: 12,
    backgroundColor: AppTheme.surface,
  },
  readCard: {
    opacity: 0.85,
  },
  unreadCard: {
    borderLeftWidth: 3,
    borderLeftColor: AppTheme.primary,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: AppTheme.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  iconContainerUnread: {
    backgroundColor: AppTheme.primarySoft,
  },
  contentContainer: {
    flex: 1,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  title: {
    fontSize: Typography.md,
    fontWeight: '600',
    color: AppTheme.textSecondary,
    flex: 1,
  },
  titleUnread: {
    fontWeight: '800',
    color: AppTheme.text,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: AppTheme.primary,
    marginLeft: 8,
  },
  message: {
    fontSize: Typography.sm,
    color: AppTheme.textSecondary,
    lineHeight: 20,
    marginBottom: 8,
  },
  date: {
    fontSize: Typography.xs,
    color: AppTheme.textMuted,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: AppTheme.background,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 80,
  },
  emptyIconWrap: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: AppTheme.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: Typography.lg,
    fontWeight: '700',
    color: AppTheme.text,
    marginBottom: 4,
  },
  emptyText: {
    fontSize: Typography.sm,
    color: AppTheme.textMuted,
  },
});
