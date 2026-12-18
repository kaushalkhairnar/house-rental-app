import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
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
import { ApiError } from '../../services/api';

export default function OwnerLoginScreen() {
  const params = useLocalSearchParams<{ email?: string }>();
  const { signIn, withLoader } = useApp();

  const [email, setEmail] = useState(params.email || '');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const nextErrors: { email?: string; password?: string } = {};
    if (!email.trim()) {
      nextErrors.email = 'Owner email is required';
    } else if (!/\S+@\S+\.\S+/.test(email.trim())) {
      nextErrors.email = 'Enter a valid email address';
    }
    if (!password) {
      nextErrors.password = 'Password is required';
    } else if (password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleLogin = async () => {
    if (!validate()) return;
    setLoading(true);
    setErrors({});
    try {
      await withLoader(
        () => signIn(email.trim(), password, 'owner'),
        'Signing in to Owner Portal...'
      );
      router.replace('/owner/dashboard');
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.code === 'USER_NOT_FOUND') {
          const msg = 'No owner account found for this email. Please sign up as an Owner first.';
          setErrors({ email: msg, form: msg });
          Alert.alert('Owner Not Found', msg, [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Owner Sign Up',
              onPress: () => router.push('/owner/signup'),
            },
          ]);
        } else if (error.code === 'ROLE_MISMATCH') {
          setErrors({ form: error.message });
          Alert.alert('Account Role Mismatch', error.message, [
            { text: 'Stay Here', style: 'cancel' },
            { text: 'Renter Login', onPress: () => router.replace('/(auth)/login') },
          ]);
        } else if (error.code === 'INVALID_PASSWORD') {
          const msg = 'Incorrect password. Please try again.';
          setErrors({ password: msg, form: msg });
          Alert.alert('Invalid Password', msg);
        } else {
          setErrors({ form: error.message });
          Alert.alert('Sign In Failed', error.message);
        }
      } else {
        const msg = 'Could not reach the server. Please make sure the backend is running.';
        setErrors({ form: msg });
        Alert.alert('Connection Error', msg);
      }
    } finally {
      setLoading(false);
    }
  };

  const fillDemoOwner = () => {
    setEmail('owner@housely.app');
    setPassword('password123');
    setErrors({});
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.topBar}>
            <TouchableOpacity
              style={styles.backBtn}
              onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)/profile'))}
            >
              <Ionicons name="arrow-back" size={22} color={Colors.neutral800} />
            </TouchableOpacity>
            <View style={styles.portalBadge}>
              <Ionicons name="business" size={14} color={Colors.primary} />
              <Text style={styles.portalBadgeText}>Owner Portal</Text>
            </View>
          </View>

          <View style={styles.header}>
            <View style={styles.logoCircle}>
              <Ionicons name="home" size={26} color={Colors.white} />
            </View>
            <Text style={styles.title}>Property Owner Sign In</Text>
            <Text style={styles.subtitle}>
              Sign in to post rental properties, update listings, and track renter bookings.
            </Text>
          </View>

          <TouchableOpacity style={styles.demoCard} onPress={fillDemoOwner} activeOpacity={0.8}>
            <View style={styles.demoCardLeft}>
              <Ionicons name="sparkles-outline" size={18} color={Colors.primary} />
              <View style={styles.demoTextWrap}>
                <Text style={styles.demoTitle}>Use Demo Owner Credentials</Text>
                <Text style={styles.demoSub}>owner@housely.app • password123</Text>
              </View>
            </View>
            <Text style={styles.demoFill}>Fill</Text>
          </TouchableOpacity>

          {errors.form ? (
            <View style={styles.errorBanner}>
              <Ionicons name="alert-circle" size={18} color={Colors.error} />
              <Text style={styles.errorBannerText}>{errors.form}</Text>
            </View>
          ) : null}

          <View style={styles.form}>
            <AppInput
              label="Owner Email"
              placeholder="owner@housely.app"
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                if (errors.email || errors.form) setErrors({});
              }}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              icon="mail-outline"
              error={errors.email}
            />

            <AppInput
              label="Password"
              placeholder="Enter your password"
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                if (errors.password || errors.form) setErrors({});
              }}
              isPassword
              icon="lock-closed-outline"
              error={errors.password}
            />

            <AppButton
              title="Sign In as Owner"
              onPress={handleLogin}
              loading={loading}
              style={styles.submitBtn}
            />
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>New property owner? </Text>
            <TouchableOpacity onPress={() => router.push('/owner/signup')}>
              <Text style={styles.footerLink}>Register Owner Account</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.switchRoleBtn}
            onPress={() => router.replace('/(auth)/login')}
          >
            <Ionicons name="person-outline" size={16} color={Colors.secondaryText} />
            <Text style={styles.switchRoleText}>Looking to rent a home? Switch to Renter Login</Text>
          </TouchableOpacity>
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
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 32,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
    marginBottom: 20,
  },
  backBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1,
    borderColor: Colors.neutral200,
    alignItems: 'center',
    justifyContent: 'center',
  },
  portalBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.primaryLight,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  portalBadgeText: {
    fontFamily: Typography.semiBold,
    fontSize: 12,
    color: Colors.primary,
  },
  header: {
    marginBottom: 20,
  },
  logoCircle: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  title: {
    fontFamily: Typography.bold,
    fontSize: 24,
    color: Colors.neutral800,
    marginBottom: 6,
  },
  subtitle: {
    fontFamily: Typography.regular,
    fontSize: 14,
    lineHeight: 20,
    color: Colors.mutedText,
  },
  demoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.primaryLight,
    borderWidth: 1,
    borderColor: Colors.primaryTint,
    borderRadius: 14,
    padding: 12,
    marginBottom: 16,
  },
  demoCardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  demoTextWrap: {
    flex: 1,
  },
  demoTitle: {
    fontFamily: Typography.semiBold,
    fontSize: 13,
    color: Colors.primaryDark,
  },
  demoSub: {
    fontFamily: Typography.regular,
    fontSize: 12,
    color: Colors.secondaryText,
    marginTop: 2,
  },
  demoFill: {
    fontFamily: Typography.semiBold,
    fontSize: 13,
    color: Colors.primary,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.errorLight,
    padding: 12,
    borderRadius: 12,
    marginBottom: 16,
  },
  errorBannerText: {
    flex: 1,
    fontFamily: Typography.medium,
    fontSize: 13,
    color: Colors.error,
  },
  form: {
    marginBottom: 20,
  },
  submitBtn: {
    marginTop: 8,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  footerText: {
    fontFamily: Typography.regular,
    fontSize: 14,
    color: Colors.mutedText,
  },
  footerLink: {
    fontFamily: Typography.semiBold,
    fontSize: 14,
    color: Colors.primary,
  },
  switchRoleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.neutral200,
    backgroundColor: Colors.surface,
  },
  switchRoleText: {
    fontFamily: Typography.medium,
    fontSize: 13,
    color: Colors.secondaryText,
  },
});
