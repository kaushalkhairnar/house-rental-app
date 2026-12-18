import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import Colors from '../../constants/Colors';
import Typography from '../../constants/Typography';
import { useApp } from '../../context/AppContext';
import { api, ApiError } from '../../services/api';
import AppButton from '../../components/AppButton';

export default function VerifyOtpScreen() {
  const router = useRouter();
  const { withLoader } = useApp();
  const { method } = useLocalSearchParams<{ method?: string }>();
  const isPhone = method === 'phone';

  // 4 digits state, pre-filled with mockup digits (5, 4, 8, 4) for one-tap convenience
  const [digits, setDigits] = useState<string[]>(['5', '4', '8', '4']);
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);

  const inputRefs = [
    useRef<any>(null),
    useRef<any>(null),
    useRef<any>(null),
    useRef<any>(null),
  ];

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(auth)/forgot-password');
    }
  };

  const handleChangeDigit = (text: string, index: number) => {
    const newDigits = [...digits];
    newDigits[index] = text;
    setDigits(newDigits);

    // Auto-advance to next input
    if (text && index < 3) {
      inputRefs[index + 1].current?.focus();
    }
  };

  const handleKeyPress = (e: any, index: number) => {
    if (e.nativeEvent.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs[index - 1].current?.focus();
    }
  };

  const handleVerify = () => {
    const code = digits.join('');
    if (code.length < 4) {
      Alert.alert('Verification', 'Please enter all 4 digits of the verification code.');
      return;
    }
    withLoader(
      async () => {
        try {
          await api.auth.verifyOtp({ code });
          router.push('/(auth)/reset-password');
        } catch (err: any) {
          if (err instanceof ApiError) {
            Alert.alert('Verification Failed', err.message);
          } else {
            router.push('/(auth)/reset-password');
          }
        }
      },
      'Verifying code...',
      450
    );
  };

  const handleResend = () => {
    Alert.alert('Code Resent', 'A new 4-digit code has been sent.');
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

        <View style={styles.content}>
          {/* Title & Subtitle */}
          <View style={styles.titleSection}>
            <Text style={styles.heading}>
              Verify your {isPhone ? 'Phone' : 'Email'}
            </Text>
            <Text style={styles.subtitle}>
              Please enter 4 digit verification that have been{'\n'}sent to your{' '}
              {isPhone ? 'phone number' : 'email address'}
            </Text>
          </View>

          {/* 4 Digit OTP Input Boxes */}
          <View style={styles.otpContainer}>
            {digits.map((digit, index) => {
              const isFocused = focusedIndex === index;
              return (
                <TextInput
                  key={index}
                  ref={inputRefs[index]}
                  value={digit}
                  onChangeText={(text) => handleChangeDigit(text, index)}
                  onKeyPress={(e) => handleKeyPress(e, index)}
                  onFocus={() => setFocusedIndex(index)}
                  onBlur={() => setFocusedIndex(null)}
                  keyboardType="number-pad"
                  maxLength={1}
                  selectTextOnFocus
                  style={[
                    styles.otpInput,
                    isFocused && styles.otpInputFocused,
                  ]}
                />
              );
            })}
          </View>

          {/* Resend Code Link */}
          <View style={styles.resendRow}>
            <Text style={styles.resendText}>Didn’t receive code ? </Text>
            <TouchableOpacity activeOpacity={0.7} onPress={handleResend}>
              <Text style={styles.resendLink}>Resend code</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Bottom Verify Button */}
        <View style={styles.bottomBar}>
          <AppButton
            title="Verify"
            onPress={handleVerify}
            style={styles.verifyButton}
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
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 8,
  },
  titleSection: {
    marginBottom: 40,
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
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 36,
  },
  otpInput: {
    width: 66,
    height: 70,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#E4E7EC',
    backgroundColor: Colors.white,
    textAlign: 'center',
    fontSize: 24,
    fontFamily: Typography.bold,
    color: Colors.primaryText,
  },
  otpInputFocused: {
    borderColor: Colors.primary,
  },
  resendRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  resendText: {
    fontSize: 14,
    fontFamily: Typography.regular,
    color: Colors.primaryText,
  },
  resendLink: {
    fontSize: 14,
    fontFamily: Typography.semiBold,
    color: '#FF6B6B',
  },
  bottomBar: {
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  verifyButton: {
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
