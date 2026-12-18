<<<<<<< HEAD
# Housely - Real Estate & House Rental App 🏡

A modern, premium React Native Expo real estate rental application built with **TypeScript**, **Expo Router**, and the **Housely** design system (Google Stitch inspired).

---

## ✨ Features & Complete Screen Flow

- **Screen 1: Splash Screen (`app/index.tsx`)**
  - Minimalist pure white background
  - Centered **Housely** pin emblem with house cutout & glowing shadow reflection
  - Bold uppercase wordmark **HOUSELY** with tracking (`letter-spacing: 4px`)
  - Smooth scale & pulse entrance animation
  - Automatically transitions to Onboarding after 2.5 seconds (or tap to skip)

- **Screen 2: Interactive 3-Slide Onboarding Flow (`app/onboarding.tsx`)**
  - **Slide 1**:
    - Capsule illustration (interior staircase + purple architecture)
    - Heading: "Find the **perfect place** for your future house"
    - Subtitle: *"find the best place for your dream house with your family and loved ones"*
    - Indicator: `[▬] [•] [•]` | Action: **Next** & **Skip**
  - **Slide 2**:
    - Capsule illustration (agent handshake deal + purple living room)
    - Heading: "Fast sell your property in just **one click**"
    - Subtitle: *"Simplify the property sales process with just your smartphone"*
    - Indicator: `[•] [▬] [•]` | Action: **Next** & **Skip**
  - **Slide 3**:
    - Capsule illustration (cozy living room + purple skyscraper)
    - Heading: "find your **dream home** with us"
    - Subtitle: *"Just search and select your favorite property you want to locate"*
    - Indicator: `[•] [•] [▬]` | Action: **Get Started**
  - Supports horizontal swipe gestures (`FlatList` paging) and button taps

- **Screen 3: Sign In / Login Screen (`app/(auth)/login.tsx`)**
  - Navigation back button `←`
  - Heading: **"Welcome Back !"**
  - Subtitle: *"Sign in with your email and password or social media to continue"*
  - Email input with focus highlight
  - Password input with toggleable show/hide password visibility
  - Validation error state: *"The entered password is wrong !"* with soft red outline (`#FDA29B`)
  - **Remember me** checkbox and **Forgot password ?** link
  - Primary **Sign in** button with purple glow shadow
  - Centered **"Or"** divider and circular **Facebook** & **Google** social buttons
  - Footer link: *"Don’t have account ? Sign up"* (navigates to Register screen)

- **Screen 4: Register Account / Sign Up Screen (`app/(auth)/signup.tsx`)**
  - Navigation back button `←`
  - Heading: **"Register Account"**
  - Subtitle: *"Sign in with your email and password or social media to continue"*
  - Email, Username, and Password input fields
  - Checkbox: *"Agree with **terms** and **privacy**"*
  - Primary **Sign up** button with loading feedback
  - Centered **"Or"** divider and circular **Facebook** & **Google** social buttons
  - Footer link: *"Already have an account ? Sign in"* (navigates to Sign in screen)

- **Screen 5: Forgot Password (`app/(auth)/forgot-password.tsx`)**
  - Navigation back button `←`
  - Heading: **"Forgot Password"**
  - Subtitle: *"Select which contact details should we use to reset your password"*
  - Selectable contact cards: **Via phone** (`+62 85 -5***488-65`) and **Via email** (`mu***@gmail.com`)
  - Active purple card border on selection
  - **Continue** button navigating to OTP verification

- **Screen 6: Verify your Email OTP (`app/(auth)/verify-otp.tsx`)**
  - Navigation back button `←`
  - Heading: **"Verify your Email"**
  - Subtitle: *"Please enter 4 digit verification that have been sent to your email address"*
  - 4 individual rounded input boxes with auto-focus advancing and backspace support
  - Resend code action: *"Didn’t receive code ? Resend code"* in accent coral
  - **Verify** button navigating to Create New Password

- **Screen 7: Create New Password (`app/(auth)/reset-password.tsx`)**
  - Navigation back button `←`
  - Heading: **"Create New Password"**
  - Subtitle: *"Please enter a new password to change"*
  - New Password and Confirm Password inputs with validation
  - **Change password** button navigating to Success

- **Screen 8: Success Changed (`app/(auth)/reset-success.tsx`)**
  - Glowing circular badge with purple shield and white checkmark
  - Heading: **"Success!"**
  - Subtitle: *"You password has been changed. Please log in again with a new password."*
  - **Continue** button returning directly to the Sign in screen

- **Screen 9: Home Dashboard (`app/(tabs)/home.tsx`)**
  - User greeting with profile avatar and notification bell
  - Interactive Location Selector modal (*Beverly Hills, CA*, *Los Angeles, CA*, *Pasadena, CA*, etc.)
  - Real-time property Search Bar with location and keyword filtering
  - Category filter pills (**All**, **Apartment**, **House**, **Villa**, **Studio**)
  - **Featured Properties** horizontal carousel
  - **Recommended Properties** vertical feed
  - Property cards with specs, monthly price, and interactive favorite heart toggle
  - Slide-up Property Detail sheet with complete specifications and **Rent Now** button

- **Screen 6: Explore Screen (`app/(tabs)/explore.tsx`)**
  - Real-time search with price bracket filters (*All Prices*, *Under $2,000*, *$2,000 - $4,000*, *Above $4,000*)

- **Screen 7: Favorites Screen (`app/(tabs)/favorites.tsx`)**
  - Live bookmarking of saved homes with instant toggle and empty-state guidance

- **Screen 8: Profile Screen (`app/(tabs)/profile.tsx`)**
  - User details, rental statistics (Saved, Renting, Reviews), account preferences, and **Log Out** button

---

## 🎨 Housely Color Theme & Typography

| Token | Color Code | Description |
| :--- | :--- | :--- |
| **Primary** | `#7F56D9` | Housely purple (Buttons, Active Pill, Focused Border, Logo Pin) |
| **Primary Dark** | `#6941C6` | Active states & deep contrast accents |
| **Primary Light** | `#F9F5FF` | Badge & highlight container fills |
| **Background** | `#FFFFFF` | Minimalist clean white canvas |
| **Primary Text** | `#1D2939` | High-contrast dark charcoal for headings & labels |
| **Secondary Text** | `#667085` | Subtitles & description text |
| **Muted Text** | `#98A2B3` | Secondary captions, placeholders & light hints |
| **Border** | `#E4E7EC` | Clean light input borders & dividers |
| **Error Border** | `#FDA29B` | Soft red outline on error |
| **Error Text** | `#F04438` | Coral red error validation messages |
| **Social Button** | `#EEF2F6` | Circular background for Facebook & Google buttons |

---

## 📁 Project Architecture

```
house-rental-app/
├── app/
│   ├── _layout.tsx           # Root navigation stack (Splash, Onboarding, Auth, Tabs)
│   ├── index.tsx             # Screen 1: Housely Splash screen
│   ├── onboarding.tsx        # Screen 2: 3-step interactive Onboarding carousel
│   ├── (auth)/
│   │   ├── _layout.tsx       # Auth stack navigator (slide_from_right)
│   │   ├── login.tsx         # Sign in screen
│   │   ├── signup.tsx        # Register account screen
│   │   ├── forgot-password.tsx # Forgot password contact selector
│   │   ├── verify-otp.tsx    # 4-digit OTP verification screen
│   │   ├── reset-password.tsx # Create new password screen
│   │   └── reset-success.tsx # Success password changed screen
│   └── (tabs)/
│       ├── _layout.tsx       # Bottom tab bar configuration
│       ├── home.tsx          # Screen 5: Home property dashboard & search
│       ├── explore.tsx       # Screen 6: Explore rentals with price bracket filters
│       ├── favorites.tsx     # Screen 7: Bookmarked wishlist screen
│       └── profile.tsx       # Screen 8: Profile, stats & account settings
├── components/
│   ├── HouselyLogo.tsx       # Vector Housely pin emblem with house cutout
│   ├── SocialButtons.tsx     # Circular Facebook & Google authentication buttons
│   ├── AppButton.tsx         # Reusable button with variants, sizes & loading states
│   ├── AppInput.tsx          # Reusable input with focus highlight & show/hide toggle
│   ├── PropertyCard.tsx      # Vertical and featured property cards
│   ├── SearchBar.tsx         # Search bar with filter action and clear button
│   └── CategoryFilter.tsx    # Horizontal category selector with icons
├── constants/
│   ├── Colors.ts             # Housely design system color tokens
│   ├── Typography.ts         # Sora font family tokens (Regular, Medium, SemiBold, Bold, ExtraBold)
│   └── DummyData.ts          # Sample listings, categories, and user profile
└── assets/
    ├── images/
    │   ├── onboarding/       # High-resolution onboarding illustration assets
    │   └── housely_splash_logo.png
    └── icons/
```

---

## 🚀 How to Run the Application (Node.js + Expo)

### One-Time Node.js & Expo Setup
```bash
npm run setup
```
This installs root Expo + `backend/` Node.js dependencies, creates `.env` files if missing, and seeds `backend/data/db.json`.

### Start Node.js Backend + Expo Together
```bash
npm run dev
```

### Individual Commands
```bash
npm run backend:start   # Start Node.js API server on http://localhost:4000
npm run backend:dev     # Start Node.js API with watch mode
npm run backend:test    # Run Node.js API integration tests
npm run backend:seed    # Reset & re-seed backend/data/db.json
npx expo start          # Start Expo dev server only
```

### Run on Android
```bash
npm run android
```

### Run on iOS
```bash
npm run ios
```

### Run on Web
```bash
npm run web
```
=======
# house-rental-app
>>>>>>> 8eba5d95b711a4e6e4a1c81990f3f18cbbfd039e
