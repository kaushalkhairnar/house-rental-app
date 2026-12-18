import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Modal,
  Image,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import Colors from '../constants/Colors';
import Typography from '../constants/Typography';
import { useApp } from '../context/AppContext';
import AppButton from '../components/AppButton';

const CATEGORY_OPTIONS = ['All', 'Apartment', 'House', 'Villa', 'Studio'];
const PRICE_OPTIONS = [
  { id: 'all', label: 'Any Price' },
  { id: 'under2k', label: 'Under $2,000' },
  { id: '2k-4k', label: '$2,000 - $4,000' },
  { id: 'above4k', label: '$4,000+' },
];
const BEDROOM_OPTIONS = [0, 1, 2, 3, 4];
const FACILITY_OPTIONS = ['Hospital', 'Gas stations', 'Mall', 'Park', 'Metro'];

export default function SearchScreen() {
  const router = useRouter();
  const { openFilter, q } = useLocalSearchParams<{ openFilter?: string; q?: string }>();
  const {
    properties,
    recentSearches,
    addRecentSearch,
    removeRecentSearch,
    withLoader,
  } = useApp();

  const [query, setQuery] = useState(q ?? '');
  const [showFilterModal, setShowFilterModal] = useState(openFilter === 'true');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [priceRange, setPriceRange] = useState('all');
  const [minBedrooms, setMinBedrooms] = useState(0);
  const [selectedFacilities, setSelectedFacilities] = useState<string[]>([]);

  const results = useMemo(() => {
    const clean = query.trim().toLowerCase();
    return properties.filter((p) => {
      const matchesQuery =
        !clean ||
        p.name.toLowerCase().includes(clean) ||
        p.location.toLowerCase().includes(clean) ||
        p.city.toLowerCase().includes(clean) ||
        p.category.toLowerCase().includes(clean);

      const matchesCat =
        selectedCategory === 'All' ||
        p.category.toLowerCase() === selectedCategory.toLowerCase();

      let matchesPrice = true;
      if (priceRange === 'under2k') matchesPrice = p.price < 2000;
      else if (priceRange === '2k-4k') matchesPrice = p.price >= 2000 && p.price <= 4000;
      else if (priceRange === 'above4k') matchesPrice = p.price > 4000;

      const matchesBedrooms = minBedrooms === 0 || p.bedrooms >= minBedrooms;

      const matchesFacilities =
        selectedFacilities.length === 0 ||
        selectedFacilities.every((f) => p.facilities.includes(f));

      return (
        matchesQuery &&
        matchesCat &&
        matchesPrice &&
        matchesBedrooms &&
        matchesFacilities
      );
    });
  }, [properties, query, selectedCategory, priceRange, minBedrooms, selectedFacilities]);

  const activeFilterCount =
    (selectedCategory !== 'All' ? 1 : 0) +
    (priceRange !== 'all' ? 1 : 0) +
    (minBedrooms > 0 ? 1 : 0) +
    selectedFacilities.length;

  const toggleFacility = (fac: string) => {
    setSelectedFacilities((prev) =>
      prev.includes(fac) ? prev.filter((item) => item !== fac) : [...prev, fac]
    );
  };

  const resetFilters = () => {
    setSelectedCategory('All');
    setPriceRange('all');
    setMinBedrooms(0);
    setSelectedFacilities([]);
  };

  const handleOpenProperty = (propertyId: string, propertyName: string) => {
    if (query.trim()) {
      addRecentSearch(query.trim());
    } else {
      addRecentSearch(propertyName);
    }
    router.push(`/property/${propertyId}`);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <StatusBar style="dark" />

      {/* Top Search Header */}
      <View style={styles.header}>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)/home'))}
          style={styles.backBtn}
        >
          <Ionicons name="arrow-back" size={22} color={Colors.neutral800} />
        </TouchableOpacity>

        <View style={styles.searchBar}>
          <Ionicons name="search-outline" size={20} color={Colors.primary} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search Property"
            placeholderTextColor={Colors.neutral400}
            style={styles.searchInput}
            autoFocus={openFilter !== 'true'}
            returnKeyType="search"
            onSubmitEditing={() => {
              if (query.trim()) addRecentSearch(query.trim());
            }}
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => setQuery('')}>
              <Ionicons name="close-circle" size={18} color={Colors.neutral400} />
            </TouchableOpacity>
          )}
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => setShowFilterModal(true)}
            style={styles.filterIconBtn}
          >
            <Ionicons name="options-outline" size={20} color={Colors.primary} />
            {activeFilterCount > 0 && (
              <View style={styles.filterBadge}>
                <Text style={styles.filterBadgeText}>{activeFilterCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Recent Searches */}
        {recentSearches.length > 0 && query.trim().length === 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Recent</Text>
            {recentSearches.map((term) => (
              <View key={term} style={styles.recentRow}>
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => setQuery(term)}
                  style={styles.recentLeft}
                >
                  <View style={styles.iconCircle}>
                    <Ionicons name="time-outline" size={18} color={Colors.primary} />
                  </View>
                  <View style={styles.rowTextWrap}>
                    <Text style={styles.rowTitle}>{term}</Text>
                    <Text style={styles.rowSubtitle}>Recent search</Text>
                  </View>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => removeRecentSearch(term)}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Ionicons name="close" size={18} color={Colors.neutral400} />
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}

        {/* Results or Empty State */}
        {results.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Result</Text>
            {results.map((property) => (
              <TouchableOpacity
                key={property.id}
                activeOpacity={0.75}
                onPress={() => handleOpenProperty(property.id, property.name)}
                style={styles.resultRow}
              >
                <Image source={{ uri: property.imageUrl }} style={styles.resultThumb} />
                <View style={styles.rowTextWrap}>
                  <Text style={styles.rowTitle} numberOfLines={1}>
                    {property.name}
                  </Text>
                  <View style={styles.locLine}>
                    <Ionicons name="location-outline" size={13} color={Colors.neutral400} />
                    <Text style={styles.rowSubtitle} numberOfLines={1}>
                      {property.city}
                    </Text>
                  </View>
                </View>
                <Text style={styles.resultPrice}>${property.price.toLocaleString()}</Text>
              </TouchableOpacity>
            ))}
          </View>
        ) : (
          <View style={styles.emptyState}>
            <View style={styles.emptyIllustration}>
              <Ionicons name="home" size={44} color={Colors.primary} />
              <View style={styles.emptySearchBadge}>
                <Ionicons name="search" size={18} color={Colors.white} />
              </View>
            </View>
            <Text style={styles.emptyTitle}>Search not found</Text>
            <Text style={styles.emptySubtitle}>
              Please enable your location services or adjust filters for more optimal result
            </Text>
            <View style={styles.emptyActions}>
              <AppButton
                title="Reset Filters"
                size="medium"
                onPress={() => {
                  setQuery('');
                  resetFilters();
                }}
              />
              <AppButton
                title="Choose on Map"
                variant="outline"
                size="medium"
                onPress={() => router.push('/map-location')}
              />
            </View>
          </View>
        )}
      </ScrollView>

      {/* Filter Bottom Sheet Modal */}
      <Modal
        visible={showFilterModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowFilterModal(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.filterSheet}>
            <View style={styles.sheetHandle} />
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>Filter</Text>
              <TouchableOpacity onPress={resetFilters}>
                <Text style={styles.resetText}>Reset</Text>
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Property Type */}
              <Text style={styles.filterLabel}>Property Type</Text>
              <View style={styles.chipsWrap}>
                {CATEGORY_OPTIONS.map((cat) => {
                  const active = selectedCategory === cat;
                  return (
                    <TouchableOpacity
                      key={cat}
                      onPress={() => setSelectedCategory(cat)}
                      style={[styles.chip, active && styles.chipActive]}
                    >
                      <Text style={[styles.chipText, active && styles.chipTextActive]}>
                        {cat}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* Price Range */}
              <Text style={styles.filterLabel}>Monthly Price</Text>
              <View style={styles.chipsWrap}>
                {PRICE_OPTIONS.map((opt) => {
                  const active = priceRange === opt.id;
                  return (
                    <TouchableOpacity
                      key={opt.id}
                      onPress={() => setPriceRange(opt.id)}
                      style={[styles.chip, active && styles.chipActive]}
                    >
                      <Text style={[styles.chipText, active && styles.chipTextActive]}>
                        {opt.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* Bedrooms */}
              <Text style={styles.filterLabel}>Bedrooms</Text>
              <View style={styles.chipsWrap}>
                {BEDROOM_OPTIONS.map((num) => {
                  const active = minBedrooms === num;
                  return (
                    <TouchableOpacity
                      key={num}
                      onPress={() => setMinBedrooms(num)}
                      style={[styles.chip, active && styles.chipActive]}
                    >
                      <Text style={[styles.chipText, active && styles.chipTextActive]}>
                        {num === 0 ? 'Any' : `${num}+ Beds`}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* Facilities */}
              <Text style={styles.filterLabel}>Public Facilities</Text>
              <View style={styles.chipsWrap}>
                {FACILITY_OPTIONS.map((fac) => {
                  const active = selectedFacilities.includes(fac);
                  return (
                    <TouchableOpacity
                      key={fac}
                      onPress={() => toggleFacility(fac)}
                      style={[styles.chip, active && styles.chipActive]}
                    >
                      <Text style={[styles.chipText, active && styles.chipTextActive]}>
                        {fac}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </ScrollView>

            <View style={styles.sheetFooter}>
              <AppButton
                title={`Apply Filter (${results.length})`}
                onPress={() =>
                  withLoader(() => setShowFilterModal(false), 'Applying filters...', 300)
                }
              />
            </View>
          </View>
        </View>
      </Modal>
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
    gap: 12,
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 12,
  },
  backBtn: {
    width: 32,
    height: 32,
    justifyContent: 'center',
  },
  searchBar: {
    flex: 1,
    height: 50,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.neutral300,
    paddingHorizontal: 14,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    fontFamily: Typography.regular,
    color: Colors.neutral800,
  },
  filterIconBtn: {
    padding: 4,
    position: 'relative',
  },
  filterBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterBadgeText: {
    fontSize: 9,
    color: Colors.white,
    fontFamily: Typography.bold,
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
  recentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  recentLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resultRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  resultThumb: {
    width: 48,
    height: 48,
    borderRadius: 10,
    backgroundColor: Colors.neutral200,
  },
  rowTextWrap: {
    flex: 1,
    gap: 2,
  },
  rowTitle: {
    fontSize: 14,
    fontFamily: Typography.semiBold,
    color: Colors.neutral800,
  },
  locLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  rowSubtitle: {
    fontSize: 12,
    fontFamily: Typography.regular,
    color: Colors.neutral400,
  },
  resultPrice: {
    fontSize: 13,
    fontFamily: Typography.bold,
    color: Colors.primaryDark,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 72,
    paddingHorizontal: 20,
  },
  emptyIllustration: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    position: 'relative',
  },
  emptySearchBadge: {
    position: 'absolute',
    right: 6,
    bottom: 6,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.white,
  },
  emptyTitle: {
    fontSize: 18,
    fontFamily: Typography.semiBold,
    color: Colors.neutral800,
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
  emptyActions: {
    width: '100%',
    gap: 12,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(16, 24, 40, 0.45)',
    justifyContent: 'flex-end',
  },
  filterSheet: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 28,
    maxHeight: '82%',
  },
  sheetHandle: {
    width: 44,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.neutral200,
    alignSelf: 'center',
    marginBottom: 16,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  sheetTitle: {
    fontSize: 18,
    fontFamily: Typography.semiBold,
    color: Colors.neutral800,
  },
  resetText: {
    fontSize: 13,
    fontFamily: Typography.semiBold,
    color: Colors.primaryDark,
  },
  filterLabel: {
    fontSize: 14,
    fontFamily: Typography.semiBold,
    color: Colors.neutral800,
    marginTop: 12,
    marginBottom: 10,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 6,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.neutral200,
    backgroundColor: Colors.white,
  },
  chipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  chipText: {
    fontSize: 13,
    fontFamily: Typography.medium,
    color: Colors.neutral400,
  },
  chipTextActive: {
    color: Colors.white,
  },
  sheetFooter: {
    paddingTop: 16,
  },
});
