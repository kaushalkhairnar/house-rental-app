import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import Colors from '../constants/Colors';
import Typography from '../constants/Typography';
import { useApp } from '../context/AppContext';
import AppButton from '../components/AppButton';

interface MapSpot {
  id: string;
  city: string;
  address: string;
  xPercent: number;
  yPercent: number;
}

const MAP_SPOTS: MapSpot[] = [
  {
    id: 'spot-1',
    city: 'Beverly Hills, CA',
    address: '9200 Sunset Boulevard, Beverly Hills, CA 90210',
    xPercent: 56,
    yPercent: 40,
  },
  {
    id: 'spot-2',
    city: 'Los Angeles, CA',
    address: '350 S Grand Avenue, Downtown, Los Angeles, CA',
    xPercent: 72,
    yPercent: 52,
  },
  {
    id: 'spot-3',
    city: 'Santa Monica, CA',
    address: '1415 Broadway Corridor, Santa Monica, CA 90404',
    xPercent: 22,
    yPercent: 56,
  },
  {
    id: 'spot-4',
    city: 'Pasadena, CA',
    address: '410 Oakridge Road, Pasadena, CA 91103',
    xPercent: 76,
    yPercent: 28,
  },
  {
    id: 'spot-5',
    city: 'Silver Lake, CA',
    address: '2180 Pine Street, Silver Lake, Los Angeles, CA',
    xPercent: 42,
    yPercent: 32,
  },
];

export default function MapLocationScreen() {
  const router = useRouter();
  const { selectedLocation, setSelectedLocation, updateUserProfile, withLoader } = useApp();
  const [query, setQuery] = useState('');

  const initialSpot =
    MAP_SPOTS.find((s) => s.city === selectedLocation) ?? MAP_SPOTS[0];
  const [activeSpot, setActiveSpot] = useState<MapSpot>(initialSpot);

  const filteredSpots = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return MAP_SPOTS.filter(
      (s) =>
        s.city.toLowerCase().includes(q) || s.address.toLowerCase().includes(q)
    );
  }, [query]);

  const handleConfirm = () => {
    withLoader(
      () => {
        setSelectedLocation(activeSpot.city);
        updateUserProfile({ location: activeSpot.city });
        if (router.canGoBack()) {
          router.back();
        } else {
          router.replace('/(tabs)/home');
        }
      },
      'Setting your location...',
      450
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />

      {/* Interactive Stylized Map Canvas */}
      <View style={styles.mapCanvas}>
        {/* River / Water Channel */}
        <View style={styles.waterStream} />
        {/* Park Areas */}
        <View style={[styles.parkBlock, { top: '26%', left: '14%', width: 90, height: 70 }]} />
        <View style={[styles.parkBlock, { top: '46%', right: '18%', width: 110, height: 80 }]} />
        {/* Street Grid */}
        {[18, 34, 50, 66, 82].map((topPct) => (
          <View key={`h-${topPct}`} style={[styles.roadH, { top: `${topPct}%` }]} />
        ))}
        {[18, 38, 58, 78].map((leftPct) => (
          <View key={`v-${leftPct}`} style={[styles.roadV, { left: `${leftPct}%` }]} />
        ))}
        <View style={styles.roadDiagonal} />

        {/* Street Labels */}
        <Text style={[styles.streetLabel, { top: '33%', left: '12%' }]}>Sunset Blvd</Text>
        <Text style={[styles.streetLabel, { top: '49%', left: '46%' }]}>Wilshire Ave</Text>
        <Text style={[styles.streetLabel, { top: '65%', left: '28%' }]}>Santa Monica Blvd</Text>

        {/* Tappable City Pins */}
        {MAP_SPOTS.map((spot) => {
          const isSelected = spot.id === activeSpot.id;
          return (
            <TouchableOpacity
              key={spot.id}
              activeOpacity={0.85}
              onPress={() => setActiveSpot(spot)}
              style={[
                styles.pinButton,
                { left: `${spot.xPercent}%`, top: `${spot.yPercent}%` },
              ]}
            >
              {isSelected ? (
                <View style={styles.selectedPinWrap}>
                  <Ionicons name="location" size={56} color={Colors.promoAccent} />
                  <View style={styles.pinCenterDot} />
                </View>
              ) : (
                <View style={styles.inactivePinBadge}>
                  <Ionicons name="location" size={16} color={Colors.primary} />
                  <Text style={styles.inactivePinText}>{spot.city.split(',')[0]}</Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Top Overlay: Back Arrow & Search Location Input */}
      <SafeAreaView style={styles.topOverlay} edges={['top']}>
        <View style={styles.topActions}>
          <TouchableOpacity
            activeOpacity={0.75}
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)/home'))}
            style={styles.backBtn}
          >
            <Ionicons name="arrow-back" size={22} color={Colors.neutral800} />
          </TouchableOpacity>
        </View>

        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={20} color={Colors.primary} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search Location"
            placeholderTextColor={Colors.neutral400}
            style={styles.searchInput}
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => setQuery('')}>
              <Ionicons name="close-circle" size={18} color={Colors.neutral400} />
            </TouchableOpacity>
          )}
        </View>

        {/* Autocomplete Dropdown */}
        {filteredSpots.length > 0 && (
          <ScrollView style={styles.suggestionsBox} keyboardShouldPersistTaps="handled">
            {filteredSpots.map((spot) => (
              <TouchableOpacity
                key={spot.id}
                onPress={() => {
                  setActiveSpot(spot);
                  setQuery('');
                }}
                style={styles.suggestionRow}
              >
                <Ionicons name="location-outline" size={18} color={Colors.primary} />
                <View style={styles.suggestionTextWrap}>
                  <Text style={styles.suggestionCity}>{spot.city}</Text>
                  <Text style={styles.suggestionAddr} numberOfLines={1}>
                    {spot.address}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}
      </SafeAreaView>

      {/* Bottom Location Details Card + CTA */}
      <SafeAreaView style={styles.bottomOverlay} edges={['bottom']}>
        <View style={styles.detailsCard}>
          <Text style={styles.detailsTitle}>Location Details</Text>
          <View style={styles.detailsRow}>
            <View style={styles.pinCircle}>
              <Ionicons name="location-outline" size={22} color={Colors.primary} />
            </View>
            <View style={styles.addressWrap}>
              <Text style={styles.cityLabel}>{activeSpot.city}</Text>
              <Text style={styles.addressText}>{activeSpot.address}</Text>
            </View>
          </View>
        </View>

        <AppButton title="Choose location" onPress={handleConfirm} />
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F5F7',
  },
  mapCanvas: {
    ...StyleSheet.absoluteFill,
    backgroundColor: '#EEF1F4',
    overflow: 'hidden',
  },
  waterStream: {
    position: 'absolute',
    left: -30,
    top: '55%',
    width: 240,
    height: 18,
    backgroundColor: '#BFDBFE',
    transform: [{ rotate: '55deg' }],
  },
  parkBlock: {
    position: 'absolute',
    backgroundColor: '#DCFCE7',
    borderRadius: 16,
  },
  roadH: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 12,
    backgroundColor: Colors.white,
    opacity: 0.9,
  },
  roadV: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 14,
    backgroundColor: Colors.white,
    opacity: 0.9,
  },
  roadDiagonal: {
    position: 'absolute',
    left: -40,
    right: -40,
    top: '44%',
    height: 10,
    backgroundColor: Colors.white,
    transform: [{ rotate: '-14deg' }],
  },
  streetLabel: {
    position: 'absolute',
    fontSize: 11,
    fontFamily: Typography.medium,
    color: '#98A2B3',
  },
  pinButton: {
    position: 'absolute',
    transform: [{ translateX: -24 }, { translateY: -44 }],
  },
  selectedPinWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  pinCenterDot: {
    position: 'absolute',
    top: 15,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: Colors.white,
  },
  inactivePinBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.white,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.neutral200,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  inactivePinText: {
    fontSize: 11,
    fontFamily: Typography.semiBold,
    color: Colors.neutral800,
  },
  topOverlay: {
    paddingHorizontal: 24,
    paddingTop: 10,
  },
  topActions: {
    marginBottom: 14,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 50,
    backgroundColor: Colors.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.neutral300,
    paddingHorizontal: 16,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    fontFamily: Typography.regular,
    color: Colors.neutral800,
  },
  suggestionsBox: {
    marginTop: 8,
    maxHeight: 200,
    backgroundColor: Colors.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.neutral200,
    paddingHorizontal: 12,
  },
  suggestionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  suggestionTextWrap: {
    flex: 1,
  },
  suggestionCity: {
    fontSize: 13,
    fontFamily: Typography.semiBold,
    color: Colors.neutral800,
  },
  suggestionAddr: {
    fontSize: 11,
    fontFamily: Typography.regular,
    color: Colors.neutral400,
  },
  bottomOverlay: {
    position: 'absolute',
    left: 24,
    right: 24,
    bottom: 16,
    gap: 16,
  },
  detailsCard: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.neutral300,
    padding: 16,
    gap: 12,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 5,
  },
  detailsTitle: {
    fontSize: 18,
    fontFamily: Typography.semiBold,
    color: Colors.neutral800,
  },
  detailsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  pinCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#F4EBFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addressWrap: {
    flex: 1,
    gap: 2,
  },
  cityLabel: {
    fontSize: 14,
    fontFamily: Typography.semiBold,
    color: Colors.neutral800,
  },
  addressText: {
    fontSize: 13,
    fontFamily: Typography.regular,
    color: Colors.neutral400,
    lineHeight: 18,
  },
});
