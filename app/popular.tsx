import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  RefreshControl,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import Colors from '../constants/Colors';
import Typography from '../constants/Typography';
import { useApp } from '../context/AppContext';

export default function PopularListScreen() {
  const router = useRouter();
  const { section } = useLocalSearchParams<{ section?: string }>();
  const { properties, favoriteIds, toggleFavorite, withLoader } = useApp();

  const title =
    section === 'nearby'
      ? 'Nearby'
      : section === 'recommended'
      ? 'Recommended'
      : 'Popular';

  const items = useMemo(() => {
    if (section === 'recommended') {
      return [...properties].sort((a, b) => b.rating - a.rating);
    }
    return properties;
  }, [properties, section]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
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
        <Text style={styles.headerTitle}>{title}</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={false}
            tintColor={Colors.primary}
            colors={[Colors.primary]}
            onRefresh={() => withLoader(() => {}, 'Refreshing list...', 400)}
          />
        }
      >
        {items.map((property) => {
          const isFav = favoriteIds.includes(property.id);
          return (
            <TouchableOpacity
              key={property.id}
              activeOpacity={0.85}
              onPress={() => router.push(`/property/${property.id}`)}
              style={styles.cardRow}
            >
              <Image source={{ uri: property.imageUrl }} style={styles.thumb} />
              <View style={styles.cardBody}>
                <View style={styles.cardTitleRow}>
                  <Text style={styles.cardTitle} numberOfLines={1}>
                    {property.name}
                  </Text>
                  <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={() => toggleFavorite(property.id)}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    <Ionicons
                      name={isFav ? 'heart' : 'heart-outline'}
                      size={20}
                      color={isFav ? Colors.heart : Colors.neutral400}
                    />
                  </TouchableOpacity>
                </View>

                <View style={styles.locRow}>
                  <Ionicons name="location-outline" size={14} color={Colors.neutral400} />
                  <Text style={styles.locText} numberOfLines={1}>
                    {property.location}
                  </Text>
                </View>

                <View style={styles.priceRatingRow}>
                  <Text style={styles.priceText}>
                    ${property.price.toLocaleString()}
                    <Text style={styles.periodText}>/{property.period}</Text>
                  </Text>
                  <View style={styles.ratingBadge}>
                    <Ionicons name="star" size={12} color={Colors.promoAccent} />
                    <Text style={styles.ratingText}>{property.rating.toFixed(1)}</Text>
                  </View>
                </View>
              </View>
            </TouchableOpacity>
          );
        })}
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
  headerSpacer: {
    width: 32,
  },
  listContent: {
    paddingHorizontal: 24,
    paddingBottom: 32,
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  thumb: {
    width: 84,
    height: 68,
    borderRadius: 8,
    backgroundColor: Colors.neutral200,
  },
  cardBody: {
    flex: 1,
    gap: 4,
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  cardTitle: {
    flex: 1,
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
  priceRatingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  priceText: {
    fontSize: 12,
    fontFamily: Typography.semiBold,
    color: Colors.neutral800,
  },
  periodText: {
    fontSize: 10,
    fontFamily: Typography.regular,
    color: Colors.neutral400,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: Colors.warningLight,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  ratingText: {
    fontSize: 10,
    fontFamily: Typography.bold,
    color: Colors.neutral800,
  },
});
