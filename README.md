# PaceX — Enterprise Fitness & Social Activity Tracking App

**PaceX** (*Every Effort Measured.*) is an original, Strava-inspired cross-platform fitness and outdoor activity tracking ecosystem built with **Expo SDK 58**, **React Native**, **TypeScript (strict)**, **Expo Router**, **Zustand + AsyncStorage** (offline-first local persistence), and **React Native SVG**.

> **Local-first preview mode**: Per project configuration, no backend server is required. All recorded activities, edits, likes, comments, follows, club posts, messages, training sessions, notifications, privacy zones, settings, and offline sync queue items persist locally via AsyncStorage. A backend-ready REST abstraction lives in `src/services/api.ts`.

## Brand & Design System

- **Dark Mode (default)**: Deep Obsidian `#090A0D`, Carbon Surface `#151821`, Ember Orange `#FF5A1F`, Volt Lime `#B6F500`
- **Light Mode**: Studio White `#F4F6F9`, Elevated Card `#FFFFFF`, restrained Ember `#EA4D15` & Lime `#6BA300`
- **Typography**: Tabular numerals (`tabular-nums`) for live pace, timers, distance, and elevation metrics
- **Brand Assets**: Custom geometric PaceX icon (`assets/images/icon.png`), animated `<PaceXMark />` SVG reveal, and scenic route photography (`assets/images/route-coastal.jpg`, `assets/images/route-city.jpg`)

## Core Modules

| Module | Route / Files | Capabilities |
| --- | --- | --- |
| Auth & Onboarding | `src/app/(auth)/*` | Welcome carousel, login/register (Zod + React Hook Form), OTP password reset preview, multi-step onboarding (metrics, sports, goals, weekly target, GPS permission, privacy) |
| Custom Navigation | `src/components/navigation/CustomTabBar.tsx` | Animated floating pill tab bar: Home, Maps, prominent raised Record orb, Groups, Profile |
| Home Feed | `src/app/(tabs)/index.tsx` | Dynamically computed weekly progress ring, quick module links, active challenges, trending routes, pull-to-refresh, skeletons, sport filters, social feed cards, recommended athletes |
| Live GPS Recording | `src/app/(tabs)/record.tsx` | Real `expo-location` watcher, honest permission banner (never fakes GPS when denied), indoor/manual mode, auto-pause, audio cues, keep-awake, map layers, draft recovery |
| Activity Summary & Detail | `src/app/activity/*` | Post-workout confetti, route map, elevation chart, splits, photo picker, friend tags, visibility, edit/delete, threaded comments, anti-cheat review flag |
| Maps & Route Discovery | `src/app/(tabs)/maps.tsx`, `src/app/route/[id].tsx` | Interactive vector topographic map (Standard / Terrain / Satellite), search & filters, difficulty/surface badges, offline route saving, Follow Route guidance overlay |
| Analytics | `src/app/analytics.tsx` | Timeframe filters (7d/30d/90d/All), KPIs, weekday bar chart, pace progression line chart, sport mix donut, 28-day consistency heatmap, auto-detected PRs |
| Training & Goals | `src/app/training.tsx` | Weekly training schedule, workout completion toggles, custom session creator, editable weekly/monthly distance targets |
| Social, Clubs & Challenges | `src/app/(tabs)/groups.tsx`, `src/app/clubs/*`, `src/app/challenges/[id].tsx` | Create/join clubs, event RSVPs, club announcements & discussions, weekly club leaderboards, challenge progress rings, athlete search & follow |
| Leaderboards & Segments | `src/app/leaderboard.tsx` | Global / City / Friends rankings, verified segments with anti-cheat badges |
| Achievements | `src/app/achievements.tsx` | 13 dynamic badges (5K, 10K, 21K, Marathon, 100/500/1000 km, streaks, speed & elevation milestones) |
| Messaging & Notifications | `src/app/messages/*`, `src/app/notifications.tsx` | Direct & group chat threads, unread counters, mark-all-read notifications center |
| Wearables & Subscription | `src/app/devices.tsx`, `src/app/subscription.tsx` | Honest device link states (Apple Health, Health Connect, Apple Watch, Garmin, BLE HR strap), PaceX Pro free-vs-pro paywall, 14-day trial preview |
| Settings & Offline Sync | `src/app/settings.tsx` | Profile editing, Dark/Light/System theme, Metric/Imperial units, language selector, GPS privacy zones, offline mode simulator + retryable sync queue, JSON data export, logout & account reset |
| Admin Dashboard | `admin/` | Separate Next.js + TypeScript + Tailwind web console for KPI analytics, user moderation, anti-cheat activity review, clubs/challenges, subscriptions, and RBAC audit logs |

## Architecture

```text
src/
  app/                # Expo Router screens & nested layouts
  components/
    animations/       # PaceXLogo, AnimatedSplash, RecordingPulse, LikeHeartButton, ConfettiBurst
    charts/           # BarChart, LineAreaChart, ElevationChart, DonutChart, ConsistencyHeatmap, PaceSplitsList
    feed/             # ActivityFeedCard
    maps/             # InteractiveRouteMap (vector topo + layers + zoom), RouteMiniMap
    navigation/       # CustomTabBar (SDK 58 emitter/navigateToTab)
    ui/               # Primitives, ProgressRing, ToastHost
  constants/          # sports.ts, achievements.ts, mockSeed.ts
  services/           # storage.ts, gps.ts, api.ts, audio.ts
  store/              # useAppStore.ts (Zustand persisted offline-first store)
  theme/              # colors.ts, tokens.ts, ThemeContext.tsx
  types/              # models.ts
  utils/              # format.ts, geo.ts, validation.ts
```

## Commands

```bash
# Start mobile/web dev server
npm start
npm run web
npm run ios
npm run android

# Typecheck
npm run typecheck

# Run core logic tests
node --test tests/core.test.mjs

# Export production web build
npx expo export --platform web --output-dir dist-web

# Run separate Next.js Admin Dashboard
cd admin && npm install && npm run dev
```

## Notes on Native Device Capabilities

- Live background GPS (`ACCESS_BACKGROUND_LOCATION` / `UIBackgroundModes: ["location"]`), BLE heart-rate straps, and Apple Health / Health Connect require an **Expo Development Build** (`npx expo run:ios` / `npx expo run:android` or EAS Build) and physical device permissions.
- The app never fabricates GPS coordinates or heart-rate data when sensors/permissions are absent.
