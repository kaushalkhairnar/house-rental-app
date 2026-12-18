import React, { useState, useMemo } from 'react';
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
import AppButton from '../../components/AppButton';

type BookingTab = 'upcoming' | 'completed' | 'cancelled';

const TABS: { key: BookingTab; label: string }[] = [
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'completed', label: 'Completed' },
  { key: 'cancelled', label: 'Cancelled' },
];

export default function BookingsScreen() {
  const router = useRouter();
  const { bookings, completePayment, cancelBooking, withLoader } = useApp();
  const [activeTab, setActiveTab] = useState<BookingTab>('upcoming');

  const filteredBookings = useMemo(
    () => bookings.filter((b) => b.status === activeTab),
    [bookings, activeTab]
  );

  const handleCallAgent = (phone: string, propertyName: string) => {
    Alert.alert('Call Agent', `Calling agent (${phone}) regarding ${propertyName}`);
  };

  const handleUpcomingPress = (bookingId: string, badgeLabel: string, name: string) => {
    if (badgeLabel === 'Waiting payment') {
      Alert.alert(
        'Payment Pending',
        `Complete payment for "${name}" or cancel this booking?`,
        [
          { text: 'Keep Waiting', style: 'cancel' },
          {
            text: 'Cancel Booking',
            style: 'destructive',
            onPress: () =>
              withLoader(() => cancelBooking(bookingId), 'Cancelling booking...', 450),
          },
          {
            text: 'Pay Now',
            onPress: () =>
              withLoader(() => completePayment(bookingId), 'Completing payment...', 500),
          },
        ]
      );
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <StatusBar style="dark" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => router.replace('/(tabs)/home')}
          style={styles.backBtn}
        >
          <Ionicons name="arrow-back" size={22} color={Colors.neutral800} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Booking</Text>
        <View style={styles.backBtn} />
      </View>

      {/* 3-Segment Tab Bar */}
      <View style={styles.segmentTrack}>
        {TABS.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <TouchableOpacity
              key={tab.key}
              activeOpacity={0.8}
              onPress={() => setActiveTab(tab.key)}
              style={[styles.segmentBtn, isActive && styles.segmentBtnActive]}
            >
              <Text style={[styles.segmentText, isActive && styles.segmentTextActive]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {filteredBookings.length > 0 ? (
          filteredBookings.map((item) => {
            const isWaiting = item.badgeLabel === 'Waiting payment';
            const isCheckin = item.badgeLabel === 'Checkin';

            return (
              <View key={item.id} style={styles.bookingBlock}>
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() =>
                    item.status === 'upcoming'
                      ? handleUpcomingPress(item.id, item.badgeLabel, item.propertyName)
                      : router.push(`/property/${item.propertyId}`)
                  }
                  style={styles.bookingCardRow}
                >
                  <Image source={{ uri: item.imageUrl }} style={styles.thumb} />
                  <View style={styles.cardBody}>
                    <Text style={styles.propertyTitle} numberOfLines={1}>
                      {item.propertyName}
                    </Text>
                    <View style={styles.locRow}>
                      <Ionicons name="location-outline" size={14} color={Colors.neutral400} />
                      <Text style={styles.locText} numberOfLines={1}>
                        {item.location}
                      </Text>
                    </View>
                    <View style={styles.bottomRow}>
                      <Text style={styles.dateText}>{item.dateRange}</Text>
                      {item.status === 'upcoming' && (
                        <View
                          style={[
                            styles.statusBadge,
                            isWaiting && styles.waitingBadge,
                            isCheckin && styles.checkinBadge,
                          ]}
                        >
                          <Text
                            style={[
                              styles.statusText,
                              isWaiting && styles.waitingText,
                              isCheckin && styles.checkinText,
                            ]}
                          >
                            {item.badgeLabel}
                          </Text>
                        </View>
                      )}
                    </View>
                  </View>
                </TouchableOpacity>

                {/* Completed Actions: Write Review + Call Agent */}
                {item.status === 'completed' && (
                  <>
                    <TouchableOpacity
                      activeOpacity={0.75}
                      onPress={() =>
                        router.push(`/review/${item.id}?propertyId=${item.propertyId}`)
                      }
                      style={styles.actionRow}
                    >
                      <Ionicons name="create-outline" size={20} color={Colors.primaryDark} />
                      <Text style={styles.actionText}>
                        {item.hasReviewed ? 'Review submitted (Edit)' : 'Write review'}
                      </Text>
                      <Ionicons name="chevron-forward" size={18} color={Colors.neutral400} />
                    </TouchableOpacity>
                    <TouchableOpacity
                      activeOpacity={0.75}
                      onPress={() => handleCallAgent(item.agentPhone, item.propertyName)}
                      style={styles.actionRow}
                    >
                      <Ionicons name="call-outline" size={20} color={Colors.primaryDark} />
                      <Text style={styles.actionText}>Call Agent</Text>
                      <Ionicons name="chevron-forward" size={18} color={Colors.neutral400} />
                    </TouchableOpacity>
                  </>
                )}

                {/* Cancelled Action: Call Agent */}
                {item.status === 'cancelled' && (
                  <TouchableOpacity
                    activeOpacity={0.75}
                    onPress={() => handleCallAgent(item.agentPhone, item.propertyName)}
                    style={styles.actionRow}
                  >
                    <Ionicons name="call-outline" size={20} color={Colors.primaryDark} />
                    <Text style={styles.actionText}>Call Agent</Text>
                    <Ionicons name="chevron-forward" size={18} color={Colors.neutral400} />
                  </TouchableOpacity>
                )}
              </View>
            );
          })
        ) : (
          /* Empty State */
          <View style={styles.emptyState}>
            <View style={styles.emptyIllustration}>
              <Text style={styles.oppsBadge}>Opps!!</Text>
              <Ionicons name="document-text-outline" size={56} color={Colors.primary} />
            </View>
            <Text style={styles.emptyTitle}>You have no {activeTab} booking</Text>
            <Text style={styles.emptySubtitle}>
              are you looking for a completed or cancelled booking ?
            </Text>
            <AppButton
              title="Explore Properties"
              size="medium"
              onPress={() => router.push('/(tabs)/home')}
              style={styles.exploreBtn}
            />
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
    paddingBottom: 16,
  },
  backBtn: {
    width: 32,
    height: 32,
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 16,
    fontFamily: Typography.semiBold,
    color: Colors.neutral800,
  },
  segmentTrack: {
    marginHorizontal: 24,
    backgroundColor: Colors.neutral200,
    borderRadius: 8,
    padding: 5,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  segmentBtn: {
    flex: 1,
    height: 34,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentBtnActive: {
    backgroundColor: Colors.primary,
  },
  segmentText: {
    fontSize: 13,
    fontFamily: Typography.regular,
    color: Colors.neutral400,
  },
  segmentTextActive: {
    color: Colors.white,
    fontFamily: Typography.medium,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 32,
  },
  bookingBlock: {
    marginBottom: 8,
  },
  bookingCardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  thumb: {
    width: 80,
    height: 62,
    borderRadius: 6,
    backgroundColor: Colors.neutral200,
  },
  cardBody: {
    flex: 1,
    gap: 4,
  },
  propertyTitle: {
    fontSize: 14,
    fontFamily: Typography.semiBold,
    color: Colors.neutral800,
  },
  locRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  locText: {
    flex: 1,
    fontSize: 11,
    fontFamily: Typography.regular,
    color: Colors.neutral400,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  dateText: {
    fontSize: 11,
    fontFamily: Typography.medium,
    color: Colors.neutral400,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  waitingBadge: {
    backgroundColor: Colors.errorLight,
  },
  waitingText: {
    color: Colors.errorText,
  },
  checkinBadge: {
    backgroundColor: Colors.successLight,
  },
  checkinText: {
    color: Colors.successDark,
  },
  statusText: {
    fontSize: 10,
    fontFamily: Typography.medium,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  actionText: {
    flex: 1,
    fontSize: 13,
    fontFamily: Typography.medium,
    color: Colors.neutral800,
  },
  emptyState: {
    alignItems: 'center',
    paddingTop: 64,
    paddingHorizontal: 20,
  },
  emptyIllustration: {
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
    position: 'relative',
  },
  oppsBadge: {
    position: 'absolute',
    top: 16,
    fontSize: 16,
    fontFamily: Typography.extraBold,
    color: Colors.primary,
  },
  emptyTitle: {
    fontSize: 18,
    fontFamily: Typography.semiBold,
    color: Colors.neutral800,
    textAlign: 'center',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 13,
    fontFamily: Typography.regular,
    color: Colors.neutral400,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
  },
  exploreBtn: {
    paddingHorizontal: 28,
  },
});
