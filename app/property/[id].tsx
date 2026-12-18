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
  Share,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import Colors from '../../constants/Colors';
import Typography from '../../constants/Typography';
import { useApp } from '../../context/AppContext';
import AppButton from '../../components/AppButton';

const SHARE_CHANNELS = [
  { id: 'facebook', label: 'Facebook', icon: 'logo-facebook' as const, bg: '#4267B2' },
  { id: 'instagram', label: 'Instagram', icon: 'logo-instagram' as const, bg: '#E1306C' },
  { id: 'twitter', label: 'Twitter', icon: 'logo-twitter' as const, bg: '#1DA1F2' },
  { id: 'whatsapp', label: 'Whatsapp', icon: 'logo-whatsapp' as const, bg: '#25D366' },
  { id: 'linkedin', label: 'Linkedin', icon: 'logo-linkedin' as const, bg: '#0A66C2' },
  { id: 'pinterest', label: 'Pinterest', icon: 'logo-pinterest' as const, bg: '#BD081C' },
];

const FACILITY_ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  Hospital: 'medkit-outline',
  'Gas stations': 'car-outline',
  Mall: 'bag-handle-outline',
  Park: 'leaf-outline',
  Metro: 'train-outline',
  School: 'school-outline',
  Cafe: 'cafe-outline',
  Beach: 'sunny-outline',
};

export default function PropertyDetailsScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { properties, favoriteIds, toggleFavorite, startOrOpenChat, withLoader } = useApp();

  const property = useMemo(
    () => properties.find((p) => p.id === id) ?? properties[0],
    [properties, id]
  );

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [expandedDesc, setExpandedDesc] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showAllReviewsModal, setShowAllReviewsModal] = useState(false);

  const isFav = favoriteIds.includes(property.id);
  const gallery = property.gallery.length > 0 ? property.gallery : [property.imageUrl];

  const handleOpenChat = () => {
    withLoader(
      () => {
        const chatId = startOrOpenChat(property.agent, property.id);
        router.push(`/chat/${chatId}`);
      },
      'Opening conversation...',
      350
    );
  };

  const handleCallAgent = () => {
    Alert.alert('Call Agent', `Calling ${property.agent.name} at ${property.agent.phone}`);
  };

  const handleShareChannel = async (channelName: string) => {
    setShowShareModal(false);
    try {
      await Share.share({
        message: `Check out ${property.name} in ${property.city} for $${property.price}/${property.period} on Housely!`,
      });
    } catch {
      Alert.alert('Shared', `Shared property via ${channelName}.`);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <StatusBar style="dark" />

      {/* Top Bar */}
      <View style={styles.topBar}>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)/home'))}
          style={styles.iconBtn}
        >
          <Ionicons name="arrow-back" size={22} color={Colors.neutral800} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Details</Text>
        <View style={styles.topRightIcons}>
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => setShowShareModal(true)}
            style={styles.iconBtn}
          >
            <Ionicons name="share-social-outline" size={21} color={Colors.neutral800} />
          </TouchableOpacity>
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => toggleFavorite(property.id)}
            style={styles.iconBtn}
          >
            <Ionicons
              name={isFav ? 'heart' : 'heart-outline'}
              size={22}
              color={isFav ? Colors.heart : Colors.neutral800}
            />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Image + Pagination Dots */}
        <View style={styles.heroWrap}>
          <Image source={{ uri: gallery[activeImageIndex] }} style={styles.heroImage} />
          <View style={styles.dotsRow}>
            {gallery.map((_, idx) => (
              <TouchableOpacity
                key={`dot-${idx}`}
                onPress={() => setActiveImageIndex(idx)}
                style={[styles.dot, idx === activeImageIndex && styles.dotActive]}
              />
            ))}
          </View>
        </View>

        {/* 4 Thumbnail Strip */}
        <View style={styles.thumbRow}>
          {gallery.slice(0, 4).map((uri, idx) => (
            <TouchableOpacity
              key={`thumb-${idx}`}
              activeOpacity={0.85}
              onPress={() => setActiveImageIndex(idx)}
              style={[
                styles.thumbBox,
                idx === activeImageIndex && styles.thumbBoxActive,
              ]}
            >
              <Image source={{ uri }} style={styles.thumbImage} />
            </TouchableOpacity>
          ))}
        </View>

        {/* Title, Price, Location */}
        <View style={styles.titleBlock}>
          <View style={styles.titlePriceRow}>
            <Text style={styles.propertyTitle}>{property.name}</Text>
            <Text style={styles.priceText}>
              ${property.price.toLocaleString()}
              <Text style={styles.periodText}>/{property.period}</Text>
            </Text>
          </View>
          <View style={styles.locRow}>
            <Ionicons name="location-outline" size={18} color={Colors.neutral400} />
            <Text style={styles.locText}>{property.location}</Text>
          </View>
        </View>

        {/* Property Details 3x2 Grid */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Property Details</Text>
          <View style={styles.detailsGrid}>
            <View style={styles.detailCol}>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Bedrooms</Text>
                <View style={styles.detailValRow}>
                  <Ionicons name="bed-outline" size={16} color={Colors.primary} />
                  <Text style={styles.detailVal}>{property.bedrooms}</Text>
                </View>
              </View>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Build</Text>
                <Text style={styles.detailVal}>{property.buildYear}</Text>
              </View>
            </View>

            <View style={styles.detailCol}>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Bathtub</Text>
                <View style={styles.detailValRow}>
                  <Ionicons name="water-outline" size={16} color={Colors.primary} />
                  <Text style={styles.detailVal}>{property.bathrooms}</Text>
                </View>
              </View>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Parking</Text>
                <Text style={styles.detailVal}>{property.parking}</Text>
              </View>
            </View>

            <View style={styles.detailCol}>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Area</Text>
                <View style={styles.detailValRow}>
                  <Ionicons name="scan-outline" size={16} color={Colors.primary} />
                  <Text style={styles.detailVal}>{property.area.toLocaleString()} sqft</Text>
                </View>
              </View>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Status</Text>
                <Text style={styles.detailVal}>{property.status}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Description */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Description</Text>
          <Text
            style={styles.descriptionText}
            numberOfLines={expandedDesc ? undefined : 3}
          >
            {property.description}
          </Text>
          <TouchableOpacity onPress={() => setExpandedDesc((prev) => !prev)}>
            <Text style={styles.readMoreText}>
              {expandedDesc ? 'Show less' : 'Read more'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Agent */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Agent</Text>
          <View style={styles.agentRow}>
            <View style={styles.agentLeft}>
              <Image source={{ uri: property.agent.avatar }} style={styles.agentAvatar} />
              <View>
                <Text style={styles.agentName}>{property.agent.name}</Text>
                <Text style={styles.agentRole}>{property.agent.role}</Text>
              </View>
            </View>
            <View style={styles.agentActions}>
              <TouchableOpacity
                activeOpacity={0.75}
                onPress={handleCallAgent}
                style={styles.agentCircleBtn}
              >
                <Ionicons name="call-outline" size={18} color={Colors.primaryDark} />
              </TouchableOpacity>
              <TouchableOpacity
                activeOpacity={0.75}
                onPress={handleOpenChat}
                style={styles.agentCircleBtn}
              >
                <Ionicons name="chatbubble-ellipses-outline" size={18} color={Colors.primaryDark} />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Location & Public Facilities */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Location & Public Facilities</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.facilitiesRow}
          >
            {property.facilities.map((fac) => (
              <View key={fac} style={styles.facilityChip}>
                <Ionicons
                  name={FACILITY_ICONS[fac] ?? 'location-outline'}
                  size={15}
                  color={Colors.primaryDark}
                />
                <Text style={styles.facilityText}>{fac}</Text>
              </View>
            ))}
          </ScrollView>

          {/* Mini Map Preview */}
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => router.push('/map-location')}
            style={styles.miniMap}
          >
            <View style={[styles.miniRoadH, { top: 44 }]} />
            <View style={[styles.miniRoadH, { top: 96 }]} />
            <View style={[styles.miniRoadV, { left: '34%' }]} />
            <View style={[styles.miniRoadV, { left: '68%' }]} />
            <View style={styles.miniPin}>
              <Ionicons name="location" size={28} color={Colors.promoAccent} />
            </View>
            <View style={styles.miniMapTag}>
              <Text style={styles.miniMapTagText}>Open Full Map</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Reviews */}
        <View style={styles.section}>
          <View style={styles.reviewsHeader}>
            <Text style={styles.sectionTitle}>Reviews {property.reviewsCount}</Text>
            <TouchableOpacity onPress={() => setShowAllReviewsModal(true)}>
              <Text style={styles.seeAllText}>See all</Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.reviewsList}
          >
            {property.reviews.map((rev) => (
              <View key={rev.id} style={styles.reviewCard}>
                <Image source={{ uri: rev.avatar }} style={styles.reviewAvatar} />
                <View style={styles.reviewBody}>
                  <View style={styles.reviewTopRow}>
                    <Text style={styles.reviewAuthor} numberOfLines={1}>
                      {rev.author}
                    </Text>
                    <View style={styles.starsRow}>
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Ionicons
                          key={star}
                          name="star"
                          size={11}
                          color={star <= rev.rating ? Colors.promoAccent : '#FEDF89'}
                        />
                      ))}
                    </View>
                  </View>
                  <Text style={styles.reviewComment} numberOfLines={3}>
                    {rev.comment}
                  </Text>
                </View>
              </View>
            ))}
          </ScrollView>
        </View>
      </ScrollView>

      {/* Sticky Bottom Rent Now CTA */}
      <SafeAreaView style={styles.footerBar} edges={['bottom']}>
        <AppButton
          title="Rent now"
          onPress={() => router.push(`/booking/${property.id}`)}
        />
      </SafeAreaView>

      {/* Share To Bottom Sheet Modal */}
      <Modal
        visible={showShareModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowShareModal(false)}
      >
        <TouchableOpacity
          activeOpacity={1}
          onPress={() => setShowShareModal(false)}
          style={styles.modalBackdrop}
        >
          <View style={styles.shareSheet}>
            <View style={styles.sheetHandle} />
            <Text style={styles.shareTitle}>Share to</Text>
            <View style={styles.shareGrid}>
              {SHARE_CHANNELS.map((ch) => (
                <TouchableOpacity
                  key={ch.id}
                  activeOpacity={0.8}
                  onPress={() => handleShareChannel(ch.label)}
                  style={styles.shareItem}
                >
                  <View style={[styles.shareCircle, { backgroundColor: ch.bg }]}>
                    <Ionicons name={ch.icon} size={24} color={Colors.white} />
                  </View>
                  <Text style={styles.shareLabel}>{ch.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* All Reviews Modal */}
      <Modal
        visible={showAllReviewsModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowAllReviewsModal(false)}
      >
        <SafeAreaView style={styles.safeArea}>
          <View style={styles.topBar}>
            <TouchableOpacity onPress={() => setShowAllReviewsModal(false)} style={styles.iconBtn}>
              <Ionicons name="close" size={22} color={Colors.neutral800} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>All Reviews ({property.reviewsCount})</Text>
            <View style={styles.iconBtn} />
          </View>
          <ScrollView contentContainerStyle={styles.allReviewsContent}>
            {property.reviews.map((rev) => (
              <View key={rev.id} style={styles.fullReviewCard}>
                <Image source={{ uri: rev.avatar }} style={styles.reviewAvatar} />
                <View style={styles.reviewBody}>
                  <View style={styles.reviewTopRow}>
                    <Text style={styles.reviewAuthor}>{rev.author}</Text>
                    <Text style={styles.reviewDate}>{rev.date}</Text>
                  </View>
                  <View style={[styles.starsRow, { marginBottom: 4 }]}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Ionicons
                        key={star}
                        name="star"
                        size={12}
                        color={star <= rev.rating ? Colors.promoAccent : '#FEDF89'}
                      />
                    ))}
                  </View>
                  <Text style={styles.reviewComment}>{rev.comment}</Text>
                </View>
              </View>
            ))}
          </ScrollView>
        </SafeAreaView>
      </Modal>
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
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  iconBtn: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 16,
    fontFamily: Typography.semiBold,
    color: Colors.neutral800,
  },
  topRightIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 28,
  },
  heroWrap: {
    height: 232,
    borderRadius: 16,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: Colors.neutral200,
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  dotsRow: {
    position: 'absolute',
    bottom: 14,
    alignSelf: 'center',
    flexDirection: 'row',
    gap: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.55)',
  },
  dotActive: {
    width: 20,
    backgroundColor: Colors.primary,
  },
  thumbRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  thumbBox: {
    flex: 1,
    height: 70,
    borderRadius: 8,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  thumbBoxActive: {
    borderColor: Colors.primary,
  },
  thumbImage: {
    width: '100%',
    height: '100%',
  },
  titleBlock: {
    marginTop: 20,
    gap: 6,
  },
  titlePriceRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
  },
  propertyTitle: {
    flex: 1,
    fontSize: 20,
    fontFamily: Typography.semiBold,
    color: Colors.neutral800,
  },
  priceText: {
    fontSize: 15,
    fontFamily: Typography.bold,
    color: Colors.primaryDark,
    marginTop: 2,
  },
  periodText: {
    fontSize: 12,
    fontFamily: Typography.regular,
    color: Colors.neutral400,
  },
  locRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  locText: {
    flex: 1,
    fontSize: 14,
    fontFamily: Typography.regular,
    color: Colors.neutral400,
  },
  section: {
    marginTop: 22,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: Typography.semiBold,
    color: Colors.neutral800,
    marginBottom: 12,
  },
  detailsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  detailCol: {
    gap: 12,
  },
  detailItem: {
    gap: 4,
  },
  detailLabel: {
    fontSize: 12,
    fontFamily: Typography.regular,
    color: Colors.neutral400,
  },
  detailValRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  detailVal: {
    fontSize: 12,
    fontFamily: Typography.semiBold,
    color: Colors.neutral800,
  },
  descriptionText: {
    fontSize: 13,
    fontFamily: Typography.regular,
    color: Colors.neutral400,
    lineHeight: 20,
  },
  readMoreText: {
    marginTop: 4,
    fontSize: 13,
    fontFamily: Typography.medium,
    color: Colors.primaryDark,
  },
  agentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  agentLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  agentAvatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: Colors.neutral200,
  },
  agentName: {
    fontSize: 14,
    fontFamily: Typography.semiBold,
    color: Colors.neutral800,
  },
  agentRole: {
    fontSize: 12,
    fontFamily: Typography.regular,
    color: Colors.neutral400,
    marginTop: 2,
  },
  agentActions: {
    flexDirection: 'row',
    gap: 8,
  },
  agentCircleBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  facilitiesRow: {
    gap: 8,
    marginBottom: 14,
  },
  facilityChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 8,
  },
  facilityText: {
    fontSize: 12,
    fontFamily: Typography.medium,
    color: Colors.neutral800,
  },
  miniMap: {
    height: 142,
    borderRadius: 12,
    backgroundColor: '#EEF1F4',
    overflow: 'hidden',
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  miniRoadH: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 10,
    backgroundColor: Colors.white,
  },
  miniRoadV: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 10,
    backgroundColor: Colors.white,
  },
  miniPin: {
    zIndex: 2,
  },
  miniMapTag: {
    position: 'absolute',
    right: 10,
    bottom: 10,
    backgroundColor: Colors.white,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  miniMapTagText: {
    fontSize: 11,
    fontFamily: Typography.semiBold,
    color: Colors.primaryDark,
  },
  reviewsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  seeAllText: {
    fontSize: 12,
    fontFamily: Typography.medium,
    color: Colors.primaryDark,
  },
  reviewsList: {
    gap: 12,
  },
  reviewCard: {
    width: 268,
    flexDirection: 'row',
    gap: 12,
    padding: 12,
    backgroundColor: Colors.white,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.neutral300,
  },
  fullReviewCard: {
    flexDirection: 'row',
    gap: 12,
    padding: 14,
    backgroundColor: Colors.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 12,
  },
  reviewAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.neutral200,
  },
  reviewBody: {
    flex: 1,
    gap: 6,
  },
  reviewTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  reviewAuthor: {
    flex: 1,
    fontSize: 14,
    fontFamily: Typography.semiBold,
    color: Colors.neutral800,
  },
  reviewDate: {
    fontSize: 11,
    fontFamily: Typography.regular,
    color: Colors.neutral400,
  },
  starsRow: {
    flexDirection: 'row',
    gap: 2,
  },
  reviewComment: {
    fontSize: 12,
    fontFamily: Typography.regular,
    color: Colors.neutral400,
    lineHeight: 18,
  },
  allReviewsContent: {
    paddingHorizontal: 24,
    paddingBottom: 32,
  },
  footerBar: {
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 14,
    backgroundColor: Colors.white,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(16, 24, 40, 0.45)',
    justifyContent: 'flex-end',
  },
  shareSheet: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 28,
    paddingTop: 12,
    paddingBottom: 36,
    alignItems: 'center',
  },
  sheetHandle: {
    width: 44,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.neutral200,
    marginBottom: 20,
  },
  shareTitle: {
    fontSize: 16,
    fontFamily: Typography.semiBold,
    color: Colors.neutral800,
    marginBottom: 24,
  },
  shareGrid: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 22,
  },
  shareItem: {
    width: '30%',
    alignItems: 'center',
    gap: 8,
  },
  shareCircle: {
    width: 53,
    height: 53,
    borderRadius: 26.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shareLabel: {
    fontSize: 12,
    fontFamily: Typography.semiBold,
    color: Colors.neutral800,
  },
});
