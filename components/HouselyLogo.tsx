import React from 'react';
import { View, Text, StyleSheet, ViewStyle, StyleProp } from 'react-native';
import Colors from '../constants/Colors';
import Typography from '../constants/Typography';

interface HouselyLogoProps {
  size?: 'small' | 'medium' | 'large';
  showText?: boolean;
  style?: StyleProp<ViewStyle>;
}

export const HouselyLogo: React.FC<HouselyLogoProps> = ({
  size = 'large',
  showText = true,
  style,
}) => {
  const isLarge = size === 'large';
  const isSmall = size === 'small';

  const pinWidth = isLarge ? 84 : isSmall ? 44 : 64;
  const pinHeight = isLarge ? 104 : isSmall ? 54 : 80;
  const fontSize = isLarge ? 22 : isSmall ? 15 : 18;

  return (
    <View style={[styles.container, style]}>
      {/* Pin Container with Shadow Glow */}
      <View style={[styles.pinWrapper, { width: pinWidth, height: pinHeight + 16 }]}>
        {/* Main Pin Shape */}
        <View
          style={[
            styles.pinBody,
            {
              width: pinWidth,
              height: pinHeight,
              borderRadius: pinWidth / 2,
            },
          ]}
        >
          {/* House Silhouette Cutout inside Pin */}
          <View
            style={[
              styles.houseContainer,
              {
                width: pinWidth * 0.52,
                height: pinWidth * 0.52,
              },
            ]}
          >
            {/* House Roof & Body */}
            <View style={styles.houseShape}>
              {/* Door notch */}
              <View style={styles.houseDoor} />
            </View>
          </View>
        </View>

        {/* Soft shadow reflection ellipse beneath the pin */}
        <View
          style={[
            styles.pinShadow,
            {
              width: pinWidth * 0.7,
              height: 10,
              bottom: 0,
            },
          ]}
        />
      </View>

      {/* Brand Text */}
      {showText && (
        <Text style={[styles.brandText, { fontSize, marginTop: isLarge ? 28 : 12 }]}>
          HOUSELY
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  pinWrapper: {
    alignItems: 'center',
    justifyContent: 'flex-start',
    position: 'relative',
  },
  pinBody: {
    backgroundColor: Colors.primary,
    borderBottomRightRadius: 4, // creates subtle teardrop taper feel
    transform: [{ rotate: '-45deg' }],
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.28,
    shadowRadius: 14,
    elevation: 8,
  },
  houseContainer: {
    transform: [{ rotate: '45deg' }], // counter-rotate content
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.white,
    borderRadius: 14,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    position: 'relative',
  },
  houseShape: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: 6,
  },
  houseDoor: {
    width: '36%',
    height: 4,
    backgroundColor: Colors.primary,
    borderRadius: 2,
  },
  pinShadow: {
    position: 'absolute',
    backgroundColor: '#EBE5FA',
    borderRadius: 10,
    opacity: 0.9,
  },
  brandText: {
    fontFamily: Typography.extraBold,
    color: Colors.primaryText,
    letterSpacing: 4,
    textAlign: 'center',
  },
});

export default HouselyLogo;
