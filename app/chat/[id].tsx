import React, { useState, useMemo, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  TextInput,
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

export default function ChatDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { chats, properties, sendMessage } = useApp();
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);

  const thread = useMemo(
    () => chats.find((c) => c.id === id) ?? chats[0],
    [chats, id]
  );

  const [draft, setDraft] = useState('');

  const handleSend = () => {
    if (!draft.trim() || !thread) return;
    sendMessage(thread.id, draft);
    setDraft('');
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 80);
  };

  if (!thread) {
    return null;
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Top Profile Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => (router.canGoBack() ? router.back() : router.replace('/messages'))}
              style={styles.backBtn}
            >
              <Ionicons name="arrow-back" size={22} color={Colors.neutral800} />
            </TouchableOpacity>
            <Image source={{ uri: thread.avatar }} style={styles.avatar} />
            <View>
              <Text style={styles.agentName}>{thread.name}</Text>
              <View style={styles.onlineRow}>
                <View
                  style={[
                    styles.onlineDot,
                    { backgroundColor: thread.online ? Colors.success : Colors.neutral400 },
                  ]}
                />
                <Text style={styles.onlineText}>
                  {thread.online ? 'Online' : 'Offline'}
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.headerActions}>
            <TouchableOpacity
              onPress={() => Alert.alert('Voice Call', `Calling ${thread.name}...`)}
              style={styles.circleAction}
            >
              <Ionicons name="call-outline" size={18} color={Colors.primaryDark} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => Alert.alert('Video Call', `Starting video tour with ${thread.name}...`)}
              style={styles.circleAction}
            >
              <Ionicons name="videocam-outline" size={19} color={Colors.primaryDark} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Messages Thread */}
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={styles.threadContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.dayBadge}>
            <Text style={styles.dayText}>Today</Text>
          </View>

          {thread.messages.map((msg) => {
            const attachedProperty = msg.propertyId
              ? properties.find((p) => p.id === msg.propertyId)
              : undefined;
            const isMe = msg.sender === 'me';

            return (
              <View key={msg.id} style={styles.msgGroup}>
                {attachedProperty && (
                  <TouchableOpacity
                    activeOpacity={0.9}
                    onPress={() => router.push(`/property/${attachedProperty.id}`)}
                    style={[
                      styles.propertyPreviewCard,
                      isMe ? styles.alignRight : styles.alignLeft,
                    ]}
                  >
                    <Image
                      source={{ uri: attachedProperty.imageUrl }}
                      style={styles.previewImage}
                    />
                    <View style={styles.previewOverlay} />
                    <View style={styles.previewPricePill}>
                      <Text style={styles.previewPrice}>
                        ${attachedProperty.price.toLocaleString()}
                        <Text style={styles.previewPeriod}>/{attachedProperty.period}</Text>
                      </Text>
                    </View>
                    <View style={styles.previewInfo}>
                      <Text style={styles.previewTitle} numberOfLines={1}>
                        {attachedProperty.name}
                      </Text>
                      <Text style={styles.previewCity} numberOfLines={1}>
                        {attachedProperty.city}
                      </Text>
                    </View>
                  </TouchableOpacity>
                )}

                {isMe ? (
                  <View style={styles.meWrap}>
                    <View style={styles.meBubble}>
                      <Text style={styles.meText}>{msg.text}</Text>
                    </View>
                    <Text style={styles.timeText}>{msg.time}</Text>
                  </View>
                ) : (
                  <View style={styles.agentWrap}>
                    <Image source={{ uri: thread.avatar }} style={styles.msgAvatar} />
                    <View style={styles.agentBubbleCol}>
                      <View style={styles.agentBubble}>
                        <Text style={styles.agentText}>{msg.text}</Text>
                      </View>
                      <Text style={styles.timeText}>{msg.time}</Text>
                    </View>
                  </View>
                )}
              </View>
            );
          })}
        </ScrollView>

        {/* Bottom Message Composer */}
        <View style={styles.composerBar}>
          <TouchableOpacity
            onPress={() => Alert.alert('Attachments', 'Share property link or photo.')}
            style={styles.plusBtn}
          >
            <Ionicons name="add" size={24} color={Colors.neutral800} />
          </TouchableOpacity>
          <TextInput
            value={draft}
            onChangeText={setDraft}
            placeholder="Write a message..."
            placeholderTextColor={Colors.neutral400}
            style={styles.composerInput}
            returnKeyType="send"
            onSubmitEditing={handleSend}
          />
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={handleSend}
            style={styles.sendBtn}
          >
            <Ionicons name="send" size={18} color={Colors.white} />
          </TouchableOpacity>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
    backgroundColor: Colors.white,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  backBtn: {
    width: 32,
    height: 32,
    justifyContent: 'center',
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.neutral200,
  },
  agentName: {
    fontSize: 15,
    fontFamily: Typography.semiBold,
    color: Colors.neutral800,
  },
  onlineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 2,
  },
  onlineDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  onlineText: {
    fontSize: 12,
    fontFamily: Typography.regular,
    color: Colors.neutral400,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  circleAction: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F4EBFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  threadContent: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    gap: 14,
  },
  dayBadge: {
    alignSelf: 'center',
    marginBottom: 4,
  },
  dayText: {
    fontSize: 12,
    fontFamily: Typography.medium,
    color: Colors.neutral400,
  },
  msgGroup: {
    gap: 10,
  },
  propertyPreviewCard: {
    width: 224,
    height: 156,
    borderRadius: 16,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: Colors.neutral200,
  },
  alignRight: {
    alignSelf: 'flex-end',
  },
  alignLeft: {
    alignSelf: 'flex-start',
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  previewOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(16, 24, 40, 0.35)',
  },
  previewPricePill: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: Colors.white,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  previewPrice: {
    fontSize: 11,
    fontFamily: Typography.bold,
    color: Colors.primaryDark,
  },
  previewPeriod: {
    fontSize: 9,
    fontFamily: Typography.regular,
    color: Colors.neutral400,
  },
  previewInfo: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 12,
  },
  previewTitle: {
    fontSize: 13,
    fontFamily: Typography.semiBold,
    color: Colors.white,
  },
  previewCity: {
    fontSize: 11,
    fontFamily: Typography.regular,
    color: Colors.neutral300,
  },
  meWrap: {
    alignSelf: 'flex-end',
    maxWidth: '78%',
    alignItems: 'flex-end',
    gap: 4,
  },
  meBubble: {
    backgroundColor: Colors.primary,
    borderRadius: 14,
    borderBottomRightRadius: 4,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  meText: {
    fontSize: 13,
    fontFamily: Typography.regular,
    color: Colors.white,
    lineHeight: 19,
  },
  agentWrap: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    maxWidth: '82%',
  },
  msgAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.neutral200,
  },
  agentBubbleCol: {
    flex: 1,
    alignItems: 'flex-start',
    gap: 4,
  },
  agentBubble: {
    backgroundColor: '#F2F4F7',
    borderRadius: 14,
    borderTopLeftRadius: 4,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  agentText: {
    fontSize: 13,
    fontFamily: Typography.regular,
    color: Colors.neutral800,
    lineHeight: 19,
  },
  timeText: {
    fontSize: 10,
    fontFamily: Typography.regular,
    color: Colors.neutral400,
  },
  composerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 18,
    paddingVertical: 10,
    backgroundColor: Colors.white,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  plusBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  composerInput: {
    flex: 1,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.inputBg,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 16,
    fontSize: 13,
    fontFamily: Typography.regular,
    color: Colors.neutral800,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
