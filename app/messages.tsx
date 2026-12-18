import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  TextInput,
  Modal,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import Colors from '../constants/Colors';
import Typography from '../constants/Typography';
import { useApp } from '../context/AppContext';
import AppButton from '../components/AppButton';

export default function MessagesListScreen() {
  const router = useRouter();
  const { chats, deleteChat, withLoader } = useApp();

  const [showSearch, setShowSearch] = useState(false);
  const [query, setQuery] = useState('');
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  const filteredChats = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return chats;
    return chats.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.lastMessage.toLowerCase().includes(q)
    );
  }, [chats, query]);

  const deleteTarget = chats.find((c) => c.id === deleteTargetId);

  const handleConfirmDelete = () => {
    if (deleteTargetId) {
      const targetId = deleteTargetId;
      setDeleteTargetId(null);
      withLoader(() => deleteChat(targetId), 'Deleting conversation...', 350);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StatusBar style="dark" />

      {/* Top Bar */}
      <View style={styles.header}>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)/home'))}
          style={styles.iconBtn}
        >
          <Ionicons name="arrow-back" size={22} color={Colors.neutral800} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Message</Text>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => setShowSearch((prev) => !prev)}
          style={styles.iconBtn}
        >
          <Ionicons
            name={showSearch ? 'close' : 'search-outline'}
            size={21}
            color={Colors.neutral800}
          />
        </TouchableOpacity>
      </View>

      {showSearch && (
        <View style={styles.searchWrap}>
          <Ionicons name="search-outline" size={18} color={Colors.primary} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search conversations..."
            placeholderTextColor={Colors.neutral400}
            style={styles.searchInput}
            autoFocus
          />
        </View>
      )}

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Active Chat Avatar Strip */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.activeStrip}
        >
          <TouchableOpacity
            activeOpacity={0.75}
            onPress={() => Alert.alert('New Chat', 'Select an agent from any property detail screen to start chatting.')}
            style={styles.addChatCircle}
          >
            <Ionicons name="add" size={24} color={Colors.primaryDark} />
          </TouchableOpacity>
          <View style={styles.stripDivider} />
          {chats.map((chat) => (
            <TouchableOpacity
              key={`active-${chat.id}`}
              activeOpacity={0.8}
              onPress={() => router.push(`/chat/${chat.id}`)}
              style={styles.activeAvatarWrap}
            >
              <Image source={{ uri: chat.avatar }} style={styles.activeAvatar} />
              {chat.online && <View style={styles.onlineBadge} />}
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* All Message Section */}
        <Text style={styles.sectionTitle}>All Message</Text>

        {filteredChats.length > 0 ? (
          filteredChats.map((chat) => (
            <View key={chat.id} style={styles.chatRowWrap}>
              <TouchableOpacity
                activeOpacity={0.75}
                onPress={() => router.push(`/chat/${chat.id}`)}
                onLongPress={() => setDeleteTargetId(chat.id)}
                style={styles.chatRow}
              >
                <View style={styles.rowAvatarWrap}>
                  <Image source={{ uri: chat.avatar }} style={styles.rowAvatar} />
                  {chat.online && <View style={styles.onlineBadgeSmall} />}
                </View>

                <View style={styles.rowBody}>
                  <View style={styles.rowTop}>
                    <Text style={styles.rowName} numberOfLines={1}>
                      {chat.name}
                    </Text>
                    <Text style={styles.rowTime}>{chat.lastTime}</Text>
                  </View>
                  <View style={styles.rowBottom}>
                    <Text style={styles.rowPreview} numberOfLines={1}>
                      {chat.lastMessage}
                    </Text>
                    {chat.unreadCount > 0 && (
                      <View style={styles.unreadPill}>
                        <Text style={styles.unreadText}>{chat.unreadCount}</Text>
                      </View>
                    )}
                  </View>
                </View>

                <TouchableOpacity
                  onPress={() => setDeleteTargetId(chat.id)}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  style={styles.deleteIconBtn}
                >
                  <Ionicons name="trash-outline" size={18} color={Colors.neutral400} />
                </TouchableOpacity>
              </TouchableOpacity>
            </View>
          ))
        ) : (
          <View style={styles.emptyWrap}>
            <Ionicons name="chatbubbles-outline" size={48} color={Colors.neutral400} />
            <Text style={styles.emptyText}>No messages found</Text>
          </View>
        )}
      </ScrollView>

      {/* Delete Confirmation Bottom Sheet */}
      <Modal
        visible={!!deleteTarget}
        transparent
        animationType="slide"
        onRequestClose={() => setDeleteTargetId(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.deleteSheet}>
            <View style={styles.sheetHandle} />
            <View style={styles.deleteIconCircle}>
              <Ionicons name="trash-outline" size={32} color={Colors.error} />
            </View>
            <Text style={styles.deleteTitle}>Delete Message?</Text>
            <Text style={styles.deleteSubtitle}>
              Are you sure you want to delete your conversation with {deleteTarget?.name}?
            </Text>
            <View style={styles.deleteActions}>
              <AppButton
                title="Delete"
                onPress={handleConfirmDelete}
                style={styles.confirmDeleteBtn}
              />
              <AppButton
                title="Cancel"
                variant="outline"
                onPress={() => setDeleteTargetId(null)}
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 14,
  },
  iconBtn: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 16,
    fontFamily: Typography.semiBold,
    color: Colors.neutral800,
  },
  searchWrap: {
    marginHorizontal: 24,
    marginBottom: 12,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.neutral300,
    backgroundColor: Colors.white,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    fontFamily: Typography.regular,
    color: Colors.neutral800,
  },
  scrollContent: {
    paddingBottom: 32,
  },
  activeStrip: {
    paddingHorizontal: 24,
    paddingVertical: 10,
    alignItems: 'center',
    gap: 12,
  },
  addChatCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: Colors.primaryLight,
    borderWidth: 1,
    borderColor: Colors.primaryTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stripDivider: {
    width: 1,
    height: 40,
    backgroundColor: Colors.neutral200,
  },
  activeAvatarWrap: {
    position: 'relative',
  },
  activeAvatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: Colors.neutral200,
  },
  onlineBadge: {
    position: 'absolute',
    right: 2,
    bottom: 2,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: Colors.success,
    borderWidth: 2,
    borderColor: Colors.white,
  },
  sectionTitle: {
    paddingHorizontal: 24,
    marginTop: 16,
    marginBottom: 8,
    fontSize: 16,
    fontFamily: Typography.semiBold,
    color: Colors.neutral800,
  },
  chatRowWrap: {
    paddingHorizontal: 24,
  },
  chatRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  rowAvatarWrap: {
    position: 'relative',
  },
  rowAvatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: Colors.neutral200,
  },
  onlineBadgeSmall: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 11,
    height: 11,
    borderRadius: 5.5,
    backgroundColor: Colors.success,
    borderWidth: 2,
    borderColor: Colors.white,
  },
  rowBody: {
    flex: 1,
    gap: 4,
  },
  rowTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  rowName: {
    flex: 1,
    fontSize: 14,
    fontFamily: Typography.semiBold,
    color: Colors.neutral800,
  },
  rowTime: {
    fontSize: 11,
    fontFamily: Typography.regular,
    color: Colors.neutral400,
  },
  rowBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  rowPreview: {
    flex: 1,
    fontSize: 12,
    fontFamily: Typography.regular,
    color: Colors.neutral400,
  },
  unreadPill: {
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
  },
  unreadText: {
    fontSize: 10,
    fontFamily: Typography.bold,
    color: Colors.white,
  },
  deleteIconBtn: {
    padding: 4,
  },
  emptyWrap: {
    alignItems: 'center',
    paddingTop: 60,
    gap: 10,
  },
  emptyText: {
    fontSize: 14,
    fontFamily: Typography.medium,
    color: Colors.neutral400,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(16, 24, 40, 0.45)',
    justifyContent: 'flex-end',
  },
  deleteSheet: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 32,
    alignItems: 'center',
  },
  sheetHandle: {
    width: 44,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.neutral200,
    marginBottom: 20,
  },
  deleteIconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: Colors.errorLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  deleteTitle: {
    fontSize: 18,
    fontFamily: Typography.semiBold,
    color: Colors.neutral800,
    marginBottom: 8,
  },
  deleteSubtitle: {
    fontSize: 13,
    fontFamily: Typography.regular,
    color: Colors.neutral400,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
  },
  deleteActions: {
    width: '100%',
    gap: 12,
  },
  confirmDeleteBtn: {
    backgroundColor: Colors.error,
    shadowColor: Colors.error,
  },
});
