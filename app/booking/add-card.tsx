import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import Colors from '../../constants/Colors';
import Typography from '../../constants/Typography';
import { useApp } from '../../context/AppContext';
import AppButton from '../../components/AppButton';

export default function AddNewCardScreen() {
  const router = useRouter();
  const { addCard, withLoader } = useApp();

  const [name, setName] = useState('Brooklyn Simmons');
  const [cardNumber, setCardNumber] = useState('1234 5678 9101 1121');
  const [expiry, setExpiry] = useState('06/28');
  const [cvv, setCvv] = useState('313');

  const formatCardInput = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 16);
    const groups = digits.match(/.{1,4}/g);
    setCardNumber(groups ? groups.join(' ') : '');
  };

  const formatExpiryInput = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 4);
    if (digits.length > 2) {
      setExpiry(`${digits.slice(0, 2)}/${digits.slice(2)}`);
    } else {
      setExpiry(digits);
    }
  };

  const handleAddCard = () => {
    const digits = cardNumber.replace(/\D/g, '');
    if (!name.trim() || digits.length < 12 || expiry.length < 4 || cvv.length < 3) {
      Alert.alert('Invalid Card Details', 'Please fill in all credit card fields properly.');
      return;
    }

    withLoader(
      () => {
        addCard({
          brand: 'mastercard',
          holderName: name.trim(),
          last4: digits.slice(-4),
          cardNumber: cardNumber.trim(),
          expiry: expiry.trim(),
        });

        if (router.canGoBack()) {
          router.back();
        } else {
          router.replace('/(tabs)/home');
        }
      },
      'Saving card...',
      500
    );
  };

  const cardGroups = (cardNumber || '•••• •••• •••• ••••').split(' ');

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Top Bar */}
        <View style={styles.topBar}>
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)/home'))}
            style={styles.backBtn}
          >
            <Ionicons name="arrow-back" size={22} color={Colors.neutral800} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Add Card</Text>
          <View style={styles.backBtn} />
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Live Credit Card Preview */}
          <View style={styles.cardPreview}>
            <View style={styles.cardGlowTop} />
            <View style={styles.cardGlowBottom} />

            <View style={styles.cardTopRow}>
              <Text style={styles.cardType}>Credit Card</Text>
              <View style={styles.mcBadge}>
                <View style={[styles.mcDot, { backgroundColor: '#EB001B' }]} />
                <View style={[styles.mcDot, { backgroundColor: '#F79E1B', marginLeft: -10 }]} />
              </View>
            </View>

            <View style={styles.cardNumberRow}>
              {cardGroups.map((grp, idx) => (
                <Text key={`grp-${idx}`} style={styles.cardNumberText}>
                  {grp}
                </Text>
              ))}
            </View>

            <View style={styles.cardBottomRow}>
              <Text style={styles.cardHolderText}>{name || 'Card Holder'}</Text>
              <Text style={styles.cardExpiryText}>{expiry || 'MM/YY'}</Text>
            </View>
          </View>

          {/* Form Fields */}
          <View style={styles.form}>
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Name</Text>
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="Brooklyn Simmons"
                placeholderTextColor={Colors.neutral400}
                style={styles.input}
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Card Number</Text>
              <TextInput
                value={cardNumber}
                onChangeText={formatCardInput}
                placeholder="1234 5678 9101 1121"
                placeholderTextColor={Colors.neutral400}
                keyboardType="number-pad"
                style={styles.input}
              />
            </View>

            <View style={styles.splitRow}>
              <View style={[styles.fieldGroup, styles.halfField]}>
                <Text style={styles.fieldLabel}>Expired</Text>
                <TextInput
                  value={expiry}
                  onChangeText={formatExpiryInput}
                  placeholder="06/28"
                  placeholderTextColor={Colors.neutral400}
                  keyboardType="number-pad"
                  style={styles.input}
                />
              </View>

              <View style={[styles.fieldGroup, styles.halfField]}>
                <Text style={styles.fieldLabel}>Cvv</Text>
                <TextInput
                  value={cvv}
                  onChangeText={(t) => setCvv(t.replace(/\D/g, '').slice(0, 4))}
                  placeholder="313"
                  placeholderTextColor={Colors.neutral400}
                  keyboardType="number-pad"
                  secureTextEntry
                  style={styles.input}
                />
              </View>
            </View>
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <AppButton title="Add card" onPress={handleAddCard} />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.surface,
  },
  flex: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  backBtn: {
    width: 32,
    height: 32,
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 16,
    fontFamily: Typography.semiBold,
    color: Colors.neutral800,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  cardPreview: {
    height: 205,
    borderRadius: 14,
    backgroundColor: '#8E2681',
    padding: 20,
    justifyContent: 'space-between',
    marginTop: 8,
    marginBottom: 28,
    overflow: 'hidden',
    position: 'relative',
  },
  cardGlowTop: {
    position: 'absolute',
    right: -40,
    top: -50,
    width: 210,
    height: 210,
    borderRadius: 105,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
  },
  cardGlowBottom: {
    position: 'absolute',
    left: -30,
    bottom: -70,
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardType: {
    fontSize: 14,
    fontFamily: Typography.medium,
    color: Colors.white,
  },
  mcBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  mcDot: {
    width: 26,
    height: 26,
    borderRadius: 13,
    opacity: 0.92,
  },
  cardNumberRow: {
    flexDirection: 'row',
    gap: 16,
  },
  cardNumberText: {
    fontSize: 16,
    fontFamily: Typography.regular,
    color: Colors.white,
    letterSpacing: 1,
  },
  cardBottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardHolderText: {
    fontSize: 14,
    fontFamily: Typography.regular,
    color: Colors.white,
  },
  cardExpiryText: {
    fontSize: 12,
    fontFamily: Typography.regular,
    color: Colors.white,
  },
  form: {
    gap: 16,
  },
  fieldGroup: {
    gap: 6,
  },
  fieldLabel: {
    fontSize: 14,
    fontFamily: Typography.semiBold,
    color: Colors.neutral800,
  },
  input: {
    height: 52,
    backgroundColor: Colors.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.neutral300,
    paddingHorizontal: 16,
    fontSize: 14,
    fontFamily: Typography.regular,
    color: Colors.neutral800,
  },
  splitRow: {
    flexDirection: 'row',
    gap: 14,
  },
  halfField: {
    flex: 1,
  },
  footer: {
    paddingHorizontal: 24,
    paddingBottom: 20,
    paddingTop: 10,
  },
});
