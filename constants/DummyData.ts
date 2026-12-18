export interface PropertyReview {
  id: string;
  author: string;
  avatar: string;
  rating: number;
  comment: string;
  date: string;
  photos?: string[];
}

export interface PropertyAgent {
  id: string;
  name: string;
  role: string;
  avatar: string;
  phone: string;
}

export interface Property {
  id: string;
  ownerId?: string;
  name: string;
  location: string;
  city: string;
  price: number;
  period: string;
  bedrooms: number;
  bathrooms: number;
  area: number; // sq ft
  buildYear: number;
  parking: string;
  status: string;
  category: 'Apartment' | 'House' | 'Villa' | 'Studio';
  rating: number;
  reviewsCount: number;
  imageUrl: string;
  gallery: string[];
  isFeatured?: boolean;
  isFavorite?: boolean;
  description: string;
  facilities: string[];
  agent: PropertyAgent;
  reviews: PropertyReview[];
}

export interface Category {
  id: string;
  name: string;
  iconName: string;
}

export interface BookingItem {
  id: string;
  propertyId: string;
  propertyName: string;
  location: string;
  imageUrl: string;
  dateRange: string;
  months: number;
  monthlyPrice: number;
  tax: number;
  totalPrice: number;
  paymentLabel: string;
  status: 'upcoming' | 'completed' | 'cancelled';
  badgeLabel: 'Waiting payment' | 'Checkin' | 'Completed' | 'Cancelled';
  hasReviewed?: boolean;
  agentPhone: string;
}

export interface PaymentCard {
  id: string;
  brand: 'mastercard' | 'visa' | 'paypal';
  holderName: string;
  last4: string;
  cardNumber: string;
  expiry: string;
}

export interface NotificationItem {
  id: string;
  section: 'Today' | 'Yesterday';
  type: 'listing' | 'profile' | 'message';
  message: string;
  time: string;
  unread: boolean;
}

export interface ChatMessage {
  id: string;
  sender: 'me' | 'agent';
  text: string;
  time: string;
  propertyId?: string;
}

export interface ChatThread {
  id: string;
  agentId: string;
  name: string;
  role: string;
  avatar: string;
  online: boolean;
  lastMessage: string;
  lastTime: string;
  unreadCount: number;
  propertyId?: string;
  messages: ChatMessage[];
}

export const CATEGORIES: Category[] = [
  { id: 'all', name: 'All', iconName: 'apps' },
  { id: 'apartment', name: 'Apartment', iconName: 'business' },
  { id: 'house', name: 'House', iconName: 'home' },
  { id: 'villa', name: 'Villa', iconName: 'business-outline' },
  { id: 'studio', name: 'Studio', iconName: 'cube-outline' },
];

const DEFAULT_GALLERY = [
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=800&q=80',
];

const DEFAULT_AGENT: PropertyAgent = {
  id: 'agent-1',
  name: 'Esther Howard',
  role: 'Real Estate Agent',
  avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80',
  phone: '+1 310 555 0192',
};

const DEFAULT_REVIEWS: PropertyReview[] = [
  {
    id: 'rev-1',
    author: 'Theresa Webb',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=300&q=80',
    rating: 4,
    comment: 'Super clean space, responsive host, and convenient access to cafes and public transit.',
    date: '2 days ago',
  },
  {
    id: 'rev-2',
    author: 'Annette Black',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
    rating: 5,
    comment: 'Loved the natural sunlight and modern interior. Check-in was effortless.',
    date: '1 week ago',
  },
];

export const PROPERTIES: Property[] = [
  {
    id: 'prop-1',
    name: 'The Glass Haven Luxury Villa',
    location: 'Sunset Boulevard, Beverly Hills, CA',
    city: 'Beverly Hills, CA',
    price: 4800,
    period: 'month',
    bedrooms: 4,
    bathrooms: 3,
    area: 3200,
    buildYear: 2022,
    parking: '2 Indoor',
    status: 'For Rent',
    category: 'Villa',
    rating: 4.9,
    reviewsCount: 128,
    imageUrl: 'https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=1000&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=1000&q=80',
      ...DEFAULT_GALLERY.slice(1),
    ],
    isFeatured: true,
    isFavorite: true,
    description:
      'Ultra-modern architectural masterpiece featuring private infinity pool, panoramic hills view, floor-to-ceiling glass walls, and smart home automation throughout.',
    facilities: ['Hospital', 'Gas stations', 'Mall', 'Park'],
    agent: DEFAULT_AGENT,
    reviews: DEFAULT_REVIEWS,
  },
  {
    id: 'prop-2',
    name: 'Skyline Modern Penthouse',
    location: 'Grand Avenue, Downtown, Los Angeles',
    city: 'Los Angeles, CA',
    price: 3200,
    period: 'month',
    bedrooms: 2,
    bathrooms: 2,
    area: 1750,
    buildYear: 2021,
    parking: '1 Indoor',
    status: 'For Rent',
    category: 'Apartment',
    rating: 4.8,
    reviewsCount: 94,
    imageUrl: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1000&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1000&q=80',
      ...DEFAULT_GALLERY.slice(1),
    ],
    isFeatured: true,
    isFavorite: false,
    description:
      'Floor-to-ceiling glass windows offering breathtaking skyline views, Italian marble kitchen island, private balcony lounge, and dedicated rooftop access.',
    facilities: ['Hospital', 'Gas stations', 'Mall', 'Metro'],
    agent: {
      id: 'agent-2',
      name: 'Cody Fisher',
      role: 'Senior Property Advisor',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80',
      phone: '+1 213 555 0148',
    },
    reviews: DEFAULT_REVIEWS,
  },
  {
    id: 'prop-3',
    name: 'Serene Meadow Family Home',
    location: 'Oakridge Road, Pasadena, CA',
    city: 'Pasadena, CA',
    price: 2750,
    period: 'month',
    bedrooms: 3,
    bathrooms: 2,
    area: 2100,
    buildYear: 2020,
    parking: '2 Garage',
    status: 'For Rent',
    category: 'House',
    rating: 4.7,
    reviewsCount: 62,
    imageUrl: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1000&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1000&q=80',
      ...DEFAULT_GALLERY.slice(1),
    ],
    isFeatured: false,
    isFavorite: false,
    description:
      'Spacious suburban sanctuary with lush private backyard, gourmet kitchen, two-car garage, and top-rated neighborhood schools.',
    facilities: ['Hospital', 'Gas stations', 'School', 'Mall'],
    agent: DEFAULT_AGENT,
    reviews: DEFAULT_REVIEWS,
  },
  {
    id: 'prop-4',
    name: 'Nordic Minimalist Studio',
    location: 'Pine Street, Silver Lake, CA',
    city: 'Silver Lake, CA',
    price: 1650,
    period: 'month',
    bedrooms: 1,
    bathrooms: 1,
    area: 680,
    buildYear: 2019,
    parking: '1 Street',
    status: 'For Rent',
    category: 'Studio',
    rating: 4.6,
    reviewsCount: 45,
    imageUrl: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1000&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1000&q=80',
      ...DEFAULT_GALLERY.slice(1),
    ],
    isFeatured: false,
    isFavorite: true,
    description:
      'Elegantly curated open-concept studio with warm hardwood floors, custom cabinetry, natural light, and quiet neighborhood vibes.',
    facilities: ['Cafe', 'Gas stations', 'Mall', 'Park'],
    agent: {
      id: 'agent-3',
      name: 'Anggela',
      role: 'Leasing Specialist',
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=300&q=80',
      phone: '+1 323 555 0114',
    },
    reviews: DEFAULT_REVIEWS,
  },
  {
    id: 'prop-5',
    name: 'Palisades Coastal Villa',
    location: 'Ocean Way, Pacific Palisades, CA',
    city: 'Pacific Palisades, CA',
    price: 6200,
    period: 'month',
    bedrooms: 5,
    bathrooms: 4,
    area: 4100,
    buildYear: 2023,
    parking: '2 Indoor',
    status: 'For Rent',
    category: 'Villa',
    rating: 5.0,
    reviewsCount: 88,
    imageUrl: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=80',
      ...DEFAULT_GALLERY.slice(1),
    ],
    isFeatured: true,
    isFavorite: false,
    description:
      'Breathtaking oceanfront estate with private cliffside deck, infinity spa, outdoor fire pit, and chef-grade Viking appliances.',
    facilities: ['Beach', 'Hospital', 'Mall', 'Gas stations'],
    agent: DEFAULT_AGENT,
    reviews: DEFAULT_REVIEWS,
  },
  {
    id: 'prop-6',
    name: 'The Metropolitan Loft',
    location: 'Broadway Corridor, Santa Monica, CA',
    city: 'Santa Monica, CA',
    price: 2400,
    period: 'month',
    bedrooms: 2,
    bathrooms: 1,
    area: 1200,
    buildYear: 2020,
    parking: '1 Indoor',
    status: 'For Rent',
    category: 'Apartment',
    rating: 4.7,
    reviewsCount: 73,
    imageUrl: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1000&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1000&q=80',
      ...DEFAULT_GALLERY.slice(1),
    ],
    isFeatured: false,
    isFavorite: false,
    description:
      'Industrial chic loft with exposed brick walls, 14-foot exposed beam ceilings, walk-in closets, and minutes to the beach pier.',
    facilities: ['Hospital', 'Gas stations', 'Mall', 'Beach'],
    agent: {
      id: 'agent-2',
      name: 'Cody Fisher',
      role: 'Senior Property Advisor',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80',
      phone: '+1 213 555 0148',
    },
    reviews: DEFAULT_REVIEWS,
  },
  {
    id: 'prop-7',
    name: 'Maplewood Craftsman House',
    location: 'Sycamore Ave, Burbank, CA',
    city: 'Burbank, CA',
    price: 3100,
    period: 'month',
    bedrooms: 4,
    bathrooms: 2,
    area: 2450,
    buildYear: 2018,
    parking: '2 Indoor',
    status: 'For Rent',
    category: 'House',
    rating: 4.8,
    reviewsCount: 51,
    imageUrl: 'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&w=1000&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&w=1000&q=80',
      ...DEFAULT_GALLERY.slice(1),
    ],
    isFeatured: false,
    isFavorite: false,
    description:
      'Charming renovated craftsman residence with wraparound front porch, modern smart fixtures, sunlit breakfast nook, and fruit trees.',
    facilities: ['Hospital', 'Gas stations', 'Mall', 'Park'],
    agent: DEFAULT_AGENT,
    reviews: DEFAULT_REVIEWS,
  },
  {
    id: 'prop-8',
    name: 'Artisan Urban Micro-Studio',
    location: 'Spring St, Arts District, LA',
    city: 'Los Angeles, CA',
    price: 1450,
    period: 'month',
    bedrooms: 1,
    bathrooms: 1,
    area: 550,
    buildYear: 2021,
    parking: '1 Covered',
    status: 'For Rent',
    category: 'Studio',
    rating: 4.5,
    reviewsCount: 39,
    imageUrl: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1000&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1000&q=80',
      ...DEFAULT_GALLERY.slice(1),
    ],
    isFeatured: false,
    isFavorite: false,
    description:
      'Compact and functional designer studio in the vibrant Arts District, near trendy cafes, gallery spaces, and metro stations.',
    facilities: ['Metro', 'Gas stations', 'Mall', 'Cafe'],
    agent: {
      id: 'agent-3',
      name: 'Anggela',
      role: 'Leasing Specialist',
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=300&q=80',
      phone: '+1 323 555 0114',
    },
    reviews: DEFAULT_REVIEWS,
  },
];

export const INITIAL_BOOKINGS: BookingItem[] = [
  {
    id: 'book-1',
    propertyId: 'prop-2',
    propertyName: 'Skyline Modern Penthouse',
    location: 'Grand Avenue, Downtown, Los Angeles',
    imageUrl: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1000&q=80',
    dateRange: '12 Aug - 12 Sep',
    months: 1,
    monthlyPrice: 3200,
    tax: 10,
    totalPrice: 3210,
    paymentLabel: '•••• 3321',
    status: 'upcoming',
    badgeLabel: 'Waiting payment',
    agentPhone: '+1 213 555 0148',
  },
  {
    id: 'book-2',
    propertyId: 'prop-1',
    propertyName: 'The Glass Haven Luxury Villa',
    location: 'Sunset Boulevard, Beverly Hills, CA',
    imageUrl: 'https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=1000&q=80',
    dateRange: '08 Aug - 12 Sep',
    months: 1,
    monthlyPrice: 4800,
    tax: 10,
    totalPrice: 4810,
    paymentLabel: '•••• 3321',
    status: 'upcoming',
    badgeLabel: 'Checkin',
    agentPhone: '+1 310 555 0192',
  },
  {
    id: 'book-3',
    propertyId: 'prop-4',
    propertyName: 'Nordic Minimalist Studio',
    location: 'Pine Street, Silver Lake, CA',
    imageUrl: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1000&q=80',
    dateRange: '01 Jun - 01 Jul',
    months: 1,
    monthlyPrice: 1650,
    tax: 10,
    totalPrice: 1660,
    paymentLabel: '•••• 3321',
    status: 'completed',
    badgeLabel: 'Completed',
    hasReviewed: false,
    agentPhone: '+1 323 555 0114',
  },
  {
    id: 'book-4',
    propertyId: 'prop-6',
    propertyName: 'The Metropolitan Loft',
    location: 'Broadway Corridor, Santa Monica, CA',
    imageUrl: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1000&q=80',
    dateRange: '10 May - 10 Jun',
    months: 1,
    monthlyPrice: 2400,
    tax: 10,
    totalPrice: 2410,
    paymentLabel: 'PayPal',
    status: 'cancelled',
    badgeLabel: 'Cancelled',
    agentPhone: '+1 213 555 0148',
  },
];

export const INITIAL_CARDS: PaymentCard[] = [
  {
    id: 'card-1',
    brand: 'mastercard',
    holderName: 'Brooklyn Simmons',
    last4: '3321',
    cardNumber: '1234 5678 9101 3321',
    expiry: '06/28',
  },
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    section: 'Today',
    type: 'listing',
    message: 'Congratulations, your booking for The Glass Haven Luxury Villa is active.',
    time: '2m ago',
    unread: true,
  },
  {
    id: 'notif-2',
    section: 'Today',
    type: 'profile',
    message: 'Welcome, Don’t forget to complete your personal info in Edit Profile.',
    time: '1h ago',
    unread: true,
  },
  {
    id: 'notif-3',
    section: 'Yesterday',
    type: 'message',
    message: 'Anggela and Cody Fisher sent you a message, check it now.',
    time: 'Yesterday',
    unread: false,
  },
  {
    id: 'notif-4',
    section: 'Yesterday',
    type: 'listing',
    message: '20% Cashback voucher HOUSELY20 is ready to apply on your next booking.',
    time: 'Yesterday',
    unread: true,
  },
  {
    id: 'notif-5',
    section: 'Yesterday',
    type: 'profile',
    message: 'Your payment method ending in 3321 was verified successfully.',
    time: 'Yesterday',
    unread: false,
  },
];

export const INITIAL_CHATS: ChatThread[] = [
  {
    id: 'chat-1',
    agentId: 'agent-2',
    name: 'Cody Fisher',
    role: 'Senior Property Advisor',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80',
    online: true,
    lastMessage: 'Hi there, the price is negotiable',
    lastTime: '1:30 AM',
    unreadCount: 1,
    propertyId: 'prop-2',
    messages: [
      {
        id: 'm-1',
        sender: 'me',
        text: 'Hello we are interested in this how about the price ?',
        time: '1:22 AM',
        propertyId: 'prop-2',
      },
      {
        id: 'm-2',
        sender: 'me',
        text: 'can it be negotiated ?',
        time: '1:22 AM',
      },
      {
        id: 'm-3',
        sender: 'agent',
        text: 'Hi there, the price is negotiable',
        time: '1:30 AM',
      },
    ],
  },
  {
    id: 'chat-2',
    agentId: 'agent-3',
    name: 'Anggela',
    role: 'Leasing Specialist',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=300&q=80',
    online: true,
    lastMessage: 'Thank you for information',
    lastTime: '1:22 AM',
    unreadCount: 0,
    propertyId: 'prop-4',
    messages: [
      {
        id: 'm-21',
        sender: 'agent',
        text: 'Welcome! Let me know when you want to tour Nordic Minimalist Studio.',
        time: '1:18 AM',
        propertyId: 'prop-4',
      },
      {
        id: 'm-22',
        sender: 'me',
        text: 'Thank you for information',
        time: '1:22 AM',
      },
    ],
  },
  {
    id: 'chat-3',
    agentId: 'agent-1',
    name: 'Esther Howard',
    role: 'Real Estate Agent',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80',
    online: true,
    lastMessage: 'Have a plan for discuss this ?',
    lastTime: '8:22 PM',
    unreadCount: 2,
    propertyId: 'prop-1',
    messages: [
      {
        id: 'm-31',
        sender: 'agent',
        text: 'Have a plan for discuss this ? The Glass Haven Luxury Villa is open for viewing.',
        time: '8:22 PM',
        propertyId: 'prop-1',
      },
    ],
  },
  {
    id: 'chat-4',
    agentId: 'agent-4',
    name: 'Theresa Webb',
    role: 'Property Manager',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=300&q=80',
    online: false,
    lastMessage: 'Your lease documents are ready for review.',
    lastTime: '8:22 PM',
    unreadCount: 0,
    propertyId: 'prop-3',
    messages: [
      {
        id: 'm-41',
        sender: 'agent',
        text: 'Your lease documents are ready for review.',
        time: '8:22 PM',
      },
    ],
  },
  {
    id: 'chat-5',
    agentId: 'agent-5',
    name: 'Guy Hawkins',
    role: 'Villa Concierge',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
    online: true,
    lastMessage: 'Pool maintenance is scheduled every Tuesday.',
    lastTime: 'Yesterday',
    unreadCount: 0,
    propertyId: 'prop-5',
    messages: [
      {
        id: 'm-51',
        sender: 'agent',
        text: 'Pool maintenance is scheduled every Tuesday.',
        time: 'Yesterday',
      },
    ],
  },
];

export const LOCATIONS = [
  'Beverly Hills, CA',
  'Los Angeles, CA',
  'Pasadena, CA',
  'Santa Monica, CA',
  'Pacific Palisades, CA',
  'Silver Lake, CA',
  'Burbank, CA',
];

export const CURRENT_USER = {
  name: 'Brooklyn Simmons',
  email: 'brooklynsim@gmail.com',
  phone: '+1 (310) 555-0184',
  avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
  location: 'Beverly Hills, CA',
  savedCount: 14,
  rentingCount: 1,
  reviewsCount: 8,
};
