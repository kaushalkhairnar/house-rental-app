import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ViewStyle,
  StyleProp,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Colors from '../constants/Colors';
import Typography from '../constants/Typography';
import { Property } from '../constants/DummyData';

interface PropertyCardProps {
  property: Property;
  onPress?: () => void;
  onToggleFavorite?: (id: string) => void;
  isFavorite?: boolean;
  layout?: 'vertical' | 'featured';
  style?: StyleProp<ViewStyle>;
}

export const PropertyCard: React.FC<PropertyCardProps> = ({
  property,
  onPress,
  onToggleFavorite,
  isFavorite = false,
  layout = 'vertical',
  style,
}) => {
  const isFeaturedLayout = layout === 'featured';

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={onPress}
      style={[
        styles.cardContainer,
        isFeaturedLayout ? styles.featuredContainer : styles.verticalContainer,
        style,
      ]}
    >
      {/* Property Image Container */}
      <View style={isFeaturedLayout ? styles.featuredImageWrapper : styles.imageWrapper}>
        <Image
          source={{ uri: property.imageUrl }}
          style={styles.image}
          resizeMode="cover"
        />

        {/* Category / Rating Badge */}
        <View style={styles.badgeContainer}>
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryBadgeText}>{property.category}</Text>
          </View>
          <View style={styles.ratingBadge}>
            <Ionicons name="star" size={12} color={Colors.rating} />
            <Text style={styles.ratingBadgeText}>{property.rating.toFixed(1)}</Text>
          </View>
        </View>

        {/* Favorite Heart Button */}
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => onToggleFavorite && onToggleFavorite(property.id)}
          style={styles.favoriteButton}
        >
          <Ionicons
            name={isFavorite ? 'heart' : 'heart-outline'}
            size={18}
            color={isFavorite ? Colors.heart : Colors.white}
          />
        </TouchableOpacity>
      </View>

      {/* Property Information Content */}
      <View style={styles.content}>
        {/* Name and Price */}
        <View style={styles.titleRow}>
          <Text style={styles.propertyName} numberOfLines={1}>
            {property.name}
          </Text>
        </View>

        {/* Location with icon */}
        <View style={styles.locationRow}>
          <Ionicons name="location-outline" size={14} color={Colors.secondaryText} />
          <Text style={styles.locationText} numberOfLines={1}>
            {property.location}
          </Text>
        </View>

        {/* Specs: Bedrooms, Bathrooms, Sqft */}
        <View style={styles.specsRow}>
          <View style={styles.specItem}>
            <Ionicons name="bed-outline" size={15} color={Colors.secondaryText} />
            <Text style={styles.specText}>{property.bedrooms} Beds</Text>
          </View>

          <View style={styles.specDivider} />

          <View style={styles.specItem}>
            <Ionicons name="water-outline" size={15} color={Colors.secondaryText} />
            <Text style={styles.specText}>{property.bathrooms} Baths</Text>
          </View>

          <View style={styles.specDivider} />

          <View style={styles.specItem}>
            <Ionicons name="scan-outline" size={15} color={Colors.secondaryText} />
            <Text style={styles.specText}>{property.area.toLocaleString()} sqft</Text>
          </View>
        </View>

        {/* Price Row */}
        <View style={styles.priceRow}>
          <View style={styles.priceContainer}>
            <Text style={styles.priceAmount}>${property.price.toLocaleString()}</Text>
            <Text style={styles.pricePeriod}> / {property.period}</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    backgroundColor: Colors.white,
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#EFF1F6',
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
  },
  featuredContainer: {
    width: 290,
    marginRight: 16,
  },
  verticalContainer: {
    width: '100%',
    marginBottom: 16,
  },
  imageWrapper: {
    width: '100%',
    height: 180,
    position: 'relative',
    backgroundColor: '#E5E7EB',
  },
  featuredImageWrapper: {
    width: '100%',
    height: 170,
    position: 'relative',
    backgroundColor: '#E5E7EB',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  badgeContainer: {
    position: 'absolute',
    top: 12,
    left: 12,
    flexDirection: 'row',
    gap: 6,
  },
  categoryBadge: {
    backgroundColor: 'rgba(32, 33, 43, 0.75)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  categoryBadgeText: {
    color: Colors.white,
    fontSize: 11,
    fontFamily: Typography.semiBold,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 3,
  },
  ratingBadgeText: {
    color: Colors.primaryText,
    fontSize: 11,
    fontFamily: Typography.bold,
  },
  favoriteButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(32, 33, 43, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    padding: 16,
  },
  titleRow: {
    marginBottom: 4,
  },
  propertyName: {
    fontSize: 16,
    fontFamily: Typography.bold,
    color: Colors.primaryText,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 4,
  },
  locationText: {
    fontSize: 13,
    color: Colors.secondaryText,
    fontFamily: Typography.regular,
    flex: 1,
  },
  specsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#F3F4F8',
    marginBottom: 12,
  },
  specItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  specText: {
    fontSize: 12,
    color: Colors.secondaryText,
    fontFamily: Typography.medium,
  },
  specDivider: {
    width: 1,
    height: 12,
    backgroundColor: '#E5E7EB',
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  priceAmount: {
    fontSize: 19,
    fontFamily: Typography.bold,
    color: Colors.primary,
  },
  pricePeriod: {
    fontSize: 13,
    color: Colors.secondaryText,
    fontFamily: Typography.medium,
  },
});

export default PropertyCard;

