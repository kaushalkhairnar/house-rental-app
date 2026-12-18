import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  TextInput,
  Modal,
  Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import Colors from '../../constants/Colors';
import Typography from '../../constants/Typography';
import { useApp } from '../../context/AppContext';
import AppButton from '../../components/AppButton';

const SAMPLE_PHOTOS = [
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=500&q=80',
  'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=500&q=80',
];

export default function WriteReviewScreen() {
  const router = useRouter();
  const { id, propertyId } = useLocalSearchParams<{ id: string; propertyId?: string }>();
  const { bookings, properties, userProfile, addReview, withLoader } = useApp();

  const booking = useMemo(
    () => bookings.find((b) => b.id === id),
    [bookings, id]
  );

  const property = useMemo(
    () =>
      properties.find((p) => p.id === (propertyId ?? booking?.propertyId)) ??
      properties[0],
    [properties, propertyId, booking]
  );

  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);
  const [showUploadSheet, setShowUploadSheet] = useState(false);

  const maxChars = 350;
  const remaining = maxChars - reviewText.length;

  const handleAddSamplePhoto = () => {
    const nextPhoto = SAMPLE_PHOTOS[photos.length % SAMPLE_PHOTOS.length];
    setPhotos((prev) => [...prev, nextPhoto]);
    setShowUploadSheet(false);
  };

  const handleSubmit = () => {
    if (!reviewText.trim()) {
      Alert.alert('Review Required', 'Please write a short review before submitting.');
      return;
    }

    withLoader(
      () => {
        addReview(property.id, booking?.id, {
          author: userProfile.name,
          avatar: userProfile.avatar,
          rating,
          comment: reviewText.trim(),
          photos,
        });

        Alert.alert('Review Submitted', 'Thank you for sharing your feedback!', [
          {
            text: 'Done',
            onPress: () =>
              router.canGoBack() ? router.back() : router.replace('/(tabs)/bookings'),
          },
        ]);
      },
      'Submitting review...',
      500
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StatusBar style="dark" />

      {/* Top Bar */}
      <View style={styles.topBar}>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)/bookings'))}
          style={styles.backBtn}
        >
          <Ionicons name="arrow-back" size={22} color={Colors.neutral800} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Write a review</Text>
        <View style={styles.backBtn} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Property / Booking Row */}
        <View style={styles.propertyRow}>
          <Image
            source={{ uri: booking?.imageUrl ?? property.imageUrl }}
            style={styles.thumb}
          />
          <View style={styles.propertyInfo}>
            <Text style={styles.propertyTitle} numberOfLines={1}>
              {booking?.propertyName ?? property.name}
            </Text>
            <View style={styles.locRow}>
              <Ionicons name="location-outline" size={14} color={Colors.neutral400} />
              <Text style={styles.locText} numberOfLines={1}>
                {booking?.location ?? property.location}
              </Text>
            </View>
            <Text style={styles.dateText}>{booking?.dateRange ?? 'Recent stay'}</Text>
          </View>
        </View>
        <View style={styles.divider} />

        {/* Star Rating */}
        <View style={styles.ratingSection}>
          <Text style={styles.sectionTitle}>Your Rating</Text>
          <View style={styles.starsRow}>
            {[1, 2, 3, 4, 5].map((star) => (
              <TouchableOpacity key={star} onPress={() => setRating(star)}>
                <Ionicons
                  name={star <= rating ? 'star' : 'star-outline'}
                  size={28}
                  color={star <= rating ? Colors.promoAccent : Colors.neutral300}
                />
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Add Photo or Video */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Add Photo or Video</Text>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => setShowUploadSheet(true)}
            style={styles.uploadBox}
          >
            <Ionicons name="cloud-upload-outline" size={44} color={Colors.primary} />
            <Text style={styles.uploadText}>Click here to upload</Text>
          </TouchableOpacity>

          {photos.length > 0 && (
            <View style={styles.photosPreviewRow}>
              {photos.map((uri, idx) => (
                <View key={`up-${idx}`} style={styles.photoPreviewWrap}>
                  <Image source={{ uri }} style={styles.photoPreview} />
                  <TouchableOpacity
                    onPress={() =>
                      setPhotos((prev) => prev.filter((_, pIdx) => pIdx !== idx))
                    }
                    style={styles.removePhotoBtn}
                  >
                    <Ionicons name="close" size={12} color={Colors.white} />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Write Your Review */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Write your review</Text>
          <View style={styles.textAreaBox}>
            <TextInput
              value={reviewText}
              onChangeText={(t) => setReviewText(t.slice(0, maxChars))}
              placeholder="Share your experience about the property, neighborhood, and host..."
              placeholderTextColor={Colors.neutral400}
              multiline
              textAlignVertical="top"
              style={styles.textArea}
            />
          </View>
          <Text style={styles.charCount}>{remaining} characters remaining</Text>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <AppButton title="Submit Review" onPress={handleSubmit} />
      </View>

      {/* Upload Photo Sheet */}
      <Modal
        visible={showUploadSheet}
        transparent
        animationType="slide"
        onRequestClose={() => setShowUploadSheet(false)}
      >
        <TouchableOpacity
          activeOpacity={1}
          onPress={() => setShowUploadSheet(false)}
          style={styles.modalBackdrop}
        >
          <View style={styles.uploadSheet}>
            <View style={styles.sheetHandle} />
            <Text style={styles.sheetTitle}>Upload Photo or Video</Text>

            <TouchableOpacity onPress={handleAddSamplePhoto} style={styles.sheetOption}>
              <View style={styles.sheetIconCircle}>
                <Ionicons name="camera-outline" size={20} color={Colors.primary} />
              </View>
              <Text style={styles.sheetOptionText}>Take a Photo</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={handleAddSamplePhoto} style={styles.sheetOption}>
              <View style={styles.sheetIconCircle}>
                <Ionicons name="images-outline" size={20} color={Colors.primary} />
              </View>
              <Text style={styles.sheetOptionText}>Choose from Gallery</Text>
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
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingVertical: 12,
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
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  propertyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 6,
  },
  thumb: {
    width: 80,
    height: 62,
    borderRadius: 6,
    backgroundColor: Colors.neutral200,
  },
  propertyInfo: {
    flex: 1,
    gap: 3,
  },
  propertyTitle: {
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
  dateText: {
    fontSize: 11,
    fontFamily: Typography.medium,
    color: Colors.neutral400,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.borderLight,
    marginTop: 14,
    marginBottom: 18,
  },
  ratingSection: {
    marginBottom: 20,
  },
  starsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: Typography.semiBold,
    color: Colors.neutral800,
    marginBottom: 12,
  },
  uploadBox: {
    height: 139,
    borderRadius: 12,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: Colors.neutral300,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  uploadText: {
    fontSize: 12,
    fontFamily: Typography.regular,
    color: Colors.neutral400,
  },
  photosPreviewRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
  },
  photoPreviewWrap: {
    position: 'relative',
  },
  photoPreview: {
    width: 68,
    height: 68,
    borderRadius: 10,
  },
  removePhotoBtn: {
    position: 'absolute',
    top: -6,
    right: -6,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: Colors.error,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textAreaBox: {
    height: 135,
    borderRadius: 12,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: Colors.neutral300,
    backgroundColor: Colors.white,
    padding: 12,
  },
  textArea: {
    flex: 1,
    fontSize: 13,
    fontFamily: Typography.regular,
    color: Colors.neutral800,
    lineHeight: 18,
  },
  charCount: {
    marginTop: 8,
    textAlign: 'right',
    fontSize: 12,
    fontFamily: Typography.regular,
    color: Colors.neutral400,
  },
  footer: {
    paddingHorizontal: 24,
    paddingBottom: 20,
    paddingTop: 10,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(16, 24, 40, 0.45)',
    justifyContent: 'flex-end',
  },
  uploadSheet: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 32,
  },
  sheetHandle: {
    width: 44,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.neutral200,
    alignSelf: 'center',
    marginBottom: 16,
  },
  sheetTitle: {
    fontSize: 16,
    fontFamily: Typography.semiBold,
    color: Colors.neutral800,
    marginBottom: 18,
    textAlign: 'center',
  },
  sheetOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  sheetIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetOptionText: {
    fontSize: 14,
    fontFamily: Typography.semiBold,
    color: Colors.neutral800,
  },
});
