import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Modal,
  TextInput,
  Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import Colors from '../../constants/Colors';
import Typography from '../../constants/Typography';
import { useApp } from '../../context/AppContext';
import AppButton from '../../components/AppButton';

const WEEK_DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = [
  { label: 'August', short: 'Aug', days: 31, startOffset: 1 },
  { label: 'September', short: 'Sep', days: 30, startOffset: 4 },
  { label: 'October', short: 'Oct', days: 31, startOffset: 6 },
];

export default function BookingScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const {
    properties,
    cards,
    selectedCardId,
    setSelectedCardId,
    addBooking,
    withLoader,
  } = useApp();

  const property = useMemo(
    () => properties.find((p) => p.id === id) ?? properties[0],
    [properties, id]
  );

  const [showDateModal, setShowDateModal] = useState(false);
  const [showVoucherInput, setShowVoucherInput] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showPaymentSelector, setShowPaymentSelector] = useState(false);

  const [monthIdx, setMonthIdx] = useState(0);
  const [startDay, setStartDay] = useState(6);
  const [endDay, setEndDay] = useState(9);
  const [dateRangeLabel, setDateRangeLabel] = useState('12 Aug - 12 Sep');
  const [monthsCount, setMonthsCount] = useState(1);

  const [paymentMode, setPaymentMode] = useState<'card' | 'paypal' | null>(
    cards.length > 0 ? 'card' : null
  );
  const [voucherCode, setVoucherCode] = useState('');
  const [appliedDiscountPct, setAppliedDiscountPct] = useState(0);

  const activeCard = cards.find((c) => c.id === selectedCardId) ?? cards[0];

  const currentMonth = MONTHS[monthIdx];
  const calendarCells = useMemo(() => {
    const cells: (number | null)[] = [];
    for (let i = 0; i < currentMonth.startOffset; i++) {
      cells.push(null);
    }
    for (let d = 1; d <= currentMonth.days; d++) {
      cells.push(d);
    }
    return cells;
  }, [currentMonth]);

  const handleDayPress = (day: number) => {
    if (startDay === null || (startDay && endDay && startDay !== endDay)) {
      setStartDay(day);
      setEndDay(day);
    } else if (day < startDay) {
      setStartDay(day);
    } else {
      setEndDay(day);
    }
  };

  const handleSaveDates = () => {
    const nextMonth = MONTHS[(monthIdx + 1) % MONTHS.length];
    const s = String(startDay).padStart(2, '0');
    const e = String(endDay).padStart(2, '0');
    const span = Math.max(1, Math.round((endDay - startDay) / 10) || 1);
    setMonthsCount(span);
    setDateRangeLabel(`${s} ${currentMonth.short} - ${e} ${nextMonth.short}`);
    setShowDateModal(false);
  };

  const handleApplyVoucher = () => {
    const clean = voucherCode.trim().toUpperCase();
    if (clean === 'HOUSELY20' || clean === 'SAVE20') {
      setAppliedDiscountPct(20);
      setShowVoucherInput(false);
      Alert.alert('Voucher Applied', '20% cashback discount applied to your booking!');
    } else {
      Alert.alert('Invalid Code', 'Try voucher code HOUSELY20 for 20% off.');
    }
  };

  const subtotal = property.price * monthsCount;
  const discount = Math.round((subtotal * appliedDiscountPct) / 100);
  const tax = 10;
  const total = Math.max(0, subtotal - discount + tax);

  const handleConfirmAndPay = () => {
    if (!paymentMode) {
      Alert.alert('Payment Method', 'Please select or add a payment method first.');
      return;
    }

    const payLabel =
      paymentMode === 'paypal'
        ? 'PayPal'
        : activeCard
        ? `•••• ${activeCard.last4}`
        : 'Card';

    withLoader(
      () => {
        addBooking({
          propertyId: property.id,
          propertyName: property.name,
          location: property.location,
          imageUrl: property.imageUrl,
          dateRange: dateRangeLabel,
          months: monthsCount,
          monthlyPrice: property.price,
          tax,
          totalPrice: total,
          paymentLabel: payLabel,
          status: 'upcoming',
          badgeLabel: 'Checkin',
          agentPhone: property.agent.phone,
          voucherCode: appliedDiscountPct > 0 ? voucherCode.trim() : undefined,
        });

        setShowSuccessModal(true);
      },
      'Confirming and paying...',
      650
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <StatusBar style="dark" />

      {/* Top Bar */}
      <View style={styles.topBar}>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)/home'))}
          style={styles.backBtn}
        >
          <Ionicons name="arrow-back" size={22} color={Colors.neutral800} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Booking</Text>
        <View style={styles.backBtn} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Property Summary Card */}
        <View style={styles.summaryCard}>
          <Image source={{ uri: property.imageUrl }} style={styles.summaryThumb} />
          <View style={styles.summaryBody}>
            <Text style={styles.summaryTitle} numberOfLines={1}>
              {property.name}
            </Text>
            <View style={styles.summaryLocRow}>
              <Ionicons name="location-outline" size={14} color={Colors.neutral400} />
              <Text style={styles.summaryLoc} numberOfLines={1}>
                {property.location}
              </Text>
            </View>
            <View style={styles.summaryBottomRow}>
              <Text style={styles.summaryPrice}>
                ${property.price.toLocaleString()}
                <Text style={styles.summaryPeriod}>/{property.period}</Text>
              </Text>
              <View style={styles.ratingRow}>
                <Ionicons name="star" size={12} color={Colors.promoAccent} />
                <Text style={styles.ratingText}>{property.rating.toFixed(1)}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Period Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Period</Text>
          <TouchableOpacity
            activeOpacity={0.75}
            onPress={() => setShowDateModal(true)}
            style={styles.periodRow}
          >
            <View style={styles.periodLeft}>
              <View style={styles.purpleCircle}>
                <Ionicons name="calendar-outline" size={20} color={Colors.primary} />
              </View>
              <View>
                <Text style={styles.periodLabel}>Date</Text>
                <Text style={styles.periodValue}>{dateRangeLabel}</Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color={Colors.neutral400} />
          </TouchableOpacity>
          <View style={styles.divider} />
          <Text style={styles.periodHint}>
            Make sure to check your date before making any sort of payments
          </Text>
        </View>

        {/* Payments Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Payments</Text>

          {paymentMode === 'card' && activeCard && !showPaymentSelector ? (
            <View style={styles.selectedPayRow}>
              <View style={styles.selectedPayLeft}>
                <View style={styles.mcBadge}>
                  <View style={[styles.mcDot, { backgroundColor: '#EB001B' }]} />
                  <View style={[styles.mcDot, { backgroundColor: '#F79E1B', marginLeft: -8 }]} />
                </View>
                <Text style={styles.cardMask}>••••••••••• {activeCard.last4}</Text>
              </View>
              <TouchableOpacity onPress={() => setShowPaymentSelector(true)}>
                <Text style={styles.editText}>Edit</Text>
              </TouchableOpacity>
            </View>
          ) : paymentMode === 'paypal' && !showPaymentSelector ? (
            <View style={styles.selectedPayRow}>
              <View style={styles.selectedPayLeft}>
                <View style={styles.purpleCircle}>
                  <Ionicons name="logo-paypal" size={18} color="#003087" />
                </View>
                <Text style={styles.cardMask}>PayPal Account</Text>
              </View>
              <TouchableOpacity onPress={() => setShowPaymentSelector(true)}>
                <Text style={styles.editText}>Edit</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.paymentOptions}>
              <TouchableOpacity
                activeOpacity={0.75}
                onPress={() => {
                  if (cards.length > 0) {
                    setSelectedCardId(cards[0].id);
                    setPaymentMode('card');
                    setShowPaymentSelector(false);
                  } else {
                    router.push('/booking/add-card');
                  }
                }}
                style={styles.payOptionRow}
              >
                <View style={styles.payOptionLeft}>
                  <View style={styles.purpleCircle}>
                    <Ionicons name="card-outline" size={20} color={Colors.primary} />
                  </View>
                  <Text style={styles.payOptionText}>
                    {activeCard ? `Card •••• ${activeCard.last4}` : 'Credit or Debit card'}
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={() => router.push('/booking/add-card')}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Ionicons name="add" size={22} color={Colors.neutral800} />
                </TouchableOpacity>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.75}
                onPress={() => {
                  setPaymentMode('paypal');
                  setShowPaymentSelector(false);
                }}
                style={styles.payOptionRow}
              >
                <View style={styles.payOptionLeft}>
                  <View style={styles.purpleCircle}>
                    <Ionicons name="logo-paypal" size={18} color="#003087" />
                  </View>
                  <Text style={styles.payOptionText}>Paypal</Text>
                </View>
                <Ionicons name="add" size={22} color={Colors.neutral800} />
              </TouchableOpacity>
            </View>
          )}

          <View style={styles.divider} />

          {!showVoucherInput ? (
            <TouchableOpacity onPress={() => setShowVoucherInput(true)}>
              <Text style={styles.voucherLink}>
                {appliedDiscountPct > 0
                  ? `Voucher Applied (-${appliedDiscountPct}%)`
                  : 'Enter a Voucher'}
              </Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.voucherInputRow}>
              <TextInput
                value={voucherCode}
                onChangeText={setVoucherCode}
                placeholder="Try HOUSELY20"
                placeholderTextColor={Colors.neutral400}
                autoCapitalize="characters"
                style={styles.voucherInput}
              />
              <TouchableOpacity onPress={handleApplyVoucher} style={styles.voucherApplyBtn}>
                <Text style={styles.voucherApplyText}>Apply</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Price Details */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Price Details</Text>
          <View style={styles.priceRows}>
            <View style={styles.priceLine}>
              <Text style={styles.priceLabel}>Period time</Text>
              <Text style={styles.priceVal}>
                {monthsCount} {monthsCount === 1 ? 'Month' : 'Months'}
              </Text>
            </View>
            <View style={styles.priceLine}>
              <Text style={styles.priceLabel}>Monthly payment</Text>
              <Text style={styles.priceVal}>${subtotal.toFixed(2)}</Text>
            </View>
            {discount > 0 && (
              <View style={styles.priceLine}>
                <Text style={styles.priceLabel}>Voucher Discount</Text>
                <Text style={[styles.priceVal, { color: Colors.success }]}>
                  -${discount.toFixed(2)}
                </Text>
              </View>
            )}
            <View style={styles.priceLine}>
              <Text style={styles.priceLabel}>Tax</Text>
              <Text style={styles.priceVal}>${tax.toFixed(2)}</Text>
            </View>
            <View style={[styles.priceLine, styles.totalLine]}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalVal}>${total.toFixed(2)}</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Confirm & Pay CTA */}
      <SafeAreaView style={styles.footerBar} edges={['bottom']}>
        <AppButton title="Confirm and Pay" onPress={handleConfirmAndPay} />
      </SafeAreaView>

      {/* Select Date Bottom Sheet Modal */}
      <Modal
        visible={showDateModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowDateModal(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.dateSheet}>
            <View style={styles.sheetHandle} />
            <Text style={styles.sheetTitle}>Select Date</Text>

            <View style={styles.calHeaderInfo}>
              <View style={styles.purpleCircle}>
                <Ionicons name="calendar-outline" size={20} color={Colors.primary} />
              </View>
              <View>
                <Text style={styles.calHeaderTitle}>Calendar</Text>
                <Text style={styles.calHeaderSub}>Set time on your calendar</Text>
              </View>
            </View>

            <View style={styles.divider} />

            {/* Month Navigator */}
            <View style={styles.monthNav}>
              <Text style={styles.monthLabel}>{currentMonth.label} 2026</Text>
              <View style={styles.monthArrows}>
                <TouchableOpacity
                  onPress={() => setMonthIdx((m) => (m - 1 + MONTHS.length) % MONTHS.length)}
                  style={styles.monthArrowBtn}
                >
                  <Ionicons name="chevron-back" size={16} color={Colors.neutral800} />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => setMonthIdx((m) => (m + 1) % MONTHS.length)}
                  style={styles.monthArrowBtn}
                >
                  <Ionicons name="chevron-forward" size={16} color={Colors.neutral800} />
                </TouchableOpacity>
              </View>
            </View>

            {/* Week Days Header */}
            <View style={styles.weekRow}>
              {WEEK_DAYS.map((day) => (
                <Text key={day} style={styles.weekDayText}>
                  {day}
                </Text>
              ))}
            </View>

            {/* Calendar Grid */}
            <View style={styles.daysGrid}>
              {calendarCells.map((day, idx) => {
                if (!day) {
                  return <View key={`empty-${idx}`} style={styles.dayCell} />;
                }
                const isEndpoint = day === startDay || day === endDay;
                const isInRange = day > startDay && day < endDay;
                return (
                  <TouchableOpacity
                    key={`day-${day}`}
                    activeOpacity={0.75}
                    onPress={() => handleDayPress(day)}
                    style={[
                      styles.dayCell,
                      isInRange && styles.dayCellInRange,
                      isEndpoint && styles.dayCellEndpoint,
                    ]}
                  >
                    <Text
                      style={[
                        styles.dayText,
                        isEndpoint && styles.dayTextEndpoint,
                      ]}
                    >
                      {day}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <View style={styles.saveDateWrap}>
              <AppButton title="Save" onPress={handleSaveDates} />
            </View>
          </View>
        </View>
      </Modal>

      {/* Reserve Success Modal */}
      <Modal
        visible={showSuccessModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowSuccessModal(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.successSheet}>
            <View style={styles.sheetHandle} />

            {/* Receipt Success Illustration */}
            <View style={styles.successCircle}>
              <View style={styles.receiptCard}>
                <View style={styles.receiptTopTag}>
                  <Text style={styles.receiptTagText}>Success</Text>
                </View>
                <View style={styles.receiptCheckCircle}>
                  <Ionicons name="checkmark" size={28} color={Colors.primaryDark} />
                </View>
                <View style={styles.receiptFooterRow}>
                  <Text style={styles.receiptFooterLabel}>TOTAL</Text>
                  <Text style={styles.receiptFooterVal}>${total}</Text>
                </View>
                <View style={styles.receiptBottomBar} />
              </View>
            </View>

            <Text style={styles.successTitle}>Yey, your booking success</Text>
            <Text style={styles.successSubtitle}>
              you have successfully booked a property,{'\n'}enjoy your property
            </Text>

            <View style={styles.successBtnWrap}>
              <AppButton
                title="Explore more"
                onPress={() => {
                  setShowSuccessModal(false);
                  router.replace('/(tabs)/bookings');
                }}
              />
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.surface,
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
    paddingBottom: 28,
  },
  summaryCard: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: Colors.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.neutral200,
    padding: 10,
    marginTop: 6,
  },
  summaryThumb: {
    width: 88,
    height: 75,
    borderRadius: 8,
    backgroundColor: Colors.neutral200,
  },
  summaryBody: {
    flex: 1,
    justifyContent: 'center',
    gap: 4,
  },
  summaryTitle: {
    fontSize: 14,
    fontFamily: Typography.semiBold,
    color: Colors.neutral800,
  },
  summaryLocRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  summaryLoc: {
    flex: 1,
    fontSize: 11,
    fontFamily: Typography.regular,
    color: Colors.neutral400,
  },
  summaryBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  summaryPrice: {
    fontSize: 12,
    fontFamily: Typography.semiBold,
    color: Colors.neutral800,
  },
  summaryPeriod: {
    fontSize: 10,
    fontFamily: Typography.regular,
    color: Colors.neutral400,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  ratingText: {
    fontSize: 11,
    fontFamily: Typography.bold,
    color: Colors.neutral800,
  },
  section: {
    marginTop: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: Typography.semiBold,
    color: Colors.neutral800,
    marginBottom: 14,
  },
  periodRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  periodLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  purpleCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#F4EBFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  periodLabel: {
    fontSize: 12,
    fontFamily: Typography.regular,
    color: Colors.neutral400,
  },
  periodValue: {
    fontSize: 14,
    fontFamily: Typography.semiBold,
    color: Colors.neutral800,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.borderLight,
    marginVertical: 12,
  },
  periodHint: {
    fontSize: 12,
    fontFamily: Typography.regular,
    color: Colors.neutral400,
    lineHeight: 18,
  },
  selectedPayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  selectedPayLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  mcBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    width: 40,
  },
  mcDot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    opacity: 0.9,
  },
  cardMask: {
    fontSize: 14,
    fontFamily: Typography.medium,
    color: Colors.neutral800,
  },
  editText: {
    fontSize: 12,
    fontFamily: Typography.semiBold,
    color: Colors.neutral800,
  },
  paymentOptions: {
    gap: 12,
  },
  payOptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  payOptionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  payOptionText: {
    fontSize: 14,
    fontFamily: Typography.regular,
    color: Colors.neutral800,
  },
  voucherLink: {
    fontSize: 12,
    fontFamily: Typography.semiBold,
    color: Colors.neutral800,
    textDecorationLine: 'underline',
  },
  voucherInputRow: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
  },
  voucherInput: {
    flex: 1,
    height: 44,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.neutral300,
    paddingHorizontal: 12,
    fontSize: 13,
    fontFamily: Typography.medium,
    color: Colors.neutral800,
    backgroundColor: Colors.white,
  },
  voucherApplyBtn: {
    height: 44,
    paddingHorizontal: 18,
    borderRadius: 10,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  voucherApplyText: {
    fontSize: 13,
    fontFamily: Typography.semiBold,
    color: Colors.white,
  },
  priceRows: {
    gap: 10,
  },
  priceLine: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  priceLabel: {
    fontSize: 12,
    fontFamily: Typography.medium,
    color: Colors.neutral400,
  },
  priceVal: {
    fontSize: 12,
    fontFamily: Typography.semiBold,
    color: Colors.neutral800,
  },
  totalLine: {
    marginTop: 6,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  totalLabel: {
    fontSize: 13,
    fontFamily: Typography.semiBold,
    color: Colors.neutral800,
  },
  totalVal: {
    fontSize: 16,
    fontFamily: Typography.bold,
    color: Colors.primaryDark,
  },
  footerBar: {
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 14,
    backgroundColor: Colors.white,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(16, 24, 40, 0.45)',
    justifyContent: 'flex-end',
  },
  dateSheet: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 28,
  },
  sheetHandle: {
    width: 44,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.neutral200,
    alignSelf: 'center',
    marginBottom: 16,
  },
  sheetTitle: {
    fontSize: 16,
    fontFamily: Typography.semiBold,
    color: Colors.neutral800,
    textAlign: 'center',
    marginBottom: 18,
  },
  calHeaderInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  calHeaderTitle: {
    fontSize: 14,
    fontFamily: Typography.semiBold,
    color: Colors.neutral800,
  },
  calHeaderSub: {
    fontSize: 12,
    fontFamily: Typography.regular,
    color: Colors.neutral400,
  },
  monthNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
    marginBottom: 14,
  },
  monthLabel: {
    fontSize: 18,
    fontFamily: Typography.semiBold,
    color: Colors.neutral800,
  },
  monthArrows: {
    flexDirection: 'row',
    gap: 10,
  },
  monthArrowBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.neutral800,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
    marginBottom: 10,
  },
  weekDayText: {
    width: '14.28%',
    textAlign: 'center',
    fontSize: 13,
    fontFamily: Typography.medium,
    color: Colors.neutral800,
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: 8,
  },
  dayCell: {
    width: '14.28%',
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
  },
  dayCellInRange: {
    backgroundColor: Colors.primaryTint,
  },
  dayCellEndpoint: {
    backgroundColor: Colors.primaryDark,
  },
  dayText: {
    fontSize: 14,
    fontFamily: Typography.regular,
    color: Colors.neutral800,
  },
  dayTextEndpoint: {
    color: Colors.white,
    fontFamily: Typography.semiBold,
  },
  saveDateWrap: {
    marginTop: 22,
  },
  successSheet: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 32,
    alignItems: 'center',
  },
  successCircle: {
    width: 190,
    height: 190,
    borderRadius: 95,
    backgroundColor: '#F4EBFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
    marginBottom: 24,
  },
  receiptCard: {
    width: 112,
    height: 132,
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 12,
    justifyContent: 'space-between',
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
    overflow: 'hidden',
  },
  receiptTopTag: {
    alignItems: 'center',
  },
  receiptTagText: {
    fontSize: 10,
    fontFamily: Typography.semiBold,
    color: Colors.neutral400,
  },
  receiptCheckCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.primaryLight,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
  },
  receiptFooterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  receiptFooterLabel: {
    fontSize: 8,
    fontFamily: Typography.medium,
    color: Colors.neutral400,
  },
  receiptFooterVal: {
    fontSize: 10,
    fontFamily: Typography.bold,
    color: Colors.neutral800,
  },
  receiptBottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 10,
    backgroundColor: Colors.primary,
  },
  successTitle: {
    fontSize: 20,
    fontFamily: Typography.semiBold,
    color: Colors.neutral800,
    textAlign: 'center',
    marginBottom: 10,
  },
  successSubtitle: {
    fontSize: 14,
    fontFamily: Typography.regular,
    color: Colors.neutral400,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 28,
  },
  successBtnWrap: {
    width: '100%',
  },
});
