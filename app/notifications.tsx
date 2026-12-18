import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import Colors from '../constants/Colors';
import Typography from '../constants/Typography';
import { useApp } from '../context/AppContext';
import { NotificationItem } from '../constants/DummyData';

export default function NotificationsScreen() {
  const router = useRouter();
  const { notifications, markAllNotificationsRead, clearNotifications, withLoader } = useApp();

  const todayList = notifications.filter((n) => n.section === 'Today');
  const yesterdayList = notifications.filter((n) => n.section === 'Yesterday');

  const getIconName = (type: NotificationItem['type']): keyof typeof Ionicons.glyphMap => {
    if (type === 'profile') return 'person-outline';
    if (type === 'message') return 'chatbubble-ellipses-outline';
    return 'notifications-outline';
  };

  const renderSection = (title: string, items: NotificationItem[]) => {
    if (items.length === 0) return null;
    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{title}</Text>
        {items.map((item) => (
          <TouchableOpacity
            key={item.id}
            activeOpacity={0.75}
            onPress={markAllNotificationsRead}
            style={styles.notifRow}
          >
            <View style={styles.iconCircle}>
              <Ionicons name={getIconName(item.type)} size={20} color={Colors.primary} />
              {item.unread && <View style={styles.unreadDot} />}
            </View>
            <View style={styles.notifBody}>
              <Text style={styles.notifMessage}>{item.message}</Text>
              <Text style={styles.notifTime}>{item.time}</Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StatusBar style="dark" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)/home'))}
          style={styles.backBtn}
        >
          <Ionicons name="arrow-back" size={22} color={Colors.neutral800} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Notification</Text>
        {notifications.length > 0 ? (
          <TouchableOpacity
            onPress={() =>
              withLoader(() => clearNotifications(), 'Clearing notifications...', 350)
            }
          >
            <Text style={styles.clearText}>Clear</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.backBtn} />
        )}
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {notifications.length > 0 ? (
          <>
            {renderSection('Today', todayList)}
            {renderSection('Yesterday', yesterdayList)}
          </>
        ) : (
          <View style={styles.emptyState}>
            <View style={styles.emptyCircle}>
              <Text style={styles.oppsText}>Opps!!</Text>
              <Ionicons name="mail-open-outline" size={56} color={Colors.primary} />
            </View>
            <Text style={styles.emptyTitle}>No notification yet</Text>
            <Text style={styles.emptySubtitle}>
              All notification we send will appear here, so you can view them easily anytime.
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.surface,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 14,
  },
  backBtn: {
    width: 40,
    height: 32,
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 16,
    fontFamily: Typography.semiBold,
    color: Colors.neutral800,
  },
  clearText: {
    fontSize: 13,
    fontFamily: Typography.medium,
    color: Colors.primaryDark,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 32,
  },
  section: {
    marginTop: 18,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: Typography.semiBold,
    color: Colors.neutral800,
    marginBottom: 14,
  },
  notifRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F4EBFF',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  unreadDot: {
    position: 'absolute',
    top: 6,
    right: 7,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.primary,
  },
  notifBody: {
    flex: 1,
    gap: 4,
  },
  notifMessage: {
    fontSize: 13,
    fontFamily: Typography.regular,
    color: Colors.neutral800,
    lineHeight: 19,
  },
  notifTime: {
    fontSize: 11,
    fontFamily: Typography.regular,
    color: Colors.neutral400,
  },
  emptyState: {
    alignItems: 'center',
    paddingTop: 90,
    paddingHorizontal: 24,
  },
  emptyCircle: {
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 28,
    position: 'relative',
  },
  oppsText: {
    position: 'absolute',
    top: 18,
    fontSize: 16,
    fontFamily: Typography.extraBold,
    color: Colors.primary,
  },
  emptyTitle: {
    fontSize: 20,
    fontFamily: Typography.semiBold,
    color: Colors.neutral800,
    marginBottom: 10,
  },
  emptySubtitle: {
    fontSize: 14,
    fontFamily: Typography.regular,
    color: Colors.neutral400,
    textAlign: 'center',
    lineHeight: 20,
  },
});
