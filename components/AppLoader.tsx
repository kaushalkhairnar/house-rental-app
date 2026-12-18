import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Easing,
  Modal,
} from 'react-native';
import Colors from '../constants/Colors';
import Typography from '../constants/Typography';
import HouselyLogo from './HouselyLogo';

interface AppLoaderProps {
  visible?: boolean;
  message?: string;
  variant?: 'overlay' | 'inline';
}

export function AppLoader({
  visible = true,
  message = 'Loading...',
  variant = 'overlay',
}: AppLoaderProps) {
  const [spinAnim] = useState(() => new Animated.Value(0));
  const [pulseAnim] = useState(() => new Animated.Value(0.92));
  const [dot1Anim] = useState(() => new Animated.Value(0.35));
  const [dot2Anim] = useState(() => new Animated.Value(0.35));
  const [dot3Anim] = useState(() => new Animated.Value(0.35));

  useEffect(() => {
    if (!visible) return;

    const spinLoop = Animated.loop(
      Animated.timing(spinAnim, {
        toValue: 1,
        duration: 1100,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );

    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.06,
          duration: 700,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0.92,
          duration: 700,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );

    const createDotSequence = (anim: Animated.Value, delay: number) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(anim, {
            toValue: 1,
            duration: 320,
            useNativeDriver: true,
          }),
          Animated.timing(anim, {
            toValue: 0.35,
            duration: 320,
            useNativeDriver: true,
          }),
          Animated.delay(Math.max(0, 480 - delay)),
        ])
      );

    const d1 = createDotSequence(dot1Anim, 0);
    const d2 = createDotSequence(dot2Anim, 160);
    const d3 = createDotSequence(dot3Anim, 320);

    spinLoop.start();
    pulseLoop.start();
    d1.start();
    d2.start();
    d3.start();

    return () => {
      spinLoop.stop();
      pulseLoop.stop();
      d1.stop();
      d2.stop();
      d3.stop();
      spinAnim.setValue(0);
      pulseAnim.setValue(0.92);
      dot1Anim.setValue(0.35);
      dot2Anim.setValue(0.35);
      dot3Anim.setValue(0.35);
    };
  }, [visible, spinAnim, pulseAnim, dot1Anim, dot2Anim, dot3Anim]);

  if (!visible) {
    return null;
  }

  const spin = spinAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const loaderCard = (
    <View style={variant === 'overlay' ? styles.card : styles.inlineCard}>
      <View style={styles.emblemWrap}>
        {/* Rotating Purple Ring */}
        <Animated.View
          style={[
            styles.ring,
            {
              transform: [{ rotate: spin }],
            },
          ]}
        />
        {/* Pulsing Housely Pin Emblem */}
        <Animated.View
          style={[
            styles.logoHolder,
            {
              transform: [{ scale: pulseAnim }],
            },
          ]}
        >
          <HouselyLogo size="small" showText={false} />
        </Animated.View>
      </View>

      {/* Animated Dots */}
      <View style={styles.dotsRow}>
        <Animated.View style={[styles.dot, { opacity: dot1Anim }]} />
        <Animated.View style={[styles.dot, styles.dotMid, { opacity: dot2Anim }]} />
        <Animated.View style={[styles.dot, styles.dotLight, { opacity: dot3Anim }]} />
      </View>

      {!!message && <Text style={styles.message}>{message}</Text>}
    </View>
  );

  if (variant === 'inline') {
    return <View style={styles.inlineContainer}>{loaderCard}</View>;
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
    >
      <View style={styles.backdrop}>{loaderCard}</View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(16, 24, 40, 0.36)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  card: {
    minWidth: 196,
    maxWidth: 260,
    backgroundColor: Colors.white,
    borderRadius: 24,
    paddingHorizontal: 28,
    paddingVertical: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.primaryLight,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.16,
    shadowRadius: 24,
    elevation: 10,
  },
  inlineContainer: {
    paddingVertical: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inlineCard: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 18,
    borderRadius: 20,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  emblemWrap: {
    width: 96,
    height: 96,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    marginBottom: 14,
  },
  ring: {
    position: 'absolute',
    width: 92,
    height: 92,
    borderRadius: 46,
    borderWidth: 3,
    borderColor: Colors.primaryLight,
    borderTopColor: Colors.primary,
    borderRightColor: Colors.secondary,
  },
  logoHolder: {
    width: 74,
    height: 74,
    borderRadius: 37,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 6,
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 10,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: Colors.primary,
  },
  dotMid: {
    backgroundColor: Colors.secondary,
  },
  dotLight: {
    backgroundColor: Colors.primaryMuted,
  },
  message: {
    fontSize: 13,
    fontFamily: Typography.semiBold,
    color: Colors.neutral800,
    textAlign: 'center',
  },
});

export default AppLoader;
