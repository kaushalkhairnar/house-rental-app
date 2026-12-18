import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import Colors from '../../constants/Colors';
import Typography from '../../constants/Typography';
import AppButton from '../../components/AppButton';

export default function ResetSuccessScreen() {
  const router = useRouter();

  // Entrance animations
  const scaleAnim = useRef(new Animated.Value(0.7)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 6,
        tension: 50,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();
  }, [scaleAnim, fadeAnim]);

  const handleContinue = () => {
    router.replace('/(auth)/login');
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StatusBar style="dark" />
      <View style={styles.container}>
        {/* Centered Success Badge & Content */}
        <Animated.View
          style={[
            styles.content,
            {
              opacity: fadeAnim,
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          {/* Outer Glowing Circle */}
          <View style={styles.outerGlowCircle}>
            <View style={styles.middleCircle}>
              {/* Purple Shield Emblem */}
              <View style={styles.shield}>
                <Ionicons name="checkmark" size={42} color={Colors.white} />
              </View>
            </View>
          </View>

          {/* Heading */}
          <Text style={styles.heading}>Success!</Text>

          {/* Subtitle */}
          <Text style={styles.subtitle}>
            You password has been changed. Please{'\n'}log in again with a new password.
          </Text>
        </Animated.View>

        {/* Bottom Continue Button */}
        <View style={styles.bottomBar}>
          <AppButton
            title="Continue"
            onPress={handleContinue}
            style={styles.continueButton}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  container: {
    flex: 1,
    justifyContent: 'space-between',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  outerGlowCircle: {
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: '#FAF5FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 40,
  },
  middleCircle: {
    width: 176,
    height: 176,
    borderRadius: 88,
    backgroundColor: '#F4EBFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  shield: {
    width: 96,
    height: 110,
    backgroundColor: Colors.primary,
    borderRadius: 24,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderBottomLeftRadius: 44,
    borderBottomRightRadius: 44,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 8,
  },
  heading: {
    fontSize: 26,
    fontFamily: Typography.bold,
    color: Colors.primaryText,
    marginBottom: 12,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: '#98A2B3',
    lineHeight: 22,
    fontFamily: Typography.regular,
    textAlign: 'center',
  },
  bottomBar: {
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  continueButton: {
    width: '100%',
    height: 54,
    borderRadius: 16,
    backgroundColor: Colors.primary,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 4,
  },
});
