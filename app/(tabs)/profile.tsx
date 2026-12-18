import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import Colors from '../../constants/Colors';
import Typography from '../../constants/Typography';
import { useApp } from '../../context/AppContext';

export default function ProfileScreen() {
  const router = useRouter();
  const { userProfile, unreadNotificationCount, withLoader, signOut } = useApp();

  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out of Housely?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: () =>
          withLoader(
            () => {
              signOut();
              router.replace('/(auth)/login');
            },
            'Signing out...',
            450
          ),
      },
    ]);
  };

  const menuItems = [
    {
      id: 'owner-portal',
      title: userProfile.role === 'owner' ? 'Owner Dashboard & Listings' : 'List Property (Owner Portal)',
      icon: 'business-outline' as const,
      onPress: () =>
        router.push(userProfile.role === 'owner' ? '/owner/dashboard' : '/owner/login'),
    },
    {
      id: 'settings',
      title: 'Edit Profile',
      icon: 'settings-outline' as const,
      onPress: () => router.push('/edit-profile'),
    },
    {
      id: 'payment',
      title: 'Payment',
      icon: 'card-outline' as const,
      onPress: () => router.push('/booking/add-card'),
    },
    {
      id: 'notification',
      title: 'Notification',
      icon: 'notifications-outline' as const,
      badge: unreadNotificationCount > 0 ? String(unreadNotificationCount) : undefined,
      onPress: () => router.push('/notifications'),
    },
    {
      id: 'recent',
      title: 'Recent Viewed',
      icon: 'time-outline' as const,
      onPress: () => router.push('/popular?section=recommended'),
    },
    {
      id: 'messages',
      title: 'Messages',
      icon: 'chatbubble-ellipses-outline' as const,
      onPress: () => router.push('/messages'),
    },
    {
      id: 'about',
      title: 'About',
      icon: 'information-circle-outline' as const,
      onPress: () =>
        Alert.alert(
          'About Housely',
          'Housely v1.0.0 — Modern Real Estate & House Rental Experience.'
        ),
    },
  ];

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <StatusBar style="dark" />

      {/* Top Bar */}
      <View style={styles.header}>
        <View style={styles.headerSpacer} />
        <Text style={styles.headerTitle}>Profile</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Centered Avatar + Name + Email */}
        <View style={styles.profileBlock}>
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => router.push('/edit-profile')}
            style={styles.avatarWrap}
          >
            <Image source={{ uri: userProfile.avatar }} style={styles.avatar} />
            <View style={styles.cameraBadge}>
              <Ionicons name="camera" size={14} color={Colors.white} />
            </View>
          </TouchableOpacity>
          <Text style={styles.userName}>{userProfile.name}</Text>
          <Text style={styles.userEmail}>{userProfile.email}</Text>
        </View>

        <View style={styles.divider} />

        {/* Menu List */}
        <View style={styles.menuList}>
          {menuItems.map((item) => (
            <TouchableOpacity
              key={item.id}
              activeOpacity={0.7}
              onPress={item.onPress}
              style={styles.menuRow}
            >
              <View style={styles.menuLeft}>
                <Ionicons name={item.icon} size={22} color={Colors.neutral800} />
                <Text style={styles.menuTitle}>{item.title}</Text>
              </View>
              <View style={styles.menuRight}>
                {item.badge && (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{item.badge}</Text>
                  </View>
                )}
                <Ionicons name="chevron-forward" size={20} color={Colors.neutral800} />
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Sign Out */}
        <TouchableOpacity
          activeOpacity={0.75}
          onPress={handleLogout}
          style={styles.signOutBtn}
        >
          <Text style={styles.signOutText}>Sign Out</Text>
        </TouchableOpacity>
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
    paddingBottom: 12,
  },
  headerSpacer: {
    width: 32,
  },
  headerTitle: {
    fontSize: 16,
    fontFamily: Typography.semiBold,
    color: Colors.neutral800,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  profileBlock: {
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 28,
  },
  avatarWrap: {
    position: 'relative',
    marginBottom: 16,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: Colors.neutral200,
  },
  cameraBadge: {
    position: 'absolute',
    right: 2,
    bottom: 2,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: Colors.primary,
    borderWidth: 2,
    borderColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userName: {
    fontSize: 16,
    fontFamily: Typography.semiBold,
    color: Colors.neutral800,
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 13,
    fontFamily: Typography.regular,
    color: Colors.neutral400,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.borderLight,
    marginBottom: 16,
  },
  menuList: {
    gap: 4,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
  },
  menuLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  menuTitle: {
    fontSize: 14,
    fontFamily: Typography.medium,
    color: Colors.neutral800,
  },
  menuRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  badge: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  badgeText: {
    fontSize: 11,
    fontFamily: Typography.bold,
    color: Colors.primaryDark,
  },
  signOutBtn: {
    marginTop: 32,
    alignSelf: 'center',
    paddingVertical: 10,
    paddingHorizontal: 24,
  },
  signOutText: {
    fontSize: 15,
    fontFamily: Typography.semiBold,
    color: Colors.error,
  },
});
