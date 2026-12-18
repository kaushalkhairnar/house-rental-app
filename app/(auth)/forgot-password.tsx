import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import Colors from '../../constants/Colors';
import Typography from '../../constants/Typography';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import AppButton from '../../components/AppButton';

type ResetMethod = 'phone' | 'email';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const { withLoader } = useApp();
  const [selectedMethod, setSelectedMethod] = useState<ResetMethod>('email');

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(auth)/login');
    }
  };

  const handleContinue = () => {
    withLoader(
      async () => {
        await api.auth.forgotPassword({ method: selectedMethod }).catch(() => {});
        router.push({
          pathname: '/(auth)/verify-otp',
          params: { method: selectedMethod },
        });
      },
      'Sending verification code...',
      450
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StatusBar style="dark" />
      <View style={styles.container}>
        {/* Header with Back Arrow */}
        <View style={styles.header}>
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={handleBack}
            style={styles.backButton}
          >
            <Ionicons name="arrow-back" size={24} color={Colors.primaryText} />
          </TouchableOpacity>
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Title & Subtitle */}
          <View style={styles.titleSection}>
            <Text style={styles.heading}>Forgot Password</Text>
            <Text style={styles.subtitle}>
              Select which contact details should we use{'\n'}to reset your password
            </Text>
          </View>

          {/* Contact Details Options */}
          <View style={styles.optionsContainer}>
            {/* Phone Option */}
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => setSelectedMethod('phone')}
              style={[
                styles.methodCard,
                selectedMethod === 'phone' && styles.methodCardSelected,
              ]}
            >
              <View style={styles.iconCircle}>
                <Ionicons name="call-outline" size={22} color={Colors.primary} />
              </View>
              <View style={styles.methodInfo}>
                <Text style={styles.methodLabel}>Via phone</Text>
                <Text style={styles.methodValue}>+62 85 -5***488-65</Text>
              </View>
            </TouchableOpacity>

            {/* Email Option */}
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => setSelectedMethod('email')}
              style={[
                styles.methodCard,
                selectedMethod === 'email' && styles.methodCardSelected,
              ]}
            >
              <View style={styles.iconCircle}>
                <Ionicons name="mail-outline" size={22} color={Colors.primary} />
              </View>
              <View style={styles.methodInfo}>
                <Text style={styles.methodLabel}>Via email</Text>
                <Text style={styles.methodValue}>mu***@gmail.com</Text>
              </View>
            </TouchableOpacity>
          </View>
        </ScrollView>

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
  },
  header: {
    height: 48,
    justifyContent: 'center',
    paddingHorizontal: 24,
    marginBottom: 8,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: 24,
  },
  titleSection: {
    marginBottom: 32,
  },
  heading: {
    fontSize: 26,
    fontFamily: Typography.bold,
    color: Colors.primaryText,
    letterSpacing: -0.3,
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 14,
    color: '#98A2B3',
    lineHeight: 22,
    fontFamily: Typography.regular,
  },
  optionsContainer: {
    gap: 16,
  },
  methodCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 18,
    borderWidth: 1.5,
    borderColor: '#E4E7EC',
    gap: 16,
  },
  methodCardSelected: {
    borderColor: Colors.primary,
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#F4EBFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  methodInfo: {
    flex: 1,
  },
  methodLabel: {
    fontSize: 12,
    fontFamily: Typography.regular,
    color: '#98A2B3',
    marginBottom: 4,
  },
  methodValue: {
    fontSize: 15,
    fontFamily: Typography.bold,
    color: Colors.primaryText,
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
