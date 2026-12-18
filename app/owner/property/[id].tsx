import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Colors from '../../../constants/Colors';
import Typography from '../../../constants/Typography';
import { AppButton } from '../../../components/AppButton';
import { useApp } from '../../../context/AppContext';
import { ApiError } from '../../../services/api';

export default function OwnerPropertyDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const {
    ownerProperties,
    properties,
    ownerBookings,
    updateProperty,
    deleteProperty,
    withLoader,
  } = useApp();

  const property = useMemo(
    () =>
      ownerProperties.find((p) => p.id === id) || properties.find((p) => p.id === id),
    [id, ownerProperties, properties]
  );

  const [selectedPhotoIdx, setSelectedPhotoIdx] = useState(0);

  const propertyBookings = useMemo(
    () => ownerBookings.filter((b) => b.propertyId === id),
    [ownerBookings, id]
  );

  if (!property) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.missingWrap}>
          <Ionicons name="home-outline" size={44} color={Colors.neutral400} />
          <Text style={styles.missingTitle}>Listing Not Found</Text>
          <Text style={styles.missingSub}>
            This property listing may have been removed or is unavailable.
          </Text>
          <AppButton
            title="Back to Owner Dashboard"
            onPress={() => router.replace('/owner/dashboard')}
          />
        </View>
      </SafeAreaView>
    );
  }

  const gallery =
    property.gallery && property.gallery.length > 0 ? property.gallery : [property.imageUrl];
  const activePhoto = gallery[selectedPhotoIdx] || property.imageUrl;
  const isRented = (property.status || 'For Rent').toLowerCase() === 'rented';

  const handleToggleStatus = async () => {
    const nextStatus = isRented ? 'For Rent' : 'Rented';
    try {
      await withLoader(
        () => updateProperty(property.id, { status: nextStatus }),
        `Updating status to ${nextStatus}...`
      );
      Alert.alert('Status Updated', `Listing is now marked as "${nextStatus}".`);
    } catch (error) {
      const msg = error instanceof ApiError ? error.message : 'Failed to update listing status.';
      Alert.alert('Update Failed', msg);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Property Listing',
      `Are you sure you want to permanently remove "${property.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await withLoader(() => deleteProperty(property.id), 'Removing property...');
              router.replace('/owner/dashboard');
            } catch (error) {
              const msg = error instanceof ApiError ? error.message : 'Could not delete property.';
              Alert.alert('Delete Failed', msg);
            }
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.topBar}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/owner/dashboard'))}
        >
          <Ionicons name="arrow-back" size={22} color={Colors.neutral800} />
        </TouchableOpacity>
        <Text style={styles.topTitle}>Owner Property Details</Text>
        <TouchableOpacity
          style={styles.editTopBtn}
          onPress={() =>
            router.push({
              pathname: '/owner/post-property',
              params: { editId: property.id },
            })
          }
        >
          <Ionicons name="create-outline" size={20} color={Colors.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.heroWrap}>
          <Image source={{ uri: activePhoto }} style={styles.heroImage} />
          <View
            style={[
              styles.heroStatusPill,
              isRented ? styles.statusRented : styles.statusAvailable,
            ]}
          >
            <Text
              style={[
                styles.heroStatusText,
                isRented ? styles.statusTextRented : styles.statusTextAvailable,
              ]}
            >
              {property.status || 'For Rent'}
            </Text>
          </View>
        </View>

        {gallery.length > 1 ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.thumbStrip}>
            {gallery.map((uri, idx) => (
              <TouchableOpacity
                key={`${uri}-${idx}`}
                style={[styles.thumbWrap, selectedPhotoIdx === idx && styles.thumbActive]}
                onPress={() => setSelectedPhotoIdx(idx)}
              >
                <Image source={{ uri }} style={styles.thumbImg} />
              </TouchableOpacity>
            ))}
          </ScrollView>
        ) : null}

        <View style={styles.titleSection}>
          <View style={styles.categoryRow}>
            <View style={styles.categoryPill}>
              <Text style={styles.categoryPillText}>{property.category}</Text>
            </View>
            <View style={styles.ratingRow}>
              <Ionicons name="star" size={15} color={Colors.promoAccent} />
              <Text style={styles.ratingText}>
                {property.rating.toFixed(1)} ({property.reviewsCount} reviews)
              </Text>
            </View>
          </View>

          <Text style={styles.title}>{property.name}</Text>
          <View style={styles.locationRow}>
            <Ionicons name="location-outline" size={16} color={Colors.mutedText} />
            <Text style={styles.locationText}>
              {property.location} • {property.city}
            </Text>
          </View>

          <Text style={styles.price}>
            ${property.price.toLocaleString()}
            <Text style={styles.period}>/{property.period || 'month'}</Text>
          </Text>
        </View>

        <View style={styles.specGrid}>
          <View style={styles.specBox}>
            <Ionicons name="bed-outline" size={20} color={Colors.primary} />
            <Text style={styles.specVal}>{property.bedrooms} Beds</Text>
          </View>
          <View style={styles.specBox}>
            <Ionicons name="water-outline" size={20} color={Colors.primary} />
            <Text style={styles.specVal}>{property.bathrooms} Baths</Text>
          </View>
          <View style={styles.specBox}>
            <Ionicons name="resize-outline" size={20} color={Colors.primary} />
            <Text style={styles.specVal}>{property.area} sqft</Text>
          </View>
          <View style={styles.specBox}>
            <Ionicons name="car-outline" size={20} color={Colors.primary} />
            <Text style={styles.specVal}>{property.parking || '1 Car'}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Listing Management</Text>
          <View style={styles.actionRow}>
            <AppButton
              title={isRented ? 'Mark For Rent' : 'Mark as Rented'}
              variant="outline"
              size="small"
              onPress={handleToggleStatus}
              style={styles.flexBtn}
            />
            <AppButton
              title="Preview as Renter"
              variant="secondary"
              size="small"
              onPress={() =>
                router.push({ pathname: '/property/[id]', params: { id: property.id } })
              }
              style={styles.flexBtn}
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Description</Text>
          <Text style={styles.description}>{property.description}</Text>
        </View>

        {property.facilities && property.facilities.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Facilities</Text>
            <View style={styles.facilityWrap}>
              {property.facilities.map((fac) => (
                <View key={fac} style={styles.facilityChip}>
                  <Ionicons name="checkmark-circle" size={14} color={Colors.primary} />
                  <Text style={styles.facilityText}>{fac}</Text>
                </View>
              ))}
            </View>
          </View>
        ) : null}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Renter Bookings ({propertyBookings.length})
          </Text>
          {propertyBookings.length === 0 ? (
            <View style={styles.noBookingsCard}>
              <Text style={styles.noBookingsText}>
                No bookings recorded for this listing yet.
              </Text>
            </View>
          ) : (
            propertyBookings.map((b) => (
              <View key={b.id} style={styles.bookingRowCard}>
                <View style={styles.bookingRowTop}>
                  <Text style={styles.bookingDates}>{b.dateRange}</Text>
                  <Text style={styles.bookingBadge}>{b.badgeLabel}</Text>
                </View>
                <Text style={styles.bookingMeta}>
                  {b.months} months • Total ${b.totalPrice.toLocaleString()} ({b.paymentLabel})
                </Text>
              </View>
            ))
          )}
        </View>

        <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
          <Ionicons name="trash-outline" size={18} color={Colors.error} />
          <Text style={styles.deleteBtnText}>Delete Property Listing</Text>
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
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.neutral200,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.neutral200,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topTitle: {
    fontFamily: Typography.bold,
    fontSize: 16,
    color: Colors.neutral800,
  },
  editTopBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  heroWrap: {
    position: 'relative',
    borderRadius: 18,
    overflow: 'hidden',
    marginBottom: 12,
  },
  heroImage: {
    width: '100%',
    height: 220,
    backgroundColor: Colors.neutral200,
  },
  heroStatusPill: {
    position: 'absolute',
    top: 12,
    right: 12,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  statusAvailable: {
    backgroundColor: Colors.successLight,
  },
  statusRented: {
    backgroundColor: Colors.warningLight,
  },
  heroStatusText: {
    fontFamily: Typography.semiBold,
    fontSize: 12,
  },
  statusTextAvailable: {
    color: Colors.successDark,
  },
  statusTextRented: {
    color: '#B54708',
  },
  thumbStrip: {
    marginBottom: 16,
  },
  thumbWrap: {
    marginRight: 10,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: 'transparent',
    overflow: 'hidden',
  },
  thumbActive: {
    borderColor: Colors.primary,
  },
  thumbImg: {
    width: 68,
    height: 52,
    backgroundColor: Colors.neutral200,
  },
  titleSection: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.neutral200,
    marginBottom: 14,
  },
  categoryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  categoryPill: {
    backgroundColor: Colors.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  categoryPillText: {
    fontFamily: Typography.semiBold,
    fontSize: 12,
    color: Colors.primary,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingText: {
    fontFamily: Typography.medium,
    fontSize: 12,
    color: Colors.secondaryText,
  },
  title: {
    fontFamily: Typography.bold,
    fontSize: 20,
    color: Colors.neutral800,
    marginBottom: 6,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 10,
  },
  locationText: {
    flex: 1,
    fontFamily: Typography.regular,
    fontSize: 13,
    color: Colors.mutedText,
  },
  price: {
    fontFamily: Typography.bold,
    fontSize: 22,
    color: Colors.primary,
  },
  period: {
    fontFamily: Typography.regular,
    fontSize: 14,
    color: Colors.mutedText,
  },
  specGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 16,
  },
  specBox: {
    width: '48%',
    backgroundColor: Colors.white,
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: Colors.neutral200,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  specVal: {
    fontFamily: Typography.semiBold,
    fontSize: 13,
    color: Colors.neutral800,
  },
  section: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.neutral200,
    marginBottom: 14,
  },
  sectionTitle: {
    fontFamily: Typography.bold,
    fontSize: 15,
    color: Colors.neutral800,
    marginBottom: 10,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
  },
  flexBtn: {
    flex: 1,
  },
  description: {
    fontFamily: Typography.regular,
    fontSize: 14,
    lineHeight: 21,
    color: Colors.secondaryText,
  },
  facilityWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  facilityChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  facilityText: {
    fontFamily: Typography.medium,
    fontSize: 12,
    color: Colors.primaryDark,
  },
  noBookingsCard: {
    paddingVertical: 10,
  },
  noBookingsText: {
    fontFamily: Typography.regular,
    fontSize: 13,
    color: Colors.mutedText,
  },
  bookingRowCard: {
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
    paddingTop: 10,
    marginTop: 8,
  },
  bookingRowTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 3,
  },
  bookingDates: {
    fontFamily: Typography.semiBold,
    fontSize: 13,
    color: Colors.neutral800,
  },
  bookingBadge: {
    fontFamily: Typography.semiBold,
    fontSize: 12,
    color: Colors.primary,
  },
  bookingMeta: {
    fontFamily: Typography.regular,
    fontSize: 12,
    color: Colors.mutedText,
  },
  deleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.errorLight,
    paddingVertical: 14,
    borderRadius: 14,
    marginTop: 4,
  },
  deleteBtnText: {
    fontFamily: Typography.semiBold,
    fontSize: 14,
    color: Colors.error,
  },
  missingWrap: {
    flex: 1,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  missingTitle: {
    fontFamily: Typography.bold,
    fontSize: 20,
    color: Colors.neutral800,
  },
  missingSub: {
    fontFamily: Typography.regular,
    fontSize: 14,
    color: Colors.mutedText,
    textAlign: 'center',
    marginBottom: 10,
  },
});
