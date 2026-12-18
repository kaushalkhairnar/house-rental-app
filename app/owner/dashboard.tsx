import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  RefreshControl,
} from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Colors from '../../constants/Colors';
import Typography from '../../constants/Typography';
import { AppButton } from '../../components/AppButton';
import { useApp } from '../../context/AppContext';

export default function OwnerDashboardScreen() {
  const {
    userProfile,
    ownerProperties,
    ownerBookings,
    refreshData,
    signOut,
    withLoader,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'properties' | 'bookings'>('properties');
  const [refreshing, setRefreshing] = useState(false);

  const isOwner = userProfile.role === 'owner';

  const stats = useMemo(() => {
    const availableCount = ownerProperties.filter(
      (p) => (p.status || 'For Rent').toLowerCase() !== 'rented'
    ).length;
    const totalRentPotential = ownerProperties.reduce((sum, p) => sum + (Number(p.price) || 0), 0);
    return {
      total: ownerProperties.length,
      available: availableCount,
      bookings: ownerBookings.length,
      monthlyPotential: totalRentPotential,
    };
  }, [ownerProperties, ownerBookings]);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await refreshData();
    } finally {
      setRefreshing(false);
    }
  };

  const handleSignOut = () => {
    Alert.alert('Sign Out', 'Do you want to sign out of your Property Owner account?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: async () => {
          await withLoader(() => {
            signOut();
          }, 'Signing out...');
          router.replace('/owner/login');
        },
      },
    ]);
  };

  if (!isOwner) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.gateContainer}>
          <View style={styles.gateIcon}>
            <Ionicons name="business-outline" size={38} color={Colors.primary} />
          </View>
          <Text style={styles.gateTitle}>Property Owner Portal</Text>
          <Text style={styles.gateSubtitle}>
            Sign in or register an Owner account to post properties for rent and manage renter bookings.
          </Text>
          <AppButton
            title="Owner Sign In"
            onPress={() => router.replace('/owner/login')}
            style={styles.gateBtn}
          />
          <AppButton
            title="Register as Property Owner"
            variant="outline"
            onPress={() => router.replace('/owner/signup')}
            style={styles.gateBtn}
          />
          <TouchableOpacity
            style={styles.backToRenterBtn}
            onPress={() => router.replace('/(tabs)/home')}
          >
            <Text style={styles.backToRenterText}>Back to Renter Home</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.ownerBadge}>
            <Ionicons name="shield-checkmark" size={13} color={Colors.primary} />
            <Text style={styles.ownerBadgeText}>Owner Portal</Text>
          </View>
          <Text style={styles.headerTitle} numberOfLines={1}>
            Hi, {userProfile.name}
          </Text>
          <Text style={styles.headerSub} numberOfLines={1}>
            {userProfile.email}
          </Text>
        </View>

        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.iconBtn}
            onPress={() => router.replace('/(tabs)/home')}
            accessibilityLabel="Browse Renter Feed"
          >
            <Ionicons name="compass-outline" size={20} color={Colors.primaryText} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.iconBtn}
            onPress={handleSignOut}
            accessibilityLabel="Sign Out"
          >
            <Ionicons name="log-out-outline" size={20} color={Colors.error} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={Colors.primary}
          />
        }
      >
        <View style={styles.statsGrid}>
          <View style={[styles.statCard, styles.statCardPrimary]}>
            <Text style={styles.statValueLight}>{stats.total}</Text>
            <Text style={styles.statLabelLight}>Listed Properties</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{stats.available}</Text>
            <Text style={styles.statLabel}>Available Now</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{stats.bookings}</Text>
            <Text style={styles.statLabel}>Renter Bookings</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>${stats.monthlyPotential.toLocaleString()}</Text>
            <Text style={styles.statLabel}>Monthly Value</Text>
          </View>
        </View>

        <AppButton
          title="Post New Property for Rent"
          onPress={() => router.push('/owner/post-property')}
          icon={<Ionicons name="add-circle-outline" size={20} color={Colors.white} />}
          style={styles.postBtn}
        />

        <View style={styles.tabRow}>
          <TouchableOpacity
            style={[styles.tabBtn, activeTab === 'properties' && styles.tabBtnActive]}
            onPress={() => setActiveTab('properties')}
          >
            <Text style={[styles.tabText, activeTab === 'properties' && styles.tabTextActive]}>
              My Properties ({ownerProperties.length})
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tabBtn, activeTab === 'bookings' && styles.tabBtnActive]}
            onPress={() => setActiveTab('bookings')}
          >
            <Text style={[styles.tabText, activeTab === 'bookings' && styles.tabTextActive]}>
              Bookings ({ownerBookings.length})
            </Text>
          </TouchableOpacity>
        </View>

        {activeTab === 'properties' ? (
          ownerProperties.length === 0 ? (
            <View style={styles.emptyCard}>
              <Ionicons name="home-outline" size={40} color={Colors.neutral400} />
              <Text style={styles.emptyTitle}>No properties posted yet</Text>
              <Text style={styles.emptySub}>
                Add your house, apartment, villa, or studio so renters can discover and book it.
              </Text>
              <AppButton
                title="Add First Property"
                size="small"
                onPress={() => router.push('/owner/post-property')}
                style={styles.emptyBtn}
              />
            </View>
          ) : (
            ownerProperties.map((item) => {
              const isRented = (item.status || 'For Rent').toLowerCase() === 'rented';
              return (
                <TouchableOpacity
                  key={item.id}
                  style={styles.propertyCard}
                  activeOpacity={0.9}
                  onPress={() =>
                    router.push({ pathname: '/owner/property/[id]', params: { id: item.id } })
                  }
                >
                  <Image source={{ uri: item.imageUrl }} style={styles.propertyImg} />
                  <View style={styles.propertyBody}>
                    <View style={styles.badgeRow}>
                      <View style={styles.categoryChip}>
                        <Text style={styles.categoryChipText}>{item.category}</Text>
                      </View>
                      <View
                        style={[
                          styles.statusChip,
                          isRented ? styles.statusChipRented : styles.statusChipAvailable,
                        ]}
                      >
                        <Text
                          style={[
                            styles.statusChipText,
                            isRented ? styles.statusTextRented : styles.statusTextAvailable,
                          ]}
                        >
                          {item.status || 'For Rent'}
                        </Text>
                      </View>
                    </View>

                    <Text style={styles.propertyName} numberOfLines={1}>
                      {item.name}
                    </Text>
                    <View style={styles.locationRow}>
                      <Ionicons name="location-outline" size={14} color={Colors.mutedText} />
                      <Text style={styles.propertyLocation} numberOfLines={1}>
                        {item.location}
                      </Text>
                    </View>

                    <View style={styles.specRow}>
                      <Text style={styles.specText}>{item.bedrooms} Beds</Text>
                      <Text style={styles.specDot}>•</Text>
                      <Text style={styles.specText}>{item.bathrooms} Baths</Text>
                      <Text style={styles.specDot}>•</Text>
                      <Text style={styles.specText}>{item.area} sqft</Text>
                    </View>

                    <View style={styles.cardFooter}>
                      <Text style={styles.priceText}>
                        ${item.price.toLocaleString()}
                        <Text style={styles.periodText}>/{item.period || 'month'}</Text>
                      </Text>
                      <View style={styles.cardActions}>
                        <TouchableOpacity
                          style={styles.editMiniBtn}
                          onPress={() =>
                            router.push({
                              pathname: '/owner/post-property',
                              params: { editId: item.id },
                            })
                          }
                        >
                          <Ionicons name="create-outline" size={16} color={Colors.primary} />
                          <Text style={styles.editMiniText}>Edit</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={styles.viewMiniBtn}
                          onPress={() =>
                            router.push({
                              pathname: '/owner/property/[id]',
                              params: { id: item.id },
                            })
                          }
                        >
                          <Text style={styles.viewMiniText}>Details</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })
          )
        ) : ownerBookings.length === 0 ? (
          <View style={styles.emptyCard}>
            <Ionicons name="calendar-outline" size={40} color={Colors.neutral400} />
            <Text style={styles.emptyTitle}>No renter bookings yet</Text>
            <Text style={styles.emptySub}>
              When renters book one of your listed properties, their reservation details will appear here.
            </Text>
          </View>
        ) : (
          ownerBookings.map((booking) => (
            <TouchableOpacity
              key={booking.id}
              style={styles.bookingCard}
              activeOpacity={0.85}
              onPress={() =>
                router.push({
                  pathname: '/owner/property/[id]',
                  params: { id: booking.propertyId },
                })
              }
            >
              <Image source={{ uri: booking.imageUrl }} style={styles.bookingThumb} />
              <View style={styles.bookingInfo}>
                <View style={styles.bookingTop}>
                  <Text style={styles.bookingTitle} numberOfLines={1}>
                    {booking.propertyName}
                  </Text>
                  <View style={styles.bookingBadge}>
                    <Text style={styles.bookingBadgeText}>{booking.badgeLabel}</Text>
                  </View>
                </View>
                <Text style={styles.bookingLocation} numberOfLines={1}>
                  {booking.location}
                </Text>
                <Text style={styles.bookingDates}>
                  {booking.dateRange} ({booking.months} mo)
                </Text>
                <View style={styles.bookingBottom}>
                  <Text style={styles.bookingPrice}>
                    Total: ${booking.totalPrice.toLocaleString()}
                  </Text>
                  <Text style={styles.bookingPayment}>{booking.paymentLabel}</Text>
                </View>
              </View>
            </TouchableOpacity>
          ))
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
    paddingHorizontal: 20,
    paddingVertical: 14,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.neutral200,
  },
  headerLeft: {
    flex: 1,
    marginRight: 12,
  },
  ownerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 4,
    backgroundColor: Colors.primaryLight,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    marginBottom: 4,
  },
  ownerBadgeText: {
    fontFamily: Typography.semiBold,
    fontSize: 11,
    color: Colors.primary,
  },
  headerTitle: {
    fontFamily: Typography.bold,
    fontSize: 20,
    color: Colors.neutral800,
  },
  headerSub: {
    fontFamily: Typography.regular,
    fontSize: 12,
    color: Colors.mutedText,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.neutral200,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 16,
  },
  statCard: {
    width: '48%',
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.neutral200,
  },
  statCardPrimary: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  statValueLight: {
    fontFamily: Typography.bold,
    fontSize: 22,
    color: Colors.white,
  },
  statLabelLight: {
    fontFamily: Typography.medium,
    fontSize: 12,
    color: Colors.primaryLight,
    marginTop: 4,
  },
  statValue: {
    fontFamily: Typography.bold,
    fontSize: 20,
    color: Colors.neutral800,
  },
  statLabel: {
    fontFamily: Typography.medium,
    fontSize: 12,
    color: Colors.mutedText,
    marginTop: 4,
  },
  postBtn: {
    marginBottom: 20,
  },
  tabRow: {
    flexDirection: 'row',
    backgroundColor: Colors.borderLight,
    borderRadius: 12,
    padding: 4,
    marginBottom: 16,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  tabBtnActive: {
    backgroundColor: Colors.white,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 2,
  },
  tabText: {
    fontFamily: Typography.medium,
    fontSize: 13,
    color: Colors.mutedText,
  },
  tabTextActive: {
    fontFamily: Typography.semiBold,
    color: Colors.primary,
  },
  propertyCard: {
    backgroundColor: Colors.white,
    borderRadius: 18,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.neutral200,
    marginBottom: 16,
  },
  propertyImg: {
    width: '100%',
    height: 170,
    backgroundColor: Colors.neutral200,
  },
  propertyBody: {
    padding: 14,
  },
  badgeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  categoryChip: {
    backgroundColor: Colors.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  categoryChipText: {
    fontFamily: Typography.semiBold,
    fontSize: 11,
    color: Colors.primary,
  },
  statusChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  statusChipAvailable: {
    backgroundColor: Colors.successLight,
  },
  statusChipRented: {
    backgroundColor: Colors.warningLight,
  },
  statusChipText: {
    fontFamily: Typography.semiBold,
    fontSize: 11,
  },
  statusTextAvailable: {
    color: Colors.successDark,
  },
  statusTextRented: {
    color: '#B54708',
  },
  propertyName: {
    fontFamily: Typography.bold,
    fontSize: 16,
    color: Colors.neutral800,
    marginBottom: 4,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 8,
  },
  propertyLocation: {
    flex: 1,
    fontFamily: Typography.regular,
    fontSize: 13,
    color: Colors.mutedText,
  },
  specRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 12,
  },
  specText: {
    fontFamily: Typography.medium,
    fontSize: 12,
    color: Colors.secondaryText,
  },
  specDot: {
    color: Colors.neutral400,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
    paddingTop: 12,
  },
  priceText: {
    fontFamily: Typography.bold,
    fontSize: 17,
    color: Colors.primary,
  },
  periodText: {
    fontFamily: Typography.regular,
    fontSize: 12,
    color: Colors.mutedText,
  },
  cardActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  editMiniBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    backgroundColor: Colors.primaryLight,
  },
  editMiniText: {
    fontFamily: Typography.semiBold,
    fontSize: 12,
    color: Colors.primary,
  },
  viewMiniBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    backgroundColor: Colors.primary,
  },
  viewMiniText: {
    fontFamily: Typography.semiBold,
    fontSize: 12,
    color: Colors.white,
  },
  bookingCard: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: Colors.neutral200,
    marginBottom: 12,
    gap: 12,
  },
  bookingThumb: {
    width: 78,
    height: 78,
    borderRadius: 12,
    backgroundColor: Colors.neutral200,
  },
  bookingInfo: {
    flex: 1,
  },
  bookingTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 2,
  },
  bookingTitle: {
    flex: 1,
    fontFamily: Typography.semiBold,
    fontSize: 14,
    color: Colors.neutral800,
  },
  bookingBadge: {
    backgroundColor: Colors.primaryLight,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  bookingBadgeText: {
    fontFamily: Typography.semiBold,
    fontSize: 11,
    color: Colors.primary,
  },
  bookingLocation: {
    fontFamily: Typography.regular,
    fontSize: 12,
    color: Colors.mutedText,
    marginBottom: 4,
  },
  bookingDates: {
    fontFamily: Typography.medium,
    fontSize: 12,
    color: Colors.primaryText,
    marginBottom: 6,
  },
  bookingBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  bookingPrice: {
    fontFamily: Typography.bold,
    fontSize: 13,
    color: Colors.primary,
  },
  bookingPayment: {
    fontFamily: Typography.regular,
    fontSize: 12,
    color: Colors.mutedText,
  },
  emptyCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 28,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.neutral200,
  },
  emptyTitle: {
    fontFamily: Typography.semiBold,
    fontSize: 16,
    color: Colors.neutral800,
    marginTop: 12,
    marginBottom: 6,
  },
  emptySub: {
    fontFamily: Typography.regular,
    fontSize: 13,
    color: Colors.mutedText,
    textAlign: 'center',
    lineHeight: 19,
  },
  emptyBtn: {
    marginTop: 16,
  },
  gateContainer: {
    flex: 1,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.white,
  },
  gateIcon: {
    width: 76,
    height: 76,
    borderRadius: 24,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  gateTitle: {
    fontFamily: Typography.bold,
    fontSize: 22,
    color: Colors.neutral800,
    marginBottom: 8,
  },
  gateSubtitle: {
    fontFamily: Typography.regular,
    fontSize: 14,
    lineHeight: 20,
    color: Colors.mutedText,
    textAlign: 'center',
    marginBottom: 24,
  },
  gateBtn: {
    width: '100%',
    marginBottom: 12,
  },
  backToRenterBtn: {
    marginTop: 8,
    paddingVertical: 10,
  },
  backToRenterText: {
    fontFamily: Typography.medium,
    fontSize: 14,
    color: Colors.secondaryText,
  },
});
