import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookingItem,
  ChatMessage,
  ChatThread,
  CURRENT_USER,
  INITIAL_BOOKINGS,
  INITIAL_CARDS,
  INITIAL_CHATS,
  INITIAL_NOTIFICATIONS,
  NotificationItem,
  PaymentCard,
  PROPERTIES,
  Property,
  PropertyReview,
} from '../constants/DummyData';
import { api, API_BASE_URL, ApiError, PropertyPayload, setApiToken } from '../services/api';

export interface UserProfile {
  id?: string;
  name: string;
  email: string;
  phone: string;
  avatar: string;
  location: string;
  role?: 'renter' | 'owner';
}

interface AppContextValue {
  properties: Property[];
  ownerProperties: Property[];
  ownerBookings: BookingItem[];
  selectedLocation: string;
  setSelectedLocation: (location: string) => void;
  favoriteIds: string[];
  toggleFavorite: (propertyId: string) => void;
  bookings: BookingItem[];
  addBooking: (booking: Omit<BookingItem, 'id'> & { voucherCode?: string }) => BookingItem;
  cancelBooking: (bookingId: string) => void;
  completePayment: (bookingId: string) => void;
  cards: PaymentCard[];
  selectedCardId: string | null;
  setSelectedCardId: (id: string | null) => void;
  addCard: (card: Omit<PaymentCard, 'id'>) => PaymentCard;
  notifications: NotificationItem[];
  unreadNotificationCount: number;
  markAllNotificationsRead: () => void;
  clearNotifications: () => void;
  chats: ChatThread[];
  sendMessage: (chatId: string, text: string) => void;
  deleteChat: (chatId: string) => void;
  startOrOpenChat: (agent: Property['agent'], propertyId?: string) => string;
  addReview: (propertyId: string, bookingId: string | undefined, review: Omit<PropertyReview, 'id' | 'date'>) => void;
  userProfile: UserProfile;
  updateUserProfile: (updates: Partial<UserProfile>) => void;
  recentSearches: string[];
  addRecentSearch: (term: string) => void;
  removeRecentSearch: (term: string) => void;
  signIn: (email: string, password: string, role?: 'renter' | 'owner') => Promise<void>;
  signUp: (
    email: string,
    username: string,
    password: string,
    role?: 'renter' | 'owner',
    phone?: string
  ) => Promise<void>;
  signOut: () => void;
  createProperty: (payload: PropertyPayload) => Promise<Property>;
  updateProperty: (id: string, payload: Partial<PropertyPayload>) => Promise<Property>;
  deleteProperty: (id: string) => Promise<void>;
  refreshData: () => Promise<void>;
  isLoading: boolean;
  loadingMessage: string;
  showLoader: (message?: string) => void;
  hideLoader: () => void;
  withLoader: <T>(
    action: () => Promise<T> | T,
    message?: string,
    delayMs?: number
  ) => Promise<T>;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [properties, setProperties] = useState<Property[]>(PROPERTIES);
  const [selectedLocation, setSelectedLocation] = useState<string>(CURRENT_USER.location);
  const [favoriteIds, setFavoriteIds] = useState<string[]>(
    PROPERTIES.filter((p) => p.isFavorite).map((p) => p.id)
  );
  const [bookings, setBookings] = useState<BookingItem[]>(INITIAL_BOOKINGS);
  const [cards, setCards] = useState<PaymentCard[]>(INITIAL_CARDS);
  const [selectedCardId, setSelectedCardId] = useState<string | null>(INITIAL_CARDS[0]?.id ?? null);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [chats, setChats] = useState<ChatThread[]>(INITIAL_CHATS);
  const [ownerBookings, setOwnerBookings] = useState<BookingItem[]>([]);
  const [userProfile, setUserProfile] = useState<UserProfile>({
    id: 'user-1',
    role: 'renter',
    name: CURRENT_USER.name,
    email: CURRENT_USER.email,
    phone: CURRENT_USER.phone,
    avatar: CURRENT_USER.avatar,
    location: CURRENT_USER.location,
  });
  const [recentSearches, setRecentSearches] = useState<string[]>([
    'Beverly Hills, CA',
    'Skyline Modern Penthouse',
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('Loading...');
  const loaderTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showLoader = useCallback((message = 'Loading...') => {
    if (loaderTimerRef.current) {
      clearTimeout(loaderTimerRef.current);
      loaderTimerRef.current = null;
    }
    setLoadingMessage(message);
    setIsLoading(true);
  }, []);

  const hideLoader = useCallback(() => {
    if (loaderTimerRef.current) {
      clearTimeout(loaderTimerRef.current);
      loaderTimerRef.current = null;
    }
    setIsLoading(false);
  }, []);

  const withLoader = useCallback(
    async <T,>(
      action: () => Promise<T> | T,
      message = 'Loading...',
      delayMs = 450
    ): Promise<T> => {
      showLoader(message);
      try {
        if (delayMs > 0) {
          await new Promise((resolve) => {
            loaderTimerRef.current = setTimeout(resolve, delayMs);
          });
        }
        return await action();
      } finally {
        hideLoader();
      }
    },
    [showLoader, hideLoader]
  );

  const refreshData = useCallback(async () => {
    const [propRes, favRes, bookRes, cardRes, notifRes, chatRes, profRes] =
      await Promise.allSettled([
        api.properties.list(),
        api.favorites.list(),
        api.bookings.list(),
        api.cards.list(),
        api.notifications.list(),
        api.chats.list(),
        api.profile.get(),
      ]);

    if (propRes.status === 'fulfilled' && propRes.value.properties.length > 0) {
      setProperties(propRes.value.properties);
    }
    if (favRes.status === 'fulfilled') {
      setFavoriteIds(favRes.value.favoriteIds);
    }
    if (bookRes.status === 'fulfilled') {
      setBookings(bookRes.value.bookings);
    }
    if (cardRes.status === 'fulfilled') {
      setCards(cardRes.value.cards);
      setSelectedCardId((prev) => prev ?? cardRes.value.cards[0]?.id ?? null);
    }
    if (notifRes.status === 'fulfilled') {
      setNotifications(notifRes.value.notifications);
    }
    if (chatRes.status === 'fulfilled') {
      setChats(chatRes.value.chats);
    }
    if (profRes.status === 'fulfilled' && profRes.value.user) {
      const u = profRes.value.user;
      setUserProfile({
        id: u.id,
        role: u.role || 'renter',
        name: u.name,
        email: u.email,
        phone: u.phone,
        avatar: u.avatar,
        location: u.location,
      });
      if (u.location) {
        setSelectedLocation(u.location);
      }
      if (u.role === 'owner') {
        const ownerBookRes = await api.bookings.ownerList().catch(() => null);
        if (ownerBookRes) {
          setOwnerBookings(ownerBookRes.bookings);
        }
      }
    }
  }, []);
  

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      api.properties.list(),
      api.favorites.list(),
      api.bookings.list(),
      api.cards.list(),
      api.notifications.list(),
      api.chats.list(),
      api.profile.get(),
    ]).then(([propRes, favRes, bookRes, cardRes, notifRes, chatRes, profRes]) => {
      if (!active) return;
      if (propRes.status === 'fulfilled' && propRes.value.properties.length > 0) {
        setProperties(propRes.value.properties);
      }
      if (favRes.status === 'fulfilled') {
        setFavoriteIds(favRes.value.favoriteIds);
      }
      if (bookRes.status === 'fulfilled') {
        setBookings(bookRes.value.bookings);
      }
      if (cardRes.status === 'fulfilled') {
        setCards(cardRes.value.cards);
        setSelectedCardId((prev) => prev ?? cardRes.value.cards[0]?.id ?? null);
      }
      if (notifRes.status === 'fulfilled') {
        setNotifications(notifRes.value.notifications);
      }
      if (chatRes.status === 'fulfilled') {
        setChats(chatRes.value.chats);
      }
      if (profRes.status === 'fulfilled' && profRes.value.user) {
        const u = profRes.value.user;
        setUserProfile({
          id: u.id,
          role: u.role || 'renter',
          name: u.name,
          email: u.email,
          phone: u.phone,
          avatar: u.avatar,
          location: u.location,
        });
        if (u.location) {
          setSelectedLocation(u.location);
        }
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const signIn = useCallback(
    async (email: string, password: string, role?: 'renter' | 'owner') => {
      try {
        const res = await api.auth.login(email, password, role);
        setApiToken(res.token);
        setUserProfile({
          id: res.user.id,
          role: res.user.role || role || 'renter',
          name: res.user.name,
          email: res.user.email,
          phone: res.user.phone,
          avatar: res.user.avatar,
          location: res.user.location,
        });
        if (res.user.location) {
          setSelectedLocation(res.user.location);
        }
        await refreshData();
      } catch (err) {
        if (err instanceof ApiError) {
          throw err;
        }
        throw new ApiError(
          `Cannot reach Node.js backend (${API_BASE_URL}). Start the server with "npm run backend:start".`,
          0,
          'NETWORK_ERROR'
        );
      }
    },
    [refreshData]
  );

  const signUp = useCallback(
    async (
      email: string,
      username: string,
      password: string,
      role: 'renter' | 'owner' = 'renter',
      phone?: string
    ) => {
      try {
        await api.auth.register({ email, username, password, role, phone });
        // Keep user unauthenticated after signup so they explicitly log in
        setApiToken(null);
      } catch (err) {
        if (err instanceof ApiError) {
          throw err;
        }
        throw new ApiError(
          `Cannot reach Node.js backend (${API_BASE_URL}). Start the server with "npm run backend:start".`,
          0,
          'NETWORK_ERROR'
        );
      }
    },
    []
  );

  const signOut = useCallback(() => {
    setApiToken(null);
    setOwnerBookings([]);
  }, []);

  const toggleFavorite = (propertyId: string) => {
    setFavoriteIds((prev) =>
      prev.includes(propertyId)
        ? prev.filter((id) => id !== propertyId)
        : [...prev, propertyId]
    );
    void api.favorites
      .toggle(propertyId)
      .then((res) => setFavoriteIds(res.favoriteIds))
      .catch(() => {});
  };

  const addBooking = (
    booking: Omit<BookingItem, 'id'> & { voucherCode?: string }
  ): BookingItem => {
    const newBooking: BookingItem = {
      ...booking,
      id: `book-${Date.now()}`,
    };
    setBookings((prev) => [newBooking, ...prev]);
    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        section: 'Today',
        type: 'listing',
        message: `Booking confirmed for ${booking.propertyName} (${booking.dateRange}).`,
        time: 'Just now',
        unread: true,
      },
      ...prev,
    ]);

    void api.bookings
      .create({
        propertyId: booking.propertyId,
        dateRange: booking.dateRange,
        months: booking.months,
        paymentLabel: booking.paymentLabel,
        voucherCode: booking.voucherCode,
      })
      .then((res) => {
        setBookings((prev) =>
          prev.map((b) => (b.id === newBooking.id ? res.booking : b))
        );
      })
      .catch(() => {});

    return newBooking;
  };

  const cancelBooking = (bookingId: string) => {
    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId
          ? { ...b, status: 'cancelled', badgeLabel: 'Cancelled' }
          : b
      )
    );
    void api.bookings.cancel(bookingId).catch(() => {});
  };

  const completePayment = (bookingId: string) => {
    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId ? { ...b, badgeLabel: 'Checkin' } : b
      )
    );
    void api.bookings.pay(bookingId).catch(() => {});
  };

  const addCard = (card: Omit<PaymentCard, 'id'>): PaymentCard => {
    const newCard: PaymentCard = {
      ...card,
      id: `card-${Date.now()}`,
    };
    setCards((prev) => [newCard, ...prev]);
    setSelectedCardId(newCard.id);

    void api.cards
      .create(card)
      .then((res) => {
        setCards((prev) =>
          prev.map((c) => (c.id === newCard.id ? res.card : c))
        );
        setSelectedCardId(res.card.id);
      })
      .catch(() => {});

    return newCard;
  };

  const unreadNotificationCount = useMemo(
    () => notifications.filter((n) => n.unread).length,
    [notifications]
  );

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
    void api.notifications.markAllRead().catch(() => {});
  };

  const clearNotifications = () => {
    setNotifications([]);
    void api.notifications.clearAll().catch(() => {});
  };

  const sendMessage = (chatId: string, text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const nowLabel = new Date().toLocaleTimeString([], {
      hour: 'numeric',
      minute: '2-digit',
    });
    const newMessage: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: 'me',
      text: trimmed,
      time: nowLabel,
    };
    setChats((prev) =>
      prev.map((c) =>
        c.id === chatId
          ? {
              ...c,
              lastMessage: trimmed,
              lastTime: nowLabel,
              messages: [...c.messages, newMessage],
            }
          : c
      )
    );
    void api.chats.sendMessage(chatId, trimmed).catch(() => {});
  };

  const deleteChat = (chatId: string) => {
    setChats((prev) => prev.filter((c) => c.id !== chatId));
    void api.chats.remove(chatId).catch(() => {});
  };

  const startOrOpenChat = (agent: Property['agent'], propertyId?: string): string => {
    const existing = chats.find((c) => c.agentId === agent.id || c.name === agent.name);
    if (existing) return existing.id;

    const newChatId = `chat-${Date.now()}`;
    const newThread: ChatThread = {
      id: newChatId,
      agentId: agent.id,
      name: agent.name,
      role: agent.role,
      avatar: agent.avatar,
      online: true,
      lastMessage: 'Started a new conversation',
      lastTime: 'Now',
      unreadCount: 0,
      propertyId,
      messages: [
        {
          id: `msg-${Date.now()}`,
          sender: 'agent',
          text: `Hi! I'm ${agent.name}. How can I help you with this property?`,
          time: 'Now',
          propertyId,
        },
      ],
    };
    setChats((prev) => [newThread, ...prev]);

    void api.chats
      .start(agent, propertyId)
      .then((res) => {
        setChats((prev) =>
          prev.map((c) => (c.id === newChatId ? res.chat : c))
        );
      })
      .catch(() => {});

    return newChatId;
  };

  const addReview = (
    propertyId: string,
    bookingId: string | undefined,
    review: Omit<PropertyReview, 'id' | 'date'>
  ) => {
    const newReview: PropertyReview = {
      ...review,
      id: `rev-${Date.now()}`,
      date: 'Just now',
    };
    setProperties((prev) =>
      prev.map((prop) =>
        prop.id === propertyId
          ? {
              ...prop,
              reviewsCount: prop.reviewsCount + 1,
              reviews: [newReview, ...prop.reviews],
            }
          : prop
      )
    );
    if (bookingId) {
      setBookings((prev) =>
        prev.map((b) => (b.id === bookingId ? { ...b, hasReviewed: true } : b))
      );
    }

    void api.properties
      .addReview(propertyId, {
        rating: review.rating,
        comment: review.comment,
        photos: review.photos,
        bookingId,
        author: review.author,
        avatar: review.avatar,
      })
      .catch(() => {});
  };

  const updateUserProfile = (updates: Partial<UserProfile>) => {
    setUserProfile((prev) => ({ ...prev, ...updates }));
    if (updates.location) {
      setSelectedLocation(updates.location);
    }
    void api.profile.update(updates).catch(() => {});
  };

  const createProperty = useCallback(
    async (payload: PropertyPayload): Promise<Property> => {
      try {
        const res = await api.properties.create(payload);
        setProperties((prev) => [res.property, ...prev]);
        return res.property;
      } catch (err) {
        if (err instanceof ApiError) {
          throw err;
        }
        throw new ApiError(
          `Cannot reach Node.js backend (${API_BASE_URL}). Start the server with "npm run backend:start".`,
          0,
          'NETWORK_ERROR'
        );
      }
    },
    []
  );

  const updateProperty = useCallback(
    async (id: string, payload: Partial<PropertyPayload>): Promise<Property> => {
      try {
        const res = await api.properties.update(id, payload);
        setProperties((prev) => prev.map((p) => (p.id === id ? res.property : p)));
        return res.property;
      } catch (err) {
        if (err instanceof ApiError) {
          throw err;
        }
        throw new ApiError(
          `Cannot reach Node.js backend (${API_BASE_URL}). Start the server with "npm run backend:start".`,
          0,
          'NETWORK_ERROR'
        );
      }
    },
    []
  );

  const deleteProperty = useCallback(async (id: string): Promise<void> => {
    try {
      await api.properties.remove(id);
      setProperties((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      if (err instanceof ApiError) {
        throw err;
      }
      throw new ApiError(
        `Cannot reach Node.js backend (${API_BASE_URL}). Start the server with "npm run backend:start".`,
        0,
        'NETWORK_ERROR'
      );
    }
  }, []);

  const ownerProperties = useMemo(() => {
    if (!userProfile.id) return [];
    return properties.filter((p) => p.ownerId === userProfile.id);
  }, [properties, userProfile.id]);

  const addRecentSearch = (term: string) => {
    const clean = term.trim();
    if (!clean) return;
    setRecentSearches((prev) => [clean, ...prev.filter((t) => t !== clean)].slice(0, 5));
  };

  const removeRecentSearch = (term: string) => {
    setRecentSearches((prev) => prev.filter((t) => t !== term));
  };

  const value: AppContextValue = {
    properties,
    ownerProperties,
    ownerBookings,
    selectedLocation,
    setSelectedLocation,
    favoriteIds,
    toggleFavorite,
    bookings,
    addBooking,
    cancelBooking,
    completePayment,
    cards,
    selectedCardId,
    setSelectedCardId,
    addCard,
    notifications,
    unreadNotificationCount,
    markAllNotificationsRead,
    clearNotifications,
    chats,
    sendMessage,
    deleteChat,
    startOrOpenChat,
    addReview,
    createProperty,
    updateProperty,
    deleteProperty,
    userProfile,
    updateUserProfile,
    recentSearches,
    addRecentSearch,
    removeRecentSearch,
    signIn,
    signUp,
    signOut,
    refreshData,
    isLoading,
    loadingMessage,
    showLoader,
    hideLoader,
    withLoader,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return ctx;
}
