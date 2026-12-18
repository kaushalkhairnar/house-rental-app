import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Colors from '../../constants/Colors';
import Typography from '../../constants/Typography';
import { AppInput } from '../../components/AppInput';
import { AppButton } from '../../components/AppButton';
import { useApp } from '../../context/AppContext';
import { ApiError, PropertyPayload } from '../../services/api';

const CATEGORIES: Array<'Apartment' | 'House' | 'Villa' | 'Studio'> = [
  'Apartment',
  'House',
  'Villa',
  'Studio',
];

const PARKING_OPTIONS = ['1 Car', '2 Cars', 'Garage', 'Street Parking', 'No Parking'];
const STATUS_OPTIONS = ['For Rent', 'Rented'];
const FACILITY_OPTIONS = [
  'WiFi',
  'AC',
  'Parking',
  'Pool',
  'Gym',
  'Furnished',
  'Security',
  'Balcony',
  'Laundry',
  'Pet Friendly',
];

const PRESET_PHOTOS = [
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1000&q=80',
];

export default function PostPropertyScreen() {
  const { editId } = useLocalSearchParams<{ editId?: string }>();
  const {
    userProfile,
    ownerProperties,
    properties,
    createProperty,
    updateProperty,
    withLoader,
  } = useApp();

  const existingProperty = editId
    ? ownerProperties.find((p) => p.id === editId) || properties.find((p) => p.id === editId)
    : undefined;
  const isEditing = Boolean(editId && existingProperty);

  const [name, setName] = useState(existingProperty?.name || '');
  const [category, setCategory] = useState<'Apartment' | 'House' | 'Villa' | 'Studio'>(
    existingProperty?.category || 'House'
  );
  const [price, setPrice] = useState(existingProperty ? String(existingProperty.price) : '');
  const [location, setLocation] = useState(existingProperty?.location || '');
  const [city, setCity] = useState(existingProperty?.city || '');
  const [bedrooms, setBedrooms] = useState(
    existingProperty ? String(existingProperty.bedrooms) : '3'
  );
  const [bathrooms, setBathrooms] = useState(
    existingProperty ? String(existingProperty.bathrooms) : '2'
  );
  const [area, setArea] = useState(existingProperty ? String(existingProperty.area) : '1450');
  const [buildYear, setBuildYear] = useState(
    existingProperty ? String(existingProperty.buildYear || 2022) : '2022'
  );
  const [parking, setParking] = useState(existingProperty?.parking || '1 Car');
  const [status, setStatus] = useState(existingProperty?.status || 'For Rent');
  const [facilities, setFacilities] = useState<string[]>(
    existingProperty?.facilities || ['WiFi', 'AC', 'Parking']
  );
  const [imageUrl, setImageUrl] = useState(existingProperty?.imageUrl || PRESET_PHOTOS[0]);
  const [description, setDescription] = useState(existingProperty?.description || '');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  if (userProfile.role !== 'owner') {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.gateContainer}>
          <Ionicons name="lock-closed-outline" size={40} color={Colors.primary} />
          <Text style={styles.gateTitle}>Owner Sign In Required</Text>
          <Text style={styles.gateSub}>
            Please sign in with an Owner account to post or edit rental properties.
          </Text>
          <AppButton title="Go to Owner Login" onPress={() => router.replace('/owner/login')} />
        </View>
      </SafeAreaView>
    );
  }

  const toggleFacility = (item: string) => {
    setFacilities((prev) =>
      prev.includes(item) ? prev.filter((f) => f !== item) : [...prev, item]
    );
  };

  const validate = () => {
    const next: Record<string, string> = {};
    if (!name.trim()) next.name = 'Property title is required';
    if (!location.trim()) next.location = 'Street address / location is required';
    if (!city.trim()) next.city = 'City is required';
    const numericPrice = Number(price);
    if (!price.trim() || !Number.isFinite(numericPrice) || numericPrice <= 0) {
      next.price = 'Enter a valid monthly rent';
    }
    const numericArea = Number(area);
    if (!area.trim() || !Number.isFinite(numericArea) || numericArea <= 0) {
      next.area = 'Enter valid sq ft area';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;

    const cleanImage = imageUrl.trim() || PRESET_PHOTOS[0];
    const gallery = [
      cleanImage,
      ...PRESET_PHOTOS.filter((url) => url !== cleanImage).slice(0, 2),
    ];

    const payload: PropertyPayload = {
      name: name.trim(),
      category,
      price: Number(price),
      period: 'month',
      location: location.trim(),
      city: city.trim(),
      bedrooms: Math.max(0, Number(bedrooms) || 1),
      bathrooms: Math.max(1, Number(bathrooms) || 1),
      area: Math.max(100, Number(area) || 1000),
      buildYear: Number(buildYear) || new Date().getFullYear(),
      parking,
      status,
      imageUrl: cleanImage,
      gallery,
      facilities,
      description:
        description.trim() ||
        `${name.trim()} is a well-maintained ${category.toLowerCase()} in ${city.trim()} available for rent.`,
    };

    setSubmitting(true);
    try {
      const saved = await withLoader(
        () =>
          isEditing && editId
            ? updateProperty(editId, payload)
            : createProperty(payload),
        isEditing ? 'Updating property...' : 'Publishing property...'
      );
      Alert.alert(
        isEditing ? 'Listing Updated' : 'Property Published',
        isEditing
          ? 'Your property details have been updated.'
          : 'Your property is now live for renters on Housely!',
        [
          {
            text: 'View Property',
            onPress: () =>
              router.replace({ pathname: '/owner/property/[id]', params: { id: saved.id } }),
          },
        ]
      );
    } catch (error) {
      const message =
        error instanceof ApiError
          ? error.message
          : 'Could not save property. Please check your connection.';
      Alert.alert('Save Failed', message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/owner/dashboard'))}
        >
          <Ionicons name="arrow-back" size={22} color={Colors.neutral800} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {isEditing ? 'Edit Property Details' : 'Post Property for Rent'}
        </Text>
        <View style={styles.headerSpacer} />
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.sectionLabel}>Property Cover Photo</Text>
          <Image
            source={{ uri: imageUrl.trim() || PRESET_PHOTOS[0] }}
            style={styles.coverPreview}
          />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.photoPickerRow}
          >
            {PRESET_PHOTOS.map((preset, idx) => {
              const selected = imageUrl.trim() === preset;
              return (
                <TouchableOpacity
                  key={preset}
                  style={[styles.presetThumbWrap, selected && styles.presetThumbSelected]}
                  onPress={() => setImageUrl(preset)}
                >
                  <Image source={{ uri: preset }} style={styles.presetThumb} />
                  <Text style={styles.presetLabel}>Photo {idx + 1}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          <AppInput
            label="Custom Image URL (optional)"
            placeholder="https://..."
            value={imageUrl}
            onChangeText={setImageUrl}
            autoCapitalize="none"
            autoCorrect={false}
            icon="image-outline"
          />

          <AppInput
            label="Property Title"
            placeholder="e.g. Modern Loft in Downtown"
            value={name}
            onChangeText={(text) => {
              setName(text);
              if (errors.name) setErrors((prev) => ({ ...prev, name: '' }));
            }}
            icon="home-outline"
            error={errors.name}
          />

          <Text style={styles.sectionLabel}>Property Category</Text>
          <View style={styles.chipWrap}>
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <TouchableOpacity
                  key={cat}
                  style={[styles.chip, active && styles.chipActive]}
                  onPress={() => setCategory(cat)}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>{cat}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.twoCol}>
            <AppInput
              label="Monthly Rent ($)"
              placeholder="2200"
              value={price}
              onChangeText={(text) => {
                setPrice(text);
                if (errors.price) setErrors((prev) => ({ ...prev, price: '' }));
              }}
              keyboardType="numeric"
              icon="cash-outline"
              error={errors.price}
              containerStyle={styles.halfCol}
            />
            <AppInput
              label="City"
              placeholder="Seattle, WA"
              value={city}
              onChangeText={(text) => {
                setCity(text);
                if (errors.city) setErrors((prev) => ({ ...prev, city: '' }));
              }}
              icon="business-outline"
              error={errors.city}
              containerStyle={styles.halfCol}
            />
          </View>

          <AppInput
            label="Street Address / Full Location"
            placeholder="420 Pine St, Downtown, Seattle"
            value={location}
            onChangeText={(text) => {
              setLocation(text);
              if (errors.location) setErrors((prev) => ({ ...prev, location: '' }));
            }}
            icon="location-outline"
            error={errors.location}
          />

          <View style={styles.twoCol}>
            <AppInput
              label="Bedrooms"
              placeholder="3"
              value={bedrooms}
              onChangeText={setBedrooms}
              keyboardType="numeric"
              icon="bed-outline"
              containerStyle={styles.halfCol}
            />
            <AppInput
              label="Bathrooms"
              placeholder="2"
              value={bathrooms}
              onChangeText={setBathrooms}
              keyboardType="numeric"
              icon="water-outline"
              containerStyle={styles.halfCol}
            />
          </View>

          <View style={styles.twoCol}>
            <AppInput
              label="Area (sq ft)"
              placeholder="1450"
              value={area}
              onChangeText={(text) => {
                setArea(text);
                if (errors.area) setErrors((prev) => ({ ...prev, area: '' }));
              }}
              keyboardType="numeric"
              icon="resize-outline"
              error={errors.area}
              containerStyle={styles.halfCol}
            />
            <AppInput
              label="Build Year"
              placeholder="2022"
              value={buildYear}
              onChangeText={setBuildYear}
              keyboardType="numeric"
              icon="calendar-outline"
              containerStyle={styles.halfCol}
            />
          </View>

          <Text style={styles.sectionLabel}>Parking</Text>
          <View style={styles.chipWrap}>
            {PARKING_OPTIONS.map((opt) => {
              const active = parking === opt;
              return (
                <TouchableOpacity
                  key={opt}
                  style={[styles.chip, active && styles.chipActive]}
                  onPress={() => setParking(opt)}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>{opt}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={styles.sectionLabel}>Availability Status</Text>
          <View style={styles.chipWrap}>
            {STATUS_OPTIONS.map((opt) => {
              const active = status === opt;
              return (
                <TouchableOpacity
                  key={opt}
                  style={[styles.chip, active && styles.chipActive]}
                  onPress={() => setStatus(opt)}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>{opt}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={styles.sectionLabel}>Facilities & Amenities</Text>
          <View style={styles.chipWrap}>
            {FACILITY_OPTIONS.map((fac) => {
              const active = facilities.includes(fac);
              return (
                <TouchableOpacity
                  key={fac}
                  style={[styles.chip, active && styles.chipActive]}
                  onPress={() => toggleFacility(fac)}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>{fac}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={styles.sectionLabel}>Property Description</Text>
          <TextInput
            style={styles.textArea}
            placeholder="Describe rooms, sunlight, nearby transit, lease terms, and deposit info..."
            placeholderTextColor={Colors.neutral400}
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />

          <AppButton
            title={isEditing ? 'Save Property Changes' : 'Publish Rental Property'}
            onPress={handleSubmit}
            loading={submitting}
            style={styles.submitBtn}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  flex: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.neutral200,
    backgroundColor: Colors.white,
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
  headerTitle: {
    fontFamily: Typography.bold,
    fontSize: 17,
    color: Colors.neutral800,
  },
  headerSpacer: {
    width: 40,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  sectionLabel: {
    fontFamily: Typography.semiBold,
    fontSize: 14,
    color: Colors.neutral800,
    marginBottom: 8,
    marginTop: 4,
  },
  coverPreview: {
    width: '100%',
    height: 170,
    borderRadius: 16,
    backgroundColor: Colors.neutral200,
    marginBottom: 10,
  },
  photoPickerRow: {
    marginBottom: 14,
  },
  presetThumbWrap: {
    marginRight: 10,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'transparent',
    overflow: 'hidden',
    alignItems: 'center',
  },
  presetThumbSelected: {
    borderColor: Colors.primary,
  },
  presetThumb: {
    width: 72,
    height: 54,
    backgroundColor: Colors.neutral200,
  },
  presetLabel: {
    fontFamily: Typography.medium,
    fontSize: 11,
    color: Colors.secondaryText,
    paddingVertical: 3,
  },
  twoCol: {
    flexDirection: 'row',
    gap: 12,
  },
  halfCol: {
    flex: 1,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Colors.neutral200,
    backgroundColor: Colors.surface,
  },
  chipActive: {
    backgroundColor: Colors.primaryLight,
    borderColor: Colors.primary,
  },
  chipText: {
    fontFamily: Typography.medium,
    fontSize: 13,
    color: Colors.secondaryText,
  },
  chipTextActive: {
    fontFamily: Typography.semiBold,
    color: Colors.primary,
  },
  textArea: {
    borderWidth: 1.2,
    borderColor: Colors.neutral200,
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: 14,
    minHeight: 110,
    fontFamily: Typography.regular,
    fontSize: 14,
    color: Colors.neutral800,
    marginBottom: 20,
  },
  submitBtn: {
    marginTop: 4,
  },
  gateContainer: {
    flex: 1,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  gateTitle: {
    fontFamily: Typography.bold,
    fontSize: 20,
    color: Colors.neutral800,
  },
  gateSub: {
    fontFamily: Typography.regular,
    fontSize: 14,
    color: Colors.mutedText,
    textAlign: 'center',
    marginBottom: 8,
  },
});
