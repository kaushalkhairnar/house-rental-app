import { Platform } from 'react-native';
import Constants from 'expo-constants';
import type {
  Property,
  BookingItem,
  PaymentCard,
  NotificationItem,
  ChatThread,
  ChatMessage,
  PropertyReview,
} from '../constants/DummyData';

function resolveApiBaseUrl(): string {
  const envUrl = process.env.EXPO_PUBLIC_API_URL;
  if (envUrl && envUrl.trim()) {
    return envUrl.replace(/\/+$/, '');
  }

  if (Platform.OS === 'web') {
    const hostname =
      typeof window !== 'undefined' && window.location?.hostname
        ? window.location.hostname
        : 'localhost';
    return `http://${hostname}:4000/api`;
  }

  const hostUri = Constants.expoConfig?.hostUri;
  if (hostUri) {
    const host = hostUri.split(':')[0];
    if (host) {
      return `http://${host}:4000/api`;
    }
  }

  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:4000/api';
  }
  return 'http://localhost:4000/api';
}

export const API_BASE_URL = resolveApiBaseUrl();

let authToken: string | null = null;

export function setApiToken(token: string | null) {
  authToken = token;
}

export function getApiToken(): string | null {
  return authToken;
}

export class ApiError extends Error {
  status: number;
  code?: string;
  constructor(message: string, status: number, code?: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  timeoutMs = 4500
): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };

  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
      signal: controller.signal,
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new ApiError(
        data?.error || `Request failed with status ${response.status}`,
        response.status,
        data?.code
      );
    }
    return data as T;
  } finally {
    clearTimeout(timer);
  }
}

export interface AuthUser {
  id: string;
  role?: 'renter' | 'owner';
  name: string;
  username?: string;
  email: string;
  phone: string;
  avatar: string;
  location: string;
}

export interface PropertyPayload {
  name: string;
  location: string;
  city: string;
  price: number;
  period?: string;
  bedrooms: number;
  bathrooms: number;
  area: number;
  buildYear?: number;
  parking?: string;
  status?: string;
  category: 'Apartment' | 'House' | 'Villa' | 'Studio';
  imageUrl?: string;
  gallery?: string[];
  description?: string;
  facilities?: string[];
}

export const api = {
  health: () => apiRequest<{ status: string }>('/health'),

  auth: {
    login: (email: string, password: string, role?: 'renter' | 'owner') =>
      apiRequest<{ token: string; user: AuthUser }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password, role }),
      }),
    register: (payload: {
      email: string;
      username: string;
      password: string;
      phone?: string;
      role?: 'renter' | 'owner';
    }) =>
      apiRequest<{ message?: string; token: string; user: AuthUser }>('/auth/register', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    forgotPassword: (payload: { method: 'phone' | 'email'; email?: string }) =>
      apiRequest<{ message: string; demoCode: string }>('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    verifyOtp: (payload: { code: string; email?: string }) =>
      apiRequest<{ verified: boolean; message: string }>('/auth/verify-otp', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    resetPassword: (payload: { newPassword: string; email?: string }) =>
      apiRequest<{ message: string }>('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
  },

  properties: {
    list: () => apiRequest<{ properties: Property[]; total: number }>('/properties'),
    mine: () => apiRequest<{ properties: Property[]; total: number }>('/properties/mine'),
    get: (id: string) => apiRequest<{ property: Property }>(`/properties/${id}`),
    create: (payload: PropertyPayload) =>
      apiRequest<{ property: Property }>('/properties', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    update: (id: string, payload: Partial<PropertyPayload>) =>
      apiRequest<{ property: Property }>(`/properties/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      }),
    remove: (id: string) =>
      apiRequest<{ deleted: boolean }>(`/properties/${id}`, {
        method: 'DELETE',
      }),
    addReview: (
      propertyId: string,
      payload: {
        rating: number;
        comment: string;
        photos?: string[];
        bookingId?: string;
        author?: string;
        avatar?: string;
      }
    ) =>
      apiRequest<{ review: PropertyReview; property: Property }>(
        `/properties/${propertyId}/reviews`,
        {
          method: 'POST',
          body: JSON.stringify(payload),
        }
      ),
  },

  favorites: {
    list: () => apiRequest<{ favoriteIds: string[] }>('/favorites'),
    toggle: (propertyId: string) =>
      apiRequest<{ favoriteIds: string[] }>(`/favorites/${propertyId}/toggle`, {
        method: 'POST',
      }),
  },

  bookings: {
    list: () => apiRequest<{ bookings: BookingItem[] }>('/bookings'),
    ownerList: () => apiRequest<{ bookings: BookingItem[] }>('/bookings/owner'),
    create: (payload: {
      propertyId: string;
      dateRange: string;
      months?: number;
      paymentLabel?: string;
      voucherCode?: string;
    }) =>
      apiRequest<{ booking: BookingItem }>('/bookings', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    pay: (bookingId: string) =>
      apiRequest<{ booking: BookingItem }>(`/bookings/${bookingId}/pay`, {
        method: 'PATCH',
      }),
    cancel: (bookingId: string) =>
      apiRequest<{ booking: BookingItem }>(`/bookings/${bookingId}/cancel`, {
        method: 'PATCH',
      }),
  },

  cards: {
    list: () => apiRequest<{ cards: PaymentCard[] }>('/cards'),
    create: (payload: Omit<PaymentCard, 'id'>) =>
      apiRequest<{ card: PaymentCard }>('/cards', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    remove: (cardId: string) =>
      apiRequest<{ deleted: boolean }>(`/cards/${cardId}`, {
        method: 'DELETE',
      }),
  },

  notifications: {
    list: () => apiRequest<{ notifications: NotificationItem[] }>('/notifications'),
    markAllRead: () =>
      apiRequest<{ notifications: NotificationItem[] }>('/notifications/read-all', {
        method: 'PATCH',
      }),
    clearAll: () =>
      apiRequest<{ notifications: NotificationItem[] }>('/notifications', {
        method: 'DELETE',
      }),
  },

  chats: {
    list: () => apiRequest<{ chats: ChatThread[] }>('/chats'),
    start: (agent: Property['agent'], propertyId?: string) =>
      apiRequest<{ chat: ChatThread }>('/chats/start', {
        method: 'POST',
        body: JSON.stringify({ agent, propertyId }),
      }),
    sendMessage: (chatId: string, text: string) =>
      apiRequest<{ message: ChatMessage; chat: ChatThread }>(
        `/chats/${chatId}/messages`,
        {
          method: 'POST',
          body: JSON.stringify({ text }),
        }
      ),
    remove: (chatId: string) =>
      apiRequest<{ deleted: boolean }>(`/chats/${chatId}`, {
        method: 'DELETE',
      }),
  },

  profile: {
    get: () => apiRequest<{ user: AuthUser }>('/profile'),
    update: (updates: Partial<AuthUser>) =>
      apiRequest<{ user: AuthUser }>('/profile', {
        method: 'PATCH',
        body: JSON.stringify(updates),
      }),
  },
};
