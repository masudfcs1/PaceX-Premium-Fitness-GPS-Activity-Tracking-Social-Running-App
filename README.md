<div align="center">

<img src="assets/images/icon.png" alt="PaceX App Icon" width="96" height="96" />

# PaceX — Premium Fitness, GPS Activity Tracking & Social Running App

**Every Effort Measured.**

*A Strava-inspired, enterprise-grade cross-platform mobile fitness ecosystem built with **Expo SDK 58**, **React Native**, **TypeScript (strict)**, **Expo Router**, **Zustand + AsyncStorage**, and a separate **Next.js Admin Console**.*

[![Expo SDK 58](https://img.shields.io/badge/Expo-SDK%2058-090A0D?style=for-the-badge&logo=expo&logoColor=white)](https://expo.dev)
[![React Native](https://img.shields.io/badge/React%20Native-0.88-FF5A1F?style=for-the-badge&logo=react&logoColor=white)](https://reactnative.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Offline First](https://img.shields.io/badge/Storage-Local--First-B6F500?style=for-the-badge&labelColor=090A0D)](src/store/useAppStore.ts)
[![Expo Doctor](https://img.shields.io/badge/Expo%20Doctor-18%2F18%20Passed-22C55E?style=for-the-badge&labelColor=090A0D)](app.json)

</div>

---

## 🎬 Launch Film (Pro Promo Commercial — v1.1)

> Full-feature 720p HD H.264 commercial showcase featuring all upgraded **PaceX v1.1** screens, Reanimated UI, Bezier analytics, multi-layer GPS maps, clubs, challenges & Pro.  
> 🎥 **[Watch / Download Full HD 720p MP4 Commercial →](docs/media/pacex-promo.mp4)**

<div align="center">
  <img src="docs/media/pacex-promo.gif" alt="PaceX Pro Launch Commercial" width="100%" />
</div>

---

## 📱 Flagship Experience Showcase

<div align="center">
  <img src="docs/media/showcase-hero.png" alt="PaceX 5-Screen Flagship Showcase" width="100%" />
</div>

---

## 📸 Complete App Screen Gallery (All 20 Screens)

### 1. Brand Launch & Interactive Onboarding
| Animated Splash | Welcome Carousel |
| :---: | :---: |
| <img src="docs/media/screens/00-splash.png" width="260" alt="PaceX Animated Splash" /> | <img src="docs/media/screens/19-welcome.png" width="260" alt="PaceX Welcome Onboarding" /> |

### 2. Core 5-Tab Navigation Experience
| Home Dashboard & Feed | Explore GPS Routes | Live GPS Recording | Community Hub | Athlete Profile |
| :---: | :---: | :---: | :---: | :---: |
| <img src="docs/media/screens/01-home.png" width="180" alt="Home Dashboard" /> | <img src="docs/media/screens/02-maps.png" width="180" alt="GPS Maps & Routes" /> | <img src="docs/media/screens/03-record.png" width="180" alt="Live GPS Recording" /> | <img src="docs/media/screens/04-groups.png" width="180" alt="Clubs & Challenges" /> | <img src="docs/media/screens/05-profile.png" width="180" alt="Athlete Profile" /> |

### 2b. Real Open-Source Map Layers (Zero API Keys, Zero Watermarks)
| Streets (Esri Dark Gray Canvas) | Topographic Terrain (OpenTopoMap) | Aerial Satellite (Esri World Imagery) |
| :---: | :---: | :---: |
| <img src="docs/media/screens/02-maps.png" width="240" alt="Esri Dark Gray Streets Map" /> | <img src="docs/media/screens/02b-maps-terrain.png" width="240" alt="OpenTopoMap Terrain Contours" /> | <img src="docs/media/screens/02c-maps-satellite.png" width="240" alt="Esri World Imagery Satellite" /> |

### 3. Telemetry, Analytics & Route Intelligence
| Advanced Analytics | Activity Detail & Splits | Route Detail & Elevation | Training Plans & Goals |
| :---: | :---: | :---: | :---: |
| <img src="docs/media/screens/06-analytics.png" width="210" alt="Analytics Dashboard" /> | <img src="docs/media/screens/10-activity-detail.png" width="210" alt="Activity Detail" /> | <img src="docs/media/screens/11-route-detail.png" width="210" alt="Route Detail" /> | <img src="docs/media/screens/07-training.png" width="210" alt="Training Plans" /> |

### 4. Social Competition, Clubs, Challenges & Achievements
| Leaderboards & Segments | Achievements & Badges | Club Detail & Events | Challenge Progress |
| :---: | :---: | :---: | :---: |
| <img src="docs/media/screens/08-leaderboard.png" width="210" alt="Leaderboards" /> | <img src="docs/media/screens/09-achievements.png" width="210" alt="Achievements" /> | <img src="docs/media/screens/12-club-detail.png" width="210" alt="Club Detail" /> | <img src="docs/media/screens/13-challenge-detail.png" width="210" alt="Challenge Detail" /> |

### 5. Messaging, Notifications, Wearables, Pro & Settings
| Notifications Center | Direct & Group Chat | Wearables & HR Hub | PaceX Pro Paywall | Settings & Privacy |
| :---: | :---: | :---: | :---: | :---: |
| <img src="docs/media/screens/14-notifications.png" width="180" alt="Notifications" /> | <img src="docs/media/screens/15-messages.png" width="180" alt="Messages" /> | <img src="docs/media/screens/16-devices.png" width="180" alt="Wearables" /> | <img src="docs/media/screens/17-subscription.png" width="180" alt="PaceX Pro" /> | <img src="docs/media/screens/18-settings.png" width="180" alt="Settings" /> |

---

## ✨ Full Feature Matrix

| Category | Implemented Capabilities |
| --- | --- |
| **Brand & Design System** | Original **PaceX** visual identity, dynamic **Dark (`#090A0D` / `#FF5A1F` / `#B6F500`)** & **Light** themes, tabular numerals for telemetry, animated SVG logo & splash reveal |
| **Auth & Onboarding** | Welcome carousel, Email login/register with **Zod + React Hook Form**, Google/Apple preview flows, OTP password reset, 4-step onboarding (body metrics, preferred sports, goals, weekly targets, GPS permission, privacy) |
| **Navigation** | Custom animated floating bottom pill tab bar (`Home`, `Maps`, prominent raised `Record` orb, `Groups`, `Profile`) built for **Expo SDK 58** |
| **Home Feed & Dashboard** | Dynamically computed weekly progress ring (never hardcoded static numbers), active challenges, trending routes, pull-to-refresh skeletons, sport filters, rich activity cards, like animations, comments, save & share, recommended athletes |
| **Live GPS Recording** | Real `expo-location` tracking watcher, **honest permission banner** (never fakes GPS when unavailable), indoor/manual workout modes, auto-pause, audio cues, keep-awake, map layers (`Standard` / `Terrain` / `Satellite`), persisted draft recovery |
| **Activity Summary & Detail** | Confetti celebration, route polyline map, elevation profile, km splits chart, photo picker, friend tags, visibility controls, inline edit/delete, threaded comments, anti-cheat review flag |
| **Maps & Route Discovery** | Real **Web-Mercator (`EPSG:3857`) slippy-tile engine** powered by open-source tiles (**Esri Dark Gray Canvas + Reference labels**, **Esri World Topo**, **OpenTopoMap** contours, and **Esri World Imagery** satellite — zero API keys), drag-to-pan & zoom, road-hugging **OpenStreetMap/OSRM** polylines, offline route saving, **Follow Route** guidance overlay |
| **Analytics & Training** | Timeframe filters (`7d`, `30d`, `90d`, `All`), KPI grid, weekday distance bar chart, pace progression line-area chart, sport mix donut chart, 28-day consistency heatmap, auto-detected PRs, weekly training calendar & custom workouts |
| **Social, Clubs & Challenges** | Follow/unfollow, block/report, create & join clubs, event RSVPs, club announcements & discussions, weekly club leaderboards, challenge progress rings, direct & group chat threads |
| **Leaderboards, Segments & Badges** | Global / City / Friends rankings, verified running & cycling segments with anti-cheat checks, 13 dynamic achievement badges (5K, 10K, 21K, Marathon, 100/500/1000 km, streaks, pace & climb milestones) |
| **Wearables, Pro & Settings** | Honest Apple Health / Health Connect / Apple Watch / Garmin / BLE HR strap link screen, PaceX Pro free-vs-pro paywall & 14-day trial preview, units (`km`/`mi`), language selector, GPS privacy zones, offline mode simulator + sync queue, JSON data export, logout & reset |
| **Admin Console (`admin/`)** | Separate **Next.js + TypeScript + Tailwind CSS** web dashboard for platform KPIs, user moderation, anti-cheat activity review queue, clubs/challenges, subscriptions, and RBAC audit logs |

---

## 🏗️ Architecture

```text
paceX/
├── app.json                     # Expo SDK 58 config, permissions & splash plugin
├── assets/images/               # Custom PaceX icon & editorial route photography
├── docs/media/                  # Promo GIF, HD MP4 commercial, hero banner & 20 screens
├── tests/core.test.mjs          # Unit tests (Haversine, anti-cheat, pace formatting)
├── admin/                       # Separate Next.js + Tailwind Admin Dashboard
└── src/
    ├── app/                     # Expo Router screens & layouts
    │   ├── (auth)/              # Welcome, login, register, forgot-password, onboarding
    │   ├── (tabs)/              # Home, Maps, Record, Groups, Profile
    │   ├── activity/            # Activity detail & post-recording summary
    │   ├── clubs/               # Club detail & create club
    │   ├── challenges/          # Challenge detail & leaderboard
    │   ├── messages/            # Direct & group conversations
    │   ├── route/               # Route detail & elevation guidance
    │   ├── athlete/             # Other athlete profiles
    │   └── *.tsx                # Analytics, Training, Leaderboard, Achievements, Devices, Pro, Settings, Notifications
    ├── components/
    │   ├── animations/          # PaceXLogo, AnimatedSplash, RecordingPulse, LikeHeartButton, ConfettiBurst
    │   ├── charts/              # BarChart, LineAreaChart, ElevationChart, DonutChart, ConsistencyHeatmap, PaceSplitsList
    │   ├── feed/                # ActivityFeedCard
    │   ├── maps/                # InteractiveRouteMap, RouteMiniMap
    │   ├── navigation/          # CustomTabBar (SDK 58 emitter / navigateToTab)
    │   └── ui/                  # Primitives, ProgressRing, ToastHost
    ├── constants/               # sports.ts, achievements.ts, mockSeed.ts
    ├── services/                # storage.ts, gps.ts, api.ts, audio.ts
    ├── store/                   # useAppStore.ts (Zustand persisted offline-first store)
    ├── theme/                   # colors.ts, tokens.ts, ThemeContext.tsx
    ├── types/                   # models.ts
    └── utils/                   # format.ts, geo.ts, validation.ts.
```

---

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Run the mobile / web app
npm start            # Interactive Expo CLI
npm run web          # Web preview
npm run ios          # iOS simulator
npm run android      # Android emulator

# Quality checks
npm run typecheck    # Strict TypeScript check (0 errors)
npx expo-doctor      # Expo SDK 58 config check (20/20 passed)
node --test tests/core.test.mjs

# Production web export
npx expo export --platform web --output-dir dist-web

# Run separate Next.js Admin Dashboard
cd admin && npm install && npm run dev
```

---

## 🔒 Local-First Storage & Honest Telemetry Note

- **Zero backend required**: All user data, activities, edits, likes, comments, follows, club posts, messages, training sessions, notifications, privacy zones, and offline sync queue items persist locally via `AsyncStorage` (`src/store/useAppStore.ts`). Set `EXPO_PUBLIC_API_URL` later to wire the REST client in `src/services/api.ts`.
- **Native hardware honesty**: Background GPS (`ACCESS_BACKGROUND_LOCATION` / `UIBackgroundModes: ["location"]`), BLE heart-rate straps, and Apple Health / Health Connect require an **Expo Development Build** on a physical device. PaceX never fabricates GPS coordinates or heart-rate readings when permissions or sensors are unavailable.

---

<div align="center">
  <sub>Built with precision · <strong>PaceX</strong> · Every Effort Measured.</sub>
</div>
