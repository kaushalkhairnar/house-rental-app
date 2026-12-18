import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  Image,
  FlatList,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import Colors from '../constants/Colors';
import Typography from '../constants/Typography';
import AppButton from '../components/AppButton';

const { width, height } = Dimensions.get('window');

interface OnboardingSlide {
  id: string;
  artImage: any;
  titleBeforeBold: string;
  titleBold: string;
  titleAfterBold: string;
  subtitle: string;
  buttonLabel: string;
}

const SLIDES: OnboardingSlide[] = [
  {
    id: '1',
    artImage: require('../assets/images/onboarding/art_1.png'),
    titleBeforeBold: 'Find the ',
    titleBold: 'perfect place',
    titleAfterBold: '\nfor your future house',
    subtitle: 'find the best place for your dream house with\nyour family and loved ones',
    buttonLabel: 'Next',
  },
  {
    id: '2',
    artImage: require('../assets/images/onboarding/art_2.png'),
    titleBeforeBold: 'Fast sell your property\nin just ',
    titleBold: 'one click',
    titleAfterBold: '',
    subtitle: 'Simplify the property sales process with just\nyour smartphone',
    buttonLabel: 'Next',
  },
  {
    id: '3',
    artImage: require('../assets/images/onboarding/art_3.png'),
    titleBeforeBold: 'find your ',
    titleBold: 'dream home',
    titleAfterBold: '\nwith us',
    subtitle: 'Just search and select your favorite property\nyou want to locate',
    buttonLabel: 'Get Started',
  },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const flatListRef = useRef<FlatList>(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  const handleNext = () => {
    if (currentIndex < SLIDES.length - 1) {
      flatListRef.current?.scrollToIndex({
        index: currentIndex + 1,
        animated: true,
      });
      setCurrentIndex(currentIndex + 1);
    } else {
      handleComplete();
    }
  };

  const handleSkip = () => {
    handleComplete();
  };

  const handleComplete = () => {
    router.replace('/(auth)/login');
  };

  const onMomentumScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const newIndex = Math.round(e.nativeEvent.contentOffset.x / width);
    setCurrentIndex(newIndex);
  };

  const renderSlide = ({ item }: { item: OnboardingSlide }) => {
    return (
      <View style={styles.slide}>
        {/* Top Illustration Container */}
        <View style={styles.artContainer}>
          <Image
            source={item.artImage}
            style={styles.artImage}
            resizeMode="contain"
          />
        </View>

        {/* Text Details */}
        <View style={styles.textContainer}>
          <Text style={styles.title}>
            {item.titleBeforeBold}
            <Text style={styles.titleBold}>{item.titleBold}</Text>
            {item.titleAfterBold}
          </Text>

          <Text style={styles.subtitle}>{item.subtitle}</Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StatusBar style="dark" />

      {/* Header Bar with Skip Button */}
      <View style={styles.header}>
        {currentIndex < SLIDES.length - 1 ? (
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={handleSkip}
            style={styles.skipButton}
          >
            <Text style={styles.skipText}>Skip</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.skipPlaceholder} />
        )}
      </View>

      {/* Swipable Slides Carousel */}
      <FlatList
        ref={flatListRef}
        data={SLIDES}
        renderItem={renderSlide}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        bounces={false}
        onMomentumScrollEnd={onMomentumScrollEnd}
        style={styles.carousel}
      />

      {/* Bottom Footer: Dots & Next/Get Started Button */}
      <View style={styles.footer}>
        {/* Pagination Dots */}
        <View style={styles.paginationContainer}>
          {SLIDES.map((_, index) => {
            const isActive = index === currentIndex;
            return (
              <View
                key={index}
                style={[
                  styles.dot,
                  isActive ? styles.activeDot : styles.inactiveDot,
                ]}
              />
            );
          })}
        </View>

        {/* Action Button */}
        <AppButton
          title={SLIDES[currentIndex].buttonLabel}
          onPress={handleNext}
          style={styles.actionButton}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  header: {
    height: 52,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  skipButton: {
    paddingHorizontal: 18,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E4E7EC',
    backgroundColor: Colors.white,
  },
  skipText: {
    fontSize: 14,
    color: '#667085',
    fontFamily: Typography.medium,
  },
  skipPlaceholder: {
    width: 60,
    height: 32,
  },
  carousel: {
    flex: 1,
  },
  slide: {
    width,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
  },
  artContainer: {
    width: width - 48,
    height: height * 0.42,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
  },
  artImage: {
    width: '100%',
    height: '100%',
  },
  textContainer: {
    alignItems: 'center',
    paddingHorizontal: 12,
    marginTop: 16,
    marginBottom: 10,
  },
  title: {
    fontSize: 27,
    color: Colors.primaryText,
    textAlign: 'center',
    lineHeight: 36,
    fontFamily: Typography.regular,
    letterSpacing: -0.3,
  },
  titleBold: {
    fontFamily: Typography.bold,
    color: Colors.primaryText,
  },
  subtitle: {
    fontSize: 14,
    color: '#98A2B3',
    textAlign: 'center',
    lineHeight: 22,
    fontFamily: Typography.regular,
    marginTop: 14,
    maxWidth: 320,
  },
  footer: {
    paddingHorizontal: 24,
    paddingBottom: 24,
    gap: 26,
  },
  paginationContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  dot: {
    height: 7,
    borderRadius: 3.5,
  },
  activeDot: {
    width: 26,
    backgroundColor: Colors.primary,
  },
  inactiveDot: {
    width: 7,
    backgroundColor: '#D0D5DD',
  },
  actionButton: {
    width: '100%',
    backgroundColor: Colors.primary,
    height: 56,
    borderRadius: 16,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 4,
  },
});
