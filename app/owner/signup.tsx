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
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Colors from '../../constants/Colors';
import Typography from '../../constants/Typography';
import { AppInput } from '../../components/AppInput';
import { AppButton } from '../../components/AppButton';
import { useApp } from '../../context/AppContext';
import { ApiError } from '../../services/api';

export default function OwnerSignupScreen() {
  const { signUp, withLoader } = useApp();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [agreed, setAgreed] = useState(true);
  const [errors, setErrors] = useState<{
    fullName?: string;
    email?: string;
    phone?: string;
    password?: string;
    form?: string;
  }>({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const next: typeof errors = {};
    if (!fullName.trim()) {
      next.fullName = 'Owner / Agency name is required';
    }
    if (!email.trim()) {
      next.email = 'Email address is required';
    } else if (!/\S+@\S+\.\S+/.test(email.trim())) {
      next.email = 'Enter a valid email address';
    }
    if (!phone.trim()) {
      next.phone = 'Contact phone number is required';
    }
    if (!password) {
      next.password = 'Password is required';
    } else if (password.length < 6) {
      next.password = 'Password must be at least 6 characters';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSignup = async () => {
    if (!validate()) return;
    if (!agreed) {
      Alert.alert('Terms Required', 'Please agree to the Host Terms & Rental Policy to continue.');
      return;
    }

    setLoading(true);
    setErrors({});
    try {
      const normalizedEmail = email.trim().toLowerCase();
      await withLoader(
        () => signUp(normalizedEmail, fullName.trim(), password, 'owner', phone.trim()),
        'Registering Owner Account...'
      );
      Alert.alert(
        'Owner Account Created',
        'Your property owner account is registered. Please sign in to start posting properties.',
        [
          {
            text: 'Go to Owner Login',
            onPress: () =>
              router.replace({
                pathname: '/owner/login',
                params: { email: normalizedEmail },
              }),
          },
        ]
      );
    } catch (error) {
      if (error instanceof ApiError) {
        setErrors({ form: error.message });
        Alert.alert('Registration Failed', error.message);
      } else {
        const msg = 'Could not reach the server. Please make sure the backend is running.';
        setErrors({ form: msg });
        Alert.alert('Connection Error', msg);
      }
    } finally {
      setLoading(false);
    }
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
              onPress={() => (router.canGoBack() ? router.back() : router.replace('/owner/login'))}
            >
              <Ionicons name="arrow-back" size={22} color={Colors.neutral800} />
            </TouchableOpacity>
            <View style={styles.portalBadge}>
              <Ionicons name="key-outline" size={14} color={Colors.primary} />
              <Text style={styles.portalBadgeText}>Host Registration</Text>
            </View>
          </View>

          <View style={styles.header}>
            <Text style={styles.title}>Become a Property Owner</Text>
            <Text style={styles.subtitle}>
              Create your owner account to list homes, apartments, villas, or offices for rent.
            </Text>
          </View>

          {errors.form ? (
            <View style={styles.errorBanner}>
              <Ionicons name="alert-circle" size={18} color={Colors.error} />
              <Text style={styles.errorBannerText}>{errors.form}</Text>
            </View>
          ) : null}

          <View style={styles.form}>
            <AppInput
              label="Full Name / Agency Name"
              placeholder="e.g. Esther Howard"
              value={fullName}
              onChangeText={(text) => {
                setFullName(text);
                if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: undefined }));
              }}
              icon="person-outline"
              error={errors.fullName}
            />

            <AppInput
              label="Email Address"
              placeholder="owner@domain.com"
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
              }}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              icon="mail-outline"
              error={errors.email}
            />

            <AppInput
              label="Phone Number"
              placeholder="+1 (555) 234-5678"
              value={phone}
              onChangeText={(text) => {
                setPhone(text);
                if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
              }}
              keyboardType="phone-pad"
              icon="call-outline"
              error={errors.phone}
            />

            <AppInput
              label="Password"
              placeholder="At least 6 characters"
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }));
              }}
              isPassword
              icon="lock-closed-outline"
              error={errors.password}
            />

            <TouchableOpacity
              style={styles.termsRow}
              onPress={() => setAgreed((prev) => !prev)}
              activeOpacity={0.7}
            >
              <View style={[styles.checkbox, agreed && styles.checkboxChecked]}>
                {agreed ? <Ionicons name="checkmark" size={14} color={Colors.white} /> : null}
              </View>
              <Text style={styles.termsText}>
                I agree to Housely Host Terms & Rental Listing Guidelines
              </Text>
            </TouchableOpacity>

            <AppButton
              title="Create Owner Account"
              onPress={handleSignup}
              loading={loading}
              style={styles.submitBtn}
            />
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Already registered as an owner? </Text>
            <TouchableOpacity onPress={() => router.replace('/owner/login')}>
              <Text style={styles.footerLink}>Owner Sign In</Text>
            </TouchableOpacity>
          </View>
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
  termsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 20,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: Colors.neutral300,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  termsText: {
    flex: 1,
    fontFamily: Typography.regular,
    fontSize: 13,
    color: Colors.secondaryText,
  },
  submitBtn: {
    marginTop: 4,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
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
});
