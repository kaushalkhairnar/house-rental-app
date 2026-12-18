import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import Colors from '../../constants/Colors';
import Typography from '../../constants/Typography';
import { useApp } from '../../context/AppContext';
import SearchBar from '../../components/SearchBar';
import PropertyCard from '../../components/PropertyCard';

const PRICE_FILTERS = [
  { id: 'all', label: 'All Prices' },
  { id: 'under2k', label: 'Under $2,000' },
  { id: '2k-4k', label: '$2,000 - $4,000' },
  { id: 'above4k', label: 'Above $4,000' },
];

export default function ExploreScreen() {
  const router = useRouter();
  const { properties, favoriteIds, toggleFavorite, withLoader } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPriceFilter, setSelectedPriceFilter] = useState('all');

  const filteredProperties = useMemo(() => {
    return properties.filter((property) => {
      // Price filter match
      let matchesPrice = true;
      if (selectedPriceFilter === 'under2k') {
        matchesPrice = property.price < 2000;
      } else if (selectedPriceFilter === '2k-4k') {
        matchesPrice = property.price >= 2000 && property.price <= 4000;
      } else if (selectedPriceFilter === 'above4k') {
        matchesPrice = property.price > 4000;
      }

      // Search query match
      const query = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !query ||
        property.name.toLowerCase().includes(query) ||
        property.location.toLowerCase().includes(query) ||
        property.city.toLowerCase().includes(query);

      return matchesPrice && matchesSearch;
    });
  }, [properties, selectedPriceFilter, searchQuery]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <StatusBar style="dark" />

      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Explore Rentals</Text>
          <Text style={styles.subtitle}>Discover homes across all popular locations</Text>
        </View>
      </View>

      {/* Search Input */}
      <View style={styles.searchContainer}>
        <SearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          onFilterPress={() => router.push('/search?openFilter=true')}
          placeholder="Filter by city, area, or name..."
        />
      </View>

      {/* Price Filter Chips */}
      <View style={styles.filtersWrapper}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterChips}
        >
          {PRICE_FILTERS.map((filter) => {
            const isSelected = selectedPriceFilter === filter.id;
            return (
              <TouchableOpacity
                key={filter.id}
                activeOpacity={0.75}
                onPress={() =>
                  withLoader(
                    () => setSelectedPriceFilter(filter.id),
                    'Updating listings...',
                    260
                  )
                }
                style={[
                  styles.filterChip,
                  isSelected && styles.filterChipActive,
                ]}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    isSelected && styles.filterChipTextActive,
                  ]}
                >
                  {filter.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Results Header */}
      <View style={styles.resultsHeader}>
        <Text style={styles.resultsCount}>
          {filteredProperties.length} properties available
        </Text>
      </View>

      {/* Properties List */}
      <ScrollView
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={false}
            tintColor={Colors.primary}
            colors={[Colors.primary]}
            onRefresh={() => withLoader(() => {}, 'Refreshing rentals...', 450)}
          />
        }
      >
        {filteredProperties.map((property) => (
          <PropertyCard
            key={property.id}
            property={property}
            layout="vertical"
            isFavorite={favoriteIds.includes(property.id)}
            onToggleFavorite={toggleFavorite}
            onPress={() => router.push(`/property/${property.id}`)}
          />
        ))}

        {filteredProperties.length === 0 && (
          <View style={styles.emptyContainer}>
            <Ionicons name="search-outline" size={48} color={Colors.secondaryText} />
            <Text style={styles.emptyTitle}>No matching properties</Text>
            <Text style={styles.emptySubtitle}>
              Try choosing another price range or search keyword.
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
    backgroundColor: Colors.background,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 8,
  },
  title: {
    fontSize: 26,
    fontFamily: Typography.bold,
    color: Colors.primaryText,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.secondaryText,
    fontFamily: Typography.regular,
    marginTop: 4,
  },
  searchContainer: {
    paddingHorizontal: 20,
    marginVertical: 12,
  },
  filtersWrapper: {
    marginBottom: 12,
  },
  filterChips: {
    paddingHorizontal: 20,
    gap: 8,
    flexDirection: 'row',
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: '#ECEFF6',
  },
  filterChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  filterChipText: {
    fontSize: 13,
    color: Colors.secondaryText,
    fontFamily: Typography.semiBold,
  },
  filterChipTextActive: {
    color: Colors.white,
  },
  resultsHeader: {
    paddingHorizontal: 20,
    marginBottom: 8,
  },
  resultsCount: {
    fontSize: 13,
    fontFamily: Typography.semiBold,
    color: Colors.secondaryText,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 50,
  },
  emptyTitle: {
    fontSize: 18,
    fontFamily: Typography.bold,
    color: Colors.primaryText,
    marginTop: 12,
  },
  emptySubtitle: {
    fontSize: 14,
    color: Colors.secondaryText,
    textAlign: 'center',
    fontFamily: Typography.regular,
    marginTop: 6,
    paddingHorizontal: 30,
  },
});

