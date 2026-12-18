import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Modal,
  Alert,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import Colors from '../../constants/Colors';
import Typography from '../../constants/Typography';
import { LOCATIONS } from '../../constants/DummyData';
import { useApp } from '../../context/AppContext';

export default function HomeScreen() {
  const router = useRouter();
  const {
    properties,
    selectedLocation,
    setSelectedLocation,
    favoriteIds,
    toggleFavorite,
    unreadNotificationCount,
    withLoader,
    refreshData,
  } = useApp();

  const [showLocationPicker, setShowLocationPicker] = useState(false);

  const recommendedProperties = useMemo(
    () => properties.filter((p) => p.isFeatured),
    [properties]
  );

  const nearbyProperties = useMemo(() => properties.slice(0, 6), [properties]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <StatusBar style="dark" />

      {/* Top Header: Location Selector + Notification Bell + Chat */}
      <View style={styles.topHeader}>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => setShowLocationPicker(true)}
          style={styles.locationBlock}
        >
          <View style={styles.locationLabelRow}>
            <Text style={styles.locationLabel}>Location</Text>
            <Ionicons name="chevron-down" size={14} color={Colors.primaryDark} />
          </View>
          <View style={styles.locationValueRow}>
            <Ionicons name="location" size={18} color={Colors.primary} />
            <Text style={styles.locationValue} numberOfLines={1}>
              {selectedLocation}
            </Text>
          </View>
        </TouchableOpacity>

        <View style={styles.headerActions}>
          <TouchableOpacity
            activeOpacity={0.75}
            onPress={() => router.push('/notifications')}
            style={styles.iconCircleBtn}
          >
            <Ionicons name="notifications-outline" size={20} color={Colors.neutral800} />
            {unreadNotificationCount > 0 && <View style={styles.unreadDot} />}
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.75}
            onPress={() => router.push('/messages')}
            style={styles.iconCircleBtn}
          >
            <Ionicons name="chatbubble-ellipses-outline" size={20} color={Colors.neutral800} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={false}
            tintColor={Colors.primary}
            colors={[Colors.primary]}
            onRefresh={() => withLoader(() => refreshData(), 'Refreshing properties...', 400)}
          />
        }
      >
        {/* Search Property Bar (Navigates to Search & Filter) */}
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => router.push('/search')}
          style={styles.searchBar}
        >
          <Ionicons name="search-outline" size={20} color={Colors.primary} />
          <Text style={styles.searchPlaceholder}>Search Property</Text>
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => router.push('/search?openFilter=true')}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="options-outline" size={20} color={Colors.primary} />
          </TouchableOpacity>
        </TouchableOpacity>

        {/* Cashback Promo Banner */}
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() =>
            Alert.alert(
              '20% Cashback Voucher',
              'Use code HOUSELY20 during Booking & Payout to get 20% off your first month!'
            )
          }
          style={styles.promoBanner}
        >
          <View style={styles.promoTextWrap}>
            <Text style={styles.promoTitle}>GET YOUR 20% CASHBACK</Text>
            <Text style={styles.promoSub}>*Use code HOUSELY20</Text>
          </View>
          <View style={styles.promoCircle} />
          <Image
            source={{
              uri: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=500&q=80',
            }}
            style={styles.promoImage}
          />
        </TouchableOpacity>

        {/* Recommended Section */}
        <View style={styles.sectionBlock}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recommended</Text>
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => router.push('/popular?section=recommended')}
            >
              <Text style={styles.seeAllText}>See all</Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.recommendedList}
          >
            {recommendedProperties.map((property) => {
              const isFav = favoriteIds.includes(property.id);
              return (
                <TouchableOpacity
                  key={property.id}
                  activeOpacity={0.9}
                  onPress={() => router.push(`/property/${property.id}`)}
                  style={styles.gridCard}
                >
                  <Image source={{ uri: property.imageUrl }} style={styles.gridImage} />
                  <View style={styles.gridOverlay} />

                  {/* Price Pill */}
                  <View style={styles.gridPricePill}>
                    <Text style={styles.gridPriceBold}>
                      ${property.price.toLocaleString()}
                    </Text>
                    <Text style={styles.gridPriceUnit}>/{property.period}</Text>
                  </View>

                  {/* Bottom Details + Heart */}
                  <View style={styles.gridBottom}>
                    <View style={styles.gridInfo}>
                      <Text style={styles.gridTitle} numberOfLines={1}>
                        {property.name}
                      </Text>
                      <View style={styles.gridLocRow}>
                        <Ionicons name="location-outline" size={13} color={Colors.neutral300} />
                        <Text style={styles.gridLocText} numberOfLines={1}>
                          {property.city}
                        </Text>
                      </View>
                    </View>
                    <TouchableOpacity
                      activeOpacity={0.8}
                      onPress={() => toggleFavorite(property.id)}
                      style={styles.gridHeartBtn}
                    >
                      <Ionicons
                        name={isFav ? 'heart' : 'heart-outline'}
                        size={15}
                        color={isFav ? Colors.heart : Colors.neutral800}
                      />
                    </TouchableOpacity>
                  </View>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Nearby Section */}
        <View style={styles.nearbySection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Nearby</Text>
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => router.push('/popular?section=nearby')}
            >
              <Text style={styles.seeAllText}>See all</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.nearbyList}>
            {nearbyProperties.map((property) => {
              const isFav = favoriteIds.includes(property.id);
              return (
                <TouchableOpacity
                  key={property.id}
                  activeOpacity={0.85}
                  onPress={() => router.push(`/property/${property.id}`)}
                  style={styles.nearbyCard}
                >
                  <Image source={{ uri: property.imageUrl }} style={styles.nearbyThumb} />
                  <View style={styles.nearbyBody}>
                    <View style={styles.nearbyTitleRow}>
                      <Text style={styles.nearbyTitle} numberOfLines={1}>
                        {property.name}
                      </Text>
                      <TouchableOpacity
                        activeOpacity={0.7}
                        onPress={() => toggleFavorite(property.id)}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      >
                        <Ionicons
                          name={isFav ? 'heart' : 'heart-outline'}
                          size={18}
                          color={isFav ? Colors.heart : Colors.neutral400}
                        />
                      </TouchableOpacity>
                    </View>
                    <View style={styles.nearbyLocRow}>
                      <Ionicons name="location-outline" size={13} color={Colors.neutral400} />
                      <Text style={styles.nearbyLocText} numberOfLines={1}>
                        {property.location}
                      </Text>
                    </View>
                    <View style={styles.nearbyBottomRow}>
                      <Text style={styles.nearbyPrice}>
                        ${property.price.toLocaleString()}
                        <Text style={styles.nearbyPeriod}>/{property.period}</Text>
                      </Text>
                      <View style={styles.ratingBadge}>
                        <Ionicons name="star" size={11} color={Colors.promoAccent} />
                        <Text style={styles.ratingText}>{property.rating.toFixed(1)}</Text>
                      </View>
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </ScrollView>

      {/* Location Picker Modal */}
      <Modal
        visible={showLocationPicker}
        transparent
        animationType="slide"
        onRequestClose={() => setShowLocationPicker(false)}
      >
        <TouchableOpacity
          activeOpacity={1}
          onPress={() => setShowLocationPicker(false)}
          style={styles.modalOverlay}
        >
          <View style={styles.locationModalContent}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>Select Location</Text>
            <Text style={styles.modalSubtitle}>
              Choose a city or pick directly from the map
            </Text>

            {LOCATIONS.map((loc) => (
              <TouchableOpacity
                key={loc}
                activeOpacity={0.7}
                onPress={() => {
                  setShowLocationPicker(false);
                  withLoader(
                    () => setSelectedLocation(loc),
                    `Loading homes in ${loc.split(',')[0]}...`,
                    420
                  );
                }}
                style={[
                  styles.locationOption,
                  selectedLocation === loc && styles.locationOptionSelected,
                ]}
              >
                <View style={styles.locationOptionLeft}>
                  <Ionicons
                    name="location"
                    size={18}
                    color={selectedLocation === loc ? Colors.primary : Colors.secondaryText}
                  />
                  <Text
                    style={[
                      styles.locationOptionText,
                      selectedLocation === loc && styles.locationOptionTextSelected,
                    ]}
                  >
                    {loc}
                  </Text>
                </View>
                {selectedLocation === loc && (
                  <Ionicons name="checkmark" size={18} color={Colors.primary} />
                )}
              </TouchableOpacity>
            ))}

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => {
                setShowLocationPicker(false);
                router.push('/map-location');
              }}
              style={styles.mapPickerBtn}
            >
              <Ionicons name="map-outline" size={18} color={Colors.primary} />
              <Text style={styles.mapPickerBtnText}>Choose on Map</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.surface,
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 14,
  },
  locationBlock: {
    flex: 1,
    gap: 4,
    marginRight: 12,
  },
  locationLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  locationLabel: {
    fontSize: 12,
    fontFamily: Typography.medium,
    color: Colors.neutral400,
  },
  locationValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  locationValue: {
    fontSize: 16,
    fontFamily: Typography.semiBold,
    color: Colors.neutral800,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconCircleBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.neutral300,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  unreadDot: {
    position: 'absolute',
    top: 10,
    right: 11,
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: Colors.error,
  },
  scrollContent: {
    paddingBottom: 24,
  },
  searchBar: {
    marginHorizontal: 24,
    height: 52,
    borderRadius: 12,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.neutral300,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  searchPlaceholder: {
    flex: 1,
    fontSize: 14,
    fontFamily: Typography.regular,
    color: Colors.neutral400,
  },
  promoBanner: {
    marginHorizontal: 24,
    marginTop: 18,
    height: 112,
    borderRadius: 16,
    backgroundColor: Colors.promoBg,
    padding: 16,
    justifyContent: 'center',
    overflow: 'hidden',
    position: 'relative',
  },
  promoTextWrap: {
    width: '58%',
    gap: 8,
    zIndex: 2,
  },
  promoTitle: {
    fontSize: 16,
    fontFamily: Typography.semiBold,
    color: Colors.white,
    lineHeight: 22,
  },
  promoSub: {
    fontSize: 12,
    fontFamily: Typography.regular,
    color: Colors.neutral200,
  },
  promoCircle: {
    position: 'absolute',
    right: -12,
    top: -30,
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: Colors.promoAccent,
  },
  promoImage: {
    position: 'absolute',
    right: 6,
    bottom: 0,
    width: 112,
    height: 106,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  sectionBlock: {
    marginTop: 22,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: Typography.semiBold,
    color: Colors.neutral800,
  },
  seeAllText: {
    fontSize: 12,
    fontFamily: Typography.medium,
    color: Colors.primaryDark,
  },
  recommendedList: {
    paddingHorizontal: 24,
    gap: 14,
  },
  gridCard: {
    width: 224,
    height: 168,
    borderRadius: 16,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: Colors.neutral200,
  },
  gridImage: {
    width: '100%',
    height: '100%',
  },
  gridOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(16, 24, 40, 0.34)',
  },
  gridPricePill: {
    position: 'absolute',
    top: 14,
    right: 14,
    backgroundColor: Colors.white,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 5,
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  gridPriceBold: {
    fontSize: 12,
    fontFamily: Typography.bold,
    color: Colors.primaryDark,
  },
  gridPriceUnit: {
    fontSize: 10,
    fontFamily: Typography.regular,
    color: Colors.neutral400,
  },
  gridBottom: {
    position: 'absolute',
    left: 14,
    right: 14,
    bottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  gridInfo: {
    flex: 1,
    gap: 3,
  },
  gridTitle: {
    fontSize: 14,
    fontFamily: Typography.semiBold,
    color: Colors.white,
  },
  gridLocRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  gridLocText: {
    fontSize: 11,
    fontFamily: Typography.regular,
    color: Colors.neutral300,
    flex: 1,
  },
  gridHeartBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nearbySection: {
    marginTop: 22,
    backgroundColor: Colors.white,
    paddingTop: 18,
    paddingBottom: 8,
  },
  nearbyList: {
    paddingHorizontal: 24,
  },
  nearbyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  nearbyThumb: {
    width: 80,
    height: 62,
    borderRadius: 8,
    backgroundColor: Colors.neutral200,
  },
  nearbyBody: {
    flex: 1,
    gap: 3,
  },
  nearbyTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  nearbyTitle: {
    flex: 1,
    fontSize: 14,
    fontFamily: Typography.semiBold,
    color: Colors.neutral800,
  },
  nearbyLocRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  nearbyLocText: {
    flex: 1,
    fontSize: 11,
    fontFamily: Typography.regular,
    color: Colors.neutral400,
  },
  nearbyBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  nearbyPrice: {
    fontSize: 12,
    fontFamily: Typography.semiBold,
    color: Colors.neutral800,
  },
  nearbyPeriod: {
    fontSize: 10,
    fontFamily: Typography.regular,
    color: Colors.neutral400,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: Colors.warningLight,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 8,
  },
  ratingText: {
    fontSize: 10,
    fontFamily: Typography.bold,
    color: Colors.neutral800,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(16, 24, 40, 0.45)',
    justifyContent: 'flex-end',
  },
  locationModalContent: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 28,
  },
  modalHandle: {
    width: 44,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.neutral200,
    alignSelf: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontFamily: Typography.bold,
    color: Colors.neutral800,
    marginBottom: 4,
  },
  modalSubtitle: {
    fontSize: 13,
    fontFamily: Typography.regular,
    color: Colors.neutral400,
    marginBottom: 14,
  },
  locationOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 12,
    marginBottom: 6,
  },
  locationOptionSelected: {
    backgroundColor: Colors.primaryLight,
  },
  locationOptionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  locationOptionText: {
    fontSize: 14,
    fontFamily: Typography.medium,
    color: Colors.neutral800,
  },
  locationOptionTextSelected: {
    fontFamily: Typography.semiBold,
    color: Colors.primaryDark,
  },
  mapPickerBtn: {
    marginTop: 10,
    height: 46,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  mapPickerBtnText: {
    fontSize: 14,
    fontFamily: Typography.semiBold,
    color: Colors.primary,
  },
});
