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

export default function LoginScreen() {
  const router = useRouter();
  const { email: prefilledEmail, role: prefilledRole } = useLocalSearchParams<{
    email?: string;
    role?: string;
  }>();
  const { withLoader, signIn } = useApp();

  const [role, setRole] = useState<AuthRole>(
    prefilledRole === 'owner' ? 'owner' : 'renter'
  );
  const [email, setEmail] = useState(prefilledEmail ?? '');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);

  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleRoleChange = (nextRole: AuthRole) => {
    setRole(nextRole);
    setEmailError('');
    setPasswordError('');
  };

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/onboarding');
    }
  };

  const handleLogin = () => {
    let isValid = true;
    setEmailError('');
    setPasswordError('');

    if (!email.trim()) {
      setEmailError('Please enter your email address');
      isValid = false;
    } else if (!email.includes('@')) {
      setEmailError('Please enter a valid email address');
      isValid = false;
    }

    if (!password.trim()) {
      setPasswordError('The entered password is wrong !');
      isValid = false;
    } else if (password.length < 6) {
      setPasswordError('The entered password is wrong !');
      isValid = false;
    }

    if (!isValid) return;

    // Strict login via Node.js backend: unregistered users cannot log in
    setIsLoading(true);
    withLoader(
      async () => {
        try {
          await signIn(email.trim(), password, role);
          router.replace(role === 'owner' ? '/owner/dashboard' : '/(tabs)/home');
        } catch (err: any) {
          if (err instanceof ApiError) {
            if (err.code === 'USER_NOT_FOUND' || err.status === 404) {
              setEmailError(err.message);
              Alert.alert(
                role === 'owner' ? 'Owner Not Found' : 'User Not Found',
                role === 'owner'
                  ? 'No owner account found with this email. Please register as an Owner first.'
                  : 'No account found with this email. Please register first.',
                [
                  { text: 'Cancel', style: 'cancel' },
                  {
                    text: 'Sign Up',
                    onPress: () =>
                      router.push({
                        pathname: '/(auth)/signup',
                        params: { role },
                      }),
                  },
                ]
              );
            } else if (err.code === 'ROLE_MISMATCH' || err.status === 403) {
              const targetRole: AuthRole = role === 'owner' ? 'renter' : 'owner';
              setEmailError(err.message);
              Alert.alert('Account Role Mismatch', err.message, [
                { text: 'Cancel', style: 'cancel' },
                {
                  text: `Switch to ${targetRole === 'owner' ? 'Owner' : 'User'} Tab`,
                  onPress: () => handleRoleChange(targetRole),
                },
              ]);
            } else if (err.code === 'NETWORK_ERROR' || err.status === 0) {
              Alert.alert('Connection Error', err.message);
            } else {
              setPasswordError(err.message || 'The entered password is wrong !');
            }
          } else {
            setPasswordError(err?.message || 'Unable to sign in.');
          }
        } finally {
          setIsLoading(false);
        }
      },
      role === 'owner' ? 'Signing in to Owner Portal...' : 'Signing in...',
      450
    );
  };

  const handleForgotPassword = () => {
    router.push('/(auth)/forgot-password');
  };

  const handleGoToSignUp = () => {
    router.push({
      pathname: '/(auth)/signup',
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
            <Text style={styles.heading}>Welcome Back !</Text>
            <Text style={styles.subtitle}>
              {role === 'owner'
                ? 'Sign in as Property Owner to post\nand manage your rental listings'
                : 'Sign in with your email and password\nor social media to continue'}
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

            {/* Password Input */}
            <AppInput
              label="Password"
              placeholder="Enter your password"
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                if (passwordError) setPasswordError('');
              }}
              isPassword
              error={passwordError}
            />

            {/* Remember Me & Forgot Password Row */}
            <View style={styles.optionsRow}>
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => setRememberMe(!rememberMe)}
                style={styles.rememberMeContainer}
              >
                <View
                  style={[
                    styles.checkbox,
                    rememberMe && styles.checkboxActive,
                  ]}
                >
                  {rememberMe && (
                    <Ionicons name="checkmark" size={13} color={Colors.white} />
                  )}
                </View>
                <Text style={styles.rememberMeText}>Remember me</Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.7}
                onPress={handleForgotPassword}
              >
                <Text style={styles.forgotPasswordText}>Forgot password ?</Text>
              </TouchableOpacity>
            </View>

            {/* Sign in Button */}
            <AppButton
              title={role === 'owner' ? 'Sign in as Owner' : 'Sign in'}
              onPress={handleLogin}
              loading={isLoading}
              style={styles.signInButton}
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
            <Text style={styles.footerText}>Don’t have account ? </Text>
            <TouchableOpacity activeOpacity={0.7} onPress={handleGoToSignUp}>
              <Text style={styles.signUpLink}>Sign up</Text>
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
  formContainer: {
    width: '100%',
  },
  optionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 2,
    marginBottom: 24,
  },
  rememberMeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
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
  rememberMeText: {
    fontSize: 14,
    color: Colors.primaryText,
    fontFamily: Typography.medium,
  },
  forgotPasswordText: {
    fontSize: 14,
    color: Colors.primary,
    fontFamily: Typography.medium,
  },
  signInButton: {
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
    marginVertical: 22,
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
    marginTop: 36,
    marginBottom: 10,
  },
  footerText: {
    fontSize: 14,
    color: Colors.primaryText,
    fontFamily: Typography.regular,
  },
  signUpLink: {
    fontSize: 14,
    fontFamily: Typography.bold,
    color: Colors.primary,
  },
});
