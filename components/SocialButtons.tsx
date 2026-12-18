import React from 'react';
import { View, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Colors from '../constants/Colors';

interface SocialButtonsProps {
  onFacebookPress?: () => void;
  onGooglePress?: () => void;
}

export const SocialButtons: React.FC<SocialButtonsProps> = ({
  onFacebookPress,
  onGooglePress,
}) => {
  const handleFacebook = () => {
    if (onFacebookPress) {
      onFacebookPress();
    } else {
      Alert.alert('Social Sign In', 'Continuing with Facebook authentication...');
    }
  };

  const handleGoogle = () => {
    if (onGooglePress) {
      onGooglePress();
    } else {
      Alert.alert('Social Sign In', 'Continuing with Google authentication...');
    }
  };

  return (
    <View style={styles.container}>
      {/* Facebook Button */}
      <TouchableOpacity
        activeOpacity={0.75}
        onPress={handleFacebook}
        style={styles.socialCircle}
      >
        <Ionicons name="logo-facebook" size={24} color="#1877F2" />
      </TouchableOpacity>

      {/* Google Button */}
      <TouchableOpacity
        activeOpacity={0.75}
        onPress={handleGoogle}
        style={styles.socialCircle}
      >
        <Ionicons name="logo-google" size={22} color="#EA4335" />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  socialCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#EEF2F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default SocialButtons;
