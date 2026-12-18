import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import Colors from '../../constants/Colors';
import Typography from '../../constants/Typography';
import { useApp } from '../../context/AppContext';
import { ApiError } from '../../services/api';
import AppButton from '../../components/AppButton';
import AppInput from '../../components/AppInput';
import AuthRoleTabs, { AuthRole } from '../../components/AuthRoleTabs';
import SocialButtons from '../../components/SocialButtons';

export default function SignUpScreen() {
  const router = useRouter();
  const { role: prefilledRole } = useLocalSearchParams<{ role?: string }>();
  const { withLoader, signUp } = useApp();

  const [role, setRole] = useState<AuthRole>(
    prefilledRole === 'owner' ? 'owner' : 'renter'
  );
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(true);

  const [emailError, setEmailError] = useState('');
  const [usernameError, setUsernameError] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleRoleChange = (nextRole: AuthRole) => {
    setRole(nextRole);
    setEmailError('');
    setUsernameError('');
    setPhoneError('');
    setPasswordError('');
  };

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(auth)/login');
    }
  };

  const handleSignUp = () => {
    let isValid = true;
    setEmailError('');
    setUsernameError('');
    setPasswordError('');

    if (!email.trim()) {
      setEmailError('Please enter your email');
      isValid = false;
    } else if (!email.includes('@')) {
      setEmailError('Please enter a valid email address');
      isValid = false;
    }

    if (!username.trim()) {
      setUsernameError(
        role === 'owner' ? 'Please enter your name or agency' : 'Please enter a username'
      );
      isValid = false;
    }

    if (role === 'owner' && !phone.trim()) {
      setPhoneError('Please enter a contact phone number');
      isValid = false;
    }

    if (!password.trim()) {
      setPasswordError('Please enter a password');
      isValid = false;
    } else if (password.length < 6) {
      setPasswordError('Password must be at least 6 characters');
      isValid = false;
    }

    if (!agreeTerms) {
      Alert.alert('Terms Agreement', 'Please agree to terms and privacy policy to continue.');
      return;
    }

    if (!isValid) return;

    // Register via Node.js backend, then redirect user to Login
    setIsLoading(true);
    withLoader(
      async () => {
        try {
          const cleanEmail = email.trim();
          await signUp(
            cleanEmail,
            username.trim(),
            password,
            role,
            role === 'owner' ? phone.trim() : undefined
          );
          Alert.alert(
            role === 'owner' ? 'Owner Account Created' : 'Account Created',
            role === 'owner'
              ? 'Your Property Owner account is registered! Please sign in to start listing properties.'
              : 'Your account has been registered! Please sign in with your email and password.',
            [
              {
                text: 'Sign In',
                onPress: () =>
                  router.replace({
                    pathname: '/(auth)/login',
                    params: { email: cleanEmail, role },
                  }),
              },
            ]
          );
        } catch (err: any) {
          if (err instanceof ApiError && err.code === 'NETWORK_ERROR') {
            Alert.alert('Connection Error', err.message);
          } else {
            setEmailError(err?.message || 'Unable to create account.');
          }
        } finally {
          setIsLoading(false);
        }
      },
      role === 'owner' ? 'Creating owner account...' : 'Creating your account...',
      450
    );
  };

  const handleTermsPress = () => {
    Alert.alert(
      'Terms & Privacy',
      'By using Housely, you agree to our standard terms of service, real estate privacy notice, and verified identity guidelines.',
      [{ text: 'Understood' }]
    );
  };

  const handleGoToSignIn = () => {
    router.replace({
      pathname: '/(auth)/login',
      params: { role },
    });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Top Header: Back Arrow Button */}
          <View style={styles.header}>
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={handleBack}
              style={styles.backButton}
            >
              <Ionicons name="arrow-back" size={24} color={Colors.primaryText} />
            </TouchableOpacity>
          </View>

          {/* Heading & Subtitle */}
          <View style={styles.titleSection}>
            <Text style={styles.heading}>
              {role === 'owner' ? 'Register Owner Account' : 'Register Account'}
            </Text>
            <Text style={styles.subtitle}>
              {role === 'owner'
                ? 'Create your owner profile to post houses,\napartments, and villas for rent'
                : 'Sign up with your email and password\nor social media to continue'}
            </Text>
          </View>

          {/* Form Fields */}
          <View style={styles.formContainer}>
            {/* Top Role Tabs: User & Owner */}
            <AuthRoleTabs role={role} onChangeRole={handleRoleChange} />

            {/* Email Input */}
            <AppInput
              label="Email"
              placeholder="Enter your email"
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                if (emailError) setEmailError('');
              }}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              error={emailError}
            />

            {/* Username / Owner Name Input */}
            <AppInput
              label={role === 'owner' ? 'Owner / Agency Name' : 'Username'}
              placeholder={role === 'owner' ? 'Owner or Agency Name' : 'Username'}
              value={username}
              onChangeText={(text) => {
                setUsername(text);
                if (usernameError) setUsernameError('');
              }}
              autoCapitalize={role === 'owner' ? 'words' : 'none'}
              autoCorrect={false}
              error={usernameError}
            />

            {role === 'owner' ? (
              <AppInput
                label="Phone Number"
                placeholder="+1 (555) 234-5678"
                value={phone}
                onChangeText={(text) => {
                  setPhone(text);
                  if (phoneError) setPhoneError('');
                }}
                keyboardType="phone-pad"
                error={phoneError}
              />
            ) : null}

            {/* Password Input */}
            <AppInput
              label="Password"
              placeholder="Password"
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                if (passwordError) setPasswordError('');
              }}
              isPassword
              error={passwordError}
            />

            {/* Agree with terms and privacy Checkbox Row */}
            <View style={styles.termsRow}>
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => setAgreeTerms(!agreeTerms)}
                style={styles.checkboxContainer}
              >
                <View
                  style={[
                    styles.checkbox,
                    agreeTerms && styles.checkboxActive,
                  ]}
                >
                  {agreeTerms && (
                    <Ionicons name="checkmark" size={13} color={Colors.white} />
                  )}
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.8}
                onPress={handleTermsPress}
                style={styles.termsTextWrapper}
              >
                <Text style={styles.termsText}>
                  Agree with <Text style={styles.termsBold}>terms</Text> and{' '}
                  <Text style={styles.termsBold}>privacy</Text>
                </Text>
              </TouchableOpacity>
            </View>

            {/* Sign up Button */}
            <AppButton
              title={role === 'owner' ? 'Register as Owner' : 'Sign up'}
              onPress={handleSignUp}
              loading={isLoading}
              style={styles.signUpButton}
            />

            {/* Or Separator */}
            <View style={styles.orContainer}>
              <Text style={styles.orText}>Or</Text>
            </View>

            {/* Social Logins */}
            <SocialButtons />
          </View>

          {/* Bottom Footer Link */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>Already have an account ? </Text>
            <TouchableOpacity activeOpacity={0.7} onPress={handleGoToSignIn}>
              <Text style={styles.signInLink}>Sign in</Text>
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
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: 24,
  },
  header: {
    height: 48,
    justifyContent: 'center',
    marginBottom: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  titleSection: {
    marginBottom: 28,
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
  formContainer: {
    width: '100%',
  },
  termsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 2,
    marginBottom: 24,
  },
  checkboxContainer: {
    padding: 2,
  },
  checkbox: {
    width: 19,
    height: 19,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: '#D0D5DD',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.white,
  },
  checkboxActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  termsTextWrapper: {
    flex: 1,
  },
  termsText: {
    fontSize: 14,
    color: Colors.primaryText,
    fontFamily: Typography.regular,
  },
  termsBold: {
    fontFamily: Typography.bold,
    color: Colors.primaryText,
  },
  signUpButton: {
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
  orContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 20,
  },
  orText: {
    fontSize: 14,
    color: '#667085',
    fontFamily: Typography.medium,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 32,
    marginBottom: 10,
  },
  footerText: {
    fontSize: 14,
    color: Colors.primaryText,
    fontFamily: Typography.regular,
  },
  signInLink: {
    fontSize: 14,
    fontFamily: Typography.bold,
    color: Colors.primary,
  },
});
