import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import Colors from '../../constants/Colors';
import Typography from '../../constants/Typography';
import { useApp } from '../../context/AppContext';
import PropertyCard from '../../components/PropertyCard';
import AppButton from '../../components/AppButton';

export default function FavoritesScreen() {
  const router = useRouter();
  const { properties, favoriteIds, toggleFavorite, withLoader } = useApp();

  const favoriteProperties = properties.filter((p) =>
    favoriteIds.includes(p.id)
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <StatusBar style="dark" />

      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Saved Favorites</Text>
          <Text style={styles.subtitle}>
            {favoriteProperties.length}{' '}
            {favoriteProperties.length === 1 ? 'property' : 'properties'} saved to your wishlist
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={false}
            tintColor={Colors.primary}
            colors={[Colors.primary]}
            onRefresh={() => withLoader(() => {}, 'Refreshing favorites...', 400)}
          />
        }
      >
        {favoriteProperties.length > 0 ? (
          <View style={styles.propertiesList}>
            {favoriteProperties.map((property) => (
              <PropertyCard
                key={property.id}
                property={property}
                layout="vertical"
                isFavorite={true}
                onToggleFavorite={toggleFavorite}
                onPress={() => router.push(`/property/${property.id}`)}
              />
            ))}
          </View>
        ) : (
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIconCircle}>
              <Ionicons name="heart-outline" size={44} color={Colors.heart} />
            </View>
            <Text style={styles.emptyTitle}>No Favorites Yet</Text>
            <Text style={styles.emptySubtitle}>
              Tap the heart icon on any property to bookmark it here for quick access.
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
    backgroundColor: Colors.background,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 16,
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
  content: {
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
  propertiesList: {
    marginTop: 6,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 70,
    paddingHorizontal: 24,
  },
  emptyIconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.heartBg,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontFamily: Typography.bold,
    color: Colors.primaryText,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: Colors.secondaryText,
    textAlign: 'center',
    lineHeight: 22,
    fontFamily: Typography.regular,
    marginBottom: 24,
  },
  exploreBtn: {
    paddingHorizontal: 32,
  },
});

