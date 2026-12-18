import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import Colors from '../constants/Colors';
import Typography from '../constants/Typography';
import { useApp } from '../context/AppContext';
import AppButton from '../components/AppButton';

export default function SelectLocationScreen() {
  const router = useRouter();
  const { setSelectedLocation, updateUserProfile, withLoader } = useApp();

  const handleUseCurrentLocation = () => {
    withLoader(
      () => {
        const detected = 'Beverly Hills, CA';
        setSelectedLocation(detected);
        updateUserProfile({ location: detected });
        router.replace('/(tabs)/home');
      },
      'Detecting your location...',
      550
    );
  };

  const handleSelectManually = () => {
    router.push('/map-location');
  };

  const handleSkip = () => {
    router.replace('/(tabs)/home');
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StatusBar style="dark" />

      {/* Top Skip Pill */}
      <View style={styles.topRow}>
        <TouchableOpacity activeOpacity={0.7} onPress={handleSkip} style={styles.skipPill}>
          <Text style={styles.skipText}>Skip</Text>
        </TouchableOpacity>
      </View>

      {/* Center Illustration & Greeting */}
      <View style={styles.centerContent}>
        <View style={styles.illustrationBox}>
          {/* Decorative Clouds */}
          <Ionicons name="cloud" size={34} color={Colors.primaryTint} style={styles.cloudTop} />
          <Ionicons name="cloud" size={38} color={Colors.primaryTint} style={styles.cloudLeft} />
          <Ionicons name="cloud" size={36} color={Colors.primaryTint} style={styles.cloudRight} />

          {/* Folded Map Canvas */}
          <View style={styles.mapSheet}>
            <View style={[styles.mapPanel, styles.mapPanelLeft]}>
              <View style={styles.roadDiag1} />
              <View style={styles.roadHoriz} />
            </View>
            <View style={[styles.mapPanel, styles.mapPanelMid]}>
              <View style={styles.roadVert} />
              <View style={styles.roadDiag2} />
            </View>
            <View style={[styles.mapPanel, styles.mapPanelRight]}>
              <View style={styles.roadHoriz} />
              <View style={styles.roadDiag1} />
            </View>

            {/* Map Pins */}
            <Ionicons name="location" size={24} color={Colors.primary} style={styles.pinTop} />
            <Ionicons name="location" size={22} color={Colors.secondary} style={styles.pinRight} />
          </View>

          {/* Floating Status Cards on Left */}
          <View style={styles.floatingCardPurple}>
            <View style={styles.floatingCheckCircle}>
              <Ionicons name="checkmark" size={10} color={Colors.primary} />
            </View>
            <View style={styles.floatingLines}>
              <View style={styles.floatingLineShort} />
              <View style={styles.floatingLineLong} />
            </View>
          </View>
          <View style={styles.floatingCardWhite}>
            <View style={styles.floatingOrangeDot} />
            <View style={styles.floatingLines}>
              <View style={[styles.floatingLineShort, { backgroundColor: '#D0D5DD' }]} />
              <View style={[styles.floatingLineLong, { backgroundColor: '#EAECF0' }]} />
            </View>
          </View>

          {/* Magnifying Glass with House */}
          <View style={styles.magnifierWrap}>
            <View style={styles.magnifierRing}>
              <View style={styles.magnifierInner}>
                <Ionicons name="home" size={28} color={Colors.primary} />
              </View>
            </View>
            <View style={styles.magnifierHandle} />
          </View>

          {/* Decorative Plant on Right */}
          <View style={styles.plantWrap}>
            <Ionicons name="leaf" size={26} color={Colors.secondary} />
            <View style={styles.plantPot} />
          </View>
        </View>

        <View style={styles.captionWrap}>
          <Text style={styles.title}>Hi, Nice to meet you !</Text>
          <Text style={styles.subtitle}>
            Choose your location to find property{'\n'}around you
          </Text>
        </View>
      </View>

      {/* Bottom Action Buttons */}
      <View style={styles.buttonsWrap}>
        <AppButton title="Use current location" onPress={handleUseCurrentLocation} />
        <AppButton
          title="Select it manually"
          variant="outline"
          onPress={handleSelectManually}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.surface,
    paddingHorizontal: 24,
  },
  topRow: {
    alignItems: 'flex-end',
    paddingTop: 12,
  },
  skipPill: {
    borderWidth: 1,
    borderColor: Colors.neutral200,
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 6,
    backgroundColor: Colors.white,
  },
  skipText: {
    fontSize: 12,
    fontFamily: Typography.regular,
    color: '#4D5761',
  },
  centerContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  illustrationBox: {
    width: 300,
    height: 230,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 36,
    position: 'relative',
  },
  cloudTop: {
    position: 'absolute',
    top: 0,
    right: 90,
    opacity: 0.75,
  },
  cloudLeft: {
    position: 'absolute',
    top: 42,
    left: 6,
    opacity: 0.7,
  },
  cloudRight: {
    position: 'absolute',
    top: 56,
    right: 4,
    opacity: 0.7,
  },
  mapSheet: {
    width: 196,
    height: 158,
    flexDirection: 'row',
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: '#F2F4F7',
    borderWidth: 2,
    borderColor: '#E5E7EB',
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.08,
    shadowRadius: 18,
    elevation: 4,
  },
  mapPanel: {
    flex: 1,
    position: 'relative',
    overflow: 'hidden',
  },
  mapPanelLeft: {
    backgroundColor: '#F9FAFB',
  },
  mapPanelMid: {
    backgroundColor: '#EAECF0',
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: '#E5E7EB',
  },
  mapPanelRight: {
    backgroundColor: '#F9FAFB',
  },
  roadDiag1: {
    position: 'absolute',
    top: 26,
    left: -10,
    width: 90,
    height: 10,
    backgroundColor: Colors.white,
    transform: [{ rotate: '25deg' }],
  },
  roadDiag2: {
    position: 'absolute',
    bottom: 30,
    left: -10,
    width: 90,
    height: 10,
    backgroundColor: Colors.white,
    transform: [{ rotate: '-20deg' }],
  },
  roadHoriz: {
    position: 'absolute',
    bottom: 42,
    left: 0,
    right: 0,
    height: 8,
    backgroundColor: Colors.white,
  },
  roadVert: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 24,
    width: 8,
    backgroundColor: Colors.white,
  },
  pinTop: {
    position: 'absolute',
    top: 18,
    right: 46,
  },
  pinRight: {
    position: 'absolute',
    bottom: 54,
    right: 16,
  },
  floatingCardPurple: {
    position: 'absolute',
    left: 10,
    bottom: 58,
    width: 96,
    height: 28,
    borderRadius: 6,
    backgroundColor: Colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    gap: 6,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 3,
  },
  floatingCheckCircle: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  floatingLines: {
    flex: 1,
    gap: 3,
  },
  floatingLineShort: {
    height: 3,
    width: '60%',
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.8)',
  },
  floatingLineLong: {
    height: 3,
    width: '90%',
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.55)',
  },
  floatingCardWhite: {
    position: 'absolute',
    left: 0,
    bottom: 34,
    width: 88,
    height: 26,
    borderRadius: 6,
    backgroundColor: Colors.white,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    gap: 6,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  floatingOrangeDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.promoAccent,
  },
  magnifierWrap: {
    position: 'absolute',
    bottom: 18,
    left: 96,
    alignItems: 'center',
  },
  magnifierRing: {
    width: 78,
    height: 78,
    borderRadius: 39,
    borderWidth: 5,
    borderColor: '#53389E',
    backgroundColor: 'rgba(244, 235, 255, 0.85)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  magnifierInner: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  magnifierHandle: {
    position: 'absolute',
    bottom: -14,
    left: -10,
    width: 10,
    height: 32,
    borderRadius: 5,
    backgroundColor: '#53389E',
    transform: [{ rotate: '42deg' }],
  },
  plantWrap: {
    position: 'absolute',
    right: 12,
    bottom: 18,
    alignItems: 'center',
  },
  plantPot: {
    width: 20,
    height: 18,
    borderBottomLeftRadius: 4,
    borderBottomRightRadius: 4,
    backgroundColor: Colors.promoAccent,
    marginTop: -4,
  },
  captionWrap: {
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
  },
  title: {
    fontSize: 20,
    fontFamily: Typography.semiBold,
    color: Colors.neutral800,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    fontFamily: Typography.regular,
    color: Colors.neutral400,
    textAlign: 'center',
    lineHeight: 20,
  },
  buttonsWrap: {
    gap: 14,
    paddingBottom: 24,
  },
});
