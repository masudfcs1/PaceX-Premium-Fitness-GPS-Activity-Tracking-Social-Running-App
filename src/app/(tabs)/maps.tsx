import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Image,
  ImageSourcePropType,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/ThemeContext';
import { useAppStore } from '@/store/useAppStore';
import {
  Badge,
  Button,
  Card,
  Chip,
  EmptyState,
  InputField,
} from '@/components/ui/Primitives';
import { InteractiveRouteMap } from '@/components/maps/InteractiveRouteMap';
import { SPORT_MAP } from '@/constants/sports';
import { MapStyleType, TrackPoint } from '@/types/models';
import {
  GpsSubscription,
  checkLocationPermissions,
  getCurrentGpsPosition,
  requestLocationPermissions,
  startGpsWatcher,
} from '@/services/gps';
import { formatDistance, formatDuration, formatElevation } from '@/utils/format';
import { radius, spacing, typography } from '@/theme/tokens';

const COASTAL_IMG = require('../../../assets/images/route-coastal.jpg') as ImageSourcePropType;
const CITY_IMG = require('../../../assets/images/route-city.jpg') as ImageSourcePropType;

export default function MapsScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const routes = useAppStore((s) => s.routes);
  const settings = useAppStore((s) => s.settings);
  const updateSettings = useAppStore((s) => s.updateSettings);
  const updatePermissions = useAppStore((s) => s.updatePermissions);
  const toggleSaveRoute = useAppStore((s) => s.toggleSaveRoute);
  const setActiveFollowRouteId = useAppStore((s) => s.setActiveFollowRouteId);
  const showToast = useAppStore((s) => s.showToast);

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'run' | 'cycle' | 'hike' | 'saved'>('all');
  const [selectedRouteId, setSelectedRouteId] = useState<string>(routes[0]?.id ?? '');
  const [userLocation, setUserLocation] = useState<TrackPoint | null>(null);
  const [followUser, setFollowUser] = useState(false);
  const watchRef = useRef<GpsSubscription | null>(null);

  const startLiveUserLocation = async (centerImmediately: boolean) => {
    const res = await requestLocationPermissions();
    updatePermissions({
      locationGranted: res.foreground,
      backgroundLocationGranted: res.background,
    });
    if (!res.foreground) {
      showToast(res.message ?? 'Enable location permission to view your position', 'warning');
      return;
    }
    if (centerImmediately) setFollowUser(true);
    const fix = await getCurrentGpsPosition();
    if (fix.point) setUserLocation(fix.point);
    if (!watchRef.current) {
      watchRef.current = await startGpsWatcher(
        (pt) => setUserLocation(pt),
        () => {}
      );
    }
  };

  useEffect(() => {
    let alive = true;
    checkLocationPermissions().then(async (res) => {
      if (!alive || !res.foreground) return;
      const fix = await getCurrentGpsPosition();
      if (alive && fix.point) setUserLocation(fix.point);
      if (alive && !watchRef.current) {
        watchRef.current = await startGpsWatcher(
          (pt) => {
            if (alive) setUserLocation(pt);
          },
          () => {}
        );
      }
    });
    return () => {
      alive = false;
      watchRef.current?.remove();
      watchRef.current = null;
    };
  }, []);

  const filteredRoutes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return routes.filter((rt) => {
      if (filter === 'saved' && !rt.isSaved) return false;
      if (filter === 'run' && !['run', 'trail_run'].includes(rt.sport)) return false;
      if (filter === 'cycle' && !['cycle', 'mtb'].includes(rt.sport)) return false;
      if (filter === 'hike' && rt.sport !== 'hike') return false;
      if (!q) return true;
      return (
        rt.name.toLowerCase().includes(q) ||
        rt.location.toLowerCase().includes(q) ||
        rt.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [filter, routes, search]);

  const activeRoute =
    routes.find((r) => r.id === selectedRouteId) ?? filteredRoutes[0] ?? routes[0];

  const getDiffColor = (diff: string) =>
    diff === 'easy'
      ? colors.success
      : diff === 'moderate'
        ? colors.info
        : diff === 'hard'
          ? colors.warning
          : colors.danger;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <View
        style={{
          paddingTop: Math.max(insets.top + 8, 16),
          paddingHorizontal: spacing.lg,
          paddingBottom: spacing.sm,
          gap: 12,
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
          <View style={{ flex: 1 }}>
            <Text style={[typography.h1, { color: colors.text }]} numberOfLines={1}>Explore Routes</Text>
            <Text style={[typography.caption, { color: colors.textSecondary }]} numberOfLines={1}>
              Discover nearby runs, climbs & community tracks
            </Text>
          </View>
          <Badge label={settings.mapStyle.toUpperCase()} color={colors.accent} icon="layers-outline" />
        </View>
        <InputField
          placeholder="Search city, park, or route..."
          icon="search-outline"
          value={search}
          onChangeText={setSearch}
        />
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingBottom: 120, gap: 16 }}>
        {/* Filter chips */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          {(
            [
              ['all', 'All Routes'],
              ['run', 'Running'],
              ['cycle', 'Cycling'],
              ['hike', 'Hiking'],
              ['saved', 'Saved'],
            ] as const
          ).map(([key, label]) => (
            <Chip key={key} label={label} selected={filter === key} onPress={() => setFilter(key)} />
          ))}
        </ScrollView>

        {/* Interactive Discovery Map */}
        {activeRoute ? (
          <View style={{ gap: 10 }}>
            <InteractiveRouteMap
              track={followUser ? [] : activeRoute.track}
              secondaryTrack={followUser ? activeRoute.track : undefined}
              userLocation={userLocation}
              followUser={followUser}
              height={252}
              routeColor={SPORT_MAP[activeRoute.sport].color}
              mapStyle={settings.mapStyle}
              showControls
              showLiveDot={Boolean(userLocation)}
              onUserPan={() => setFollowUser(false)}
              onPressLocate={() => void startLiveUserLocation(true)}
              label={
                followUser && userLocation
                  ? `My Location · ±${Math.round(userLocation.accuracy ?? 0)}m`
                  : `${activeRoute.name} · ${formatDistance(activeRoute.distanceMeters, settings.units, 1)}`
              }
              onChangeMapStyle={(st: MapStyleType) => updateSettings({ mapStyle: st })}
            />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
              <Chip
                label={followUser ? 'Following Me' : 'My Location'}
                icon="locate"
                selected={followUser}
                color={colors.info}
                onPress={() => void startLiveUserLocation(true)}
              />
              {(
                [
                  ['standard', 'Streets'],
                  ['terrain', 'Topo Terrain'],
                  ['satellite', 'Satellite'],
                ] as Array<[MapStyleType, string]>
              ).map(([st, lbl]) => (
                <Chip
                  key={st}
                  label={lbl}
                  selected={settings.mapStyle === st}
                  onPress={() => {
                    setFollowUser(false);
                    updateSettings({ mapStyle: st });
                  }}
                />
              ))}
            </ScrollView>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Button
                title="View Details"
                variant="secondary"
                size="sm"
                style={{ flex: 1 }}
                onPress={() => router.push(`/route/${activeRoute.id}`)}
              />
              <Button
                title="Follow Route"
                size="sm"
                icon="navigate"
                style={{ flex: 1 }}
                onPress={() => {
                  setActiveFollowRouteId(activeRoute.id);
                  router.push('/(tabs)/record');
                }}
              />
            </View>
          </View>
        ) : null}

        {/* Route Cards */}
        {filteredRoutes.length === 0 ? (
          <EmptyState
            icon="map-outline"
            title="No routes match your search"
            message="Try another keyword or clear your sport filter."
            actionLabel="Show All Routes"
            onAction={() => {
              setSearch('');
              setFilter('all');
            }}
          />
        ) : (
          <View style={{ gap: 14 }}>
            {filteredRoutes.map((rt) => {
              const sport = SPORT_MAP[rt.sport];
              const isSelected = activeRoute?.id === rt.id;
              const coverImg =
                rt.imageKey === 'coastal' ? COASTAL_IMG : rt.imageKey === 'city' ? CITY_IMG : null;

              return (
                <Pressable
                  key={rt.id}
                  onPress={() => {
                    setFollowUser(false);
                    setSelectedRouteId(rt.id);
                  }}
                  onLongPress={() => router.push(`/route/${rt.id}`)}
                >
                  <Card
                    padded={false}
                    style={{
                      overflow: 'hidden',
                      borderColor: isSelected ? colors.primary : colors.border,
                    }}
                  >
                    {coverImg ? (
                      <View style={{ height: 120, position: 'relative' }}>
                        <Image
                          source={coverImg}
                          style={{ width: '100%', height: '100%' }}
                          resizeMode="cover"
                        />
                        <LinearGradient
                          colors={['rgba(7,8,11,0.42)', 'rgba(7,8,11,0.08)', 'rgba(7,8,11,0.62)']}
                          style={{ position: 'absolute', inset: 0 }}
                        />
                        <View style={{ position: 'absolute', left: 12, top: 12, flexDirection: 'row', gap: 6 }}>
                          <Badge label={rt.difficulty.toUpperCase()} color={getDiffColor(rt.difficulty)} soft={false} />
                          <Badge label={rt.surface.toUpperCase()} color="#FFFFFF" soft={false} />
                        </View>
                        <Pressable
                          onPress={() => toggleSaveRoute(rt.id)}
                          style={{
                            position: 'absolute',
                            right: 12,
                            top: 12,
                            width: 34,
                            height: 34,
                            borderRadius: 17,
                            backgroundColor: 'rgba(9,10,13,0.72)',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          <Ionicons
                            name={rt.isSaved ? 'bookmark' : 'bookmark-outline'}
                            size={18}
                            color={rt.isSaved ? colors.primary : '#FFFFFF'}
                          />
                        </Pressable>
                      </View>
                    ) : null}

                    <View style={{ padding: spacing.lg, gap: 10 }}>
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                        <View style={{ flex: 1 }}>
                          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                            <Ionicons name={sport.icon} size={14} color={sport.color} />
                            <Text style={{ color: sport.color, fontSize: 11, fontWeight: '700' }}>
                              {sport.label}
                            </Text>
                            {!coverImg ? (
                              <Badge label={rt.difficulty.toUpperCase()} color={getDiffColor(rt.difficulty)} />
                            ) : null}
                          </View>
                          <Text style={[typography.h3, { color: colors.text, marginTop: 3 }]}>
                            {rt.name}
                          </Text>
                          <Text style={[typography.caption, { color: colors.textSecondary }]}>
                            {rt.location} · by @{rt.creatorHandle}
                          </Text>
                        </View>
                        {!coverImg ? (
                          <Pressable onPress={() => toggleSaveRoute(rt.id)} hitSlop={8}>
                            <Ionicons
                              name={rt.isSaved ? 'bookmark' : 'bookmark-outline'}
                              size={20}
                              color={rt.isSaved ? colors.primary : colors.textSecondary}
                            />
                          </Pressable>
                        ) : null}
                      </View>

                      <View
                        style={{
                          flexDirection: 'row',
                          justifyContent: 'space-between',
                          backgroundColor: colors.surfaceMuted,
                          borderRadius: radius.sm,
                          paddingVertical: 9,
                          paddingHorizontal: 12,
                        }}
                      >
                        <Text style={{ color: colors.text, fontSize: 12, fontWeight: '700' }}>
                          {formatDistance(rt.distanceMeters, settings.units, 1)}
                        </Text>
                        <Text style={{ color: colors.text, fontSize: 12, fontWeight: '700' }}>
                          +{formatElevation(rt.elevationGainMeters, settings.units)}
                        </Text>
                        <Text style={{ color: colors.textSecondary, fontSize: 12, fontWeight: '600' }}>
                          {formatDuration(rt.estimatedTimeSec, true)}
                        </Text>
                        <Text style={{ color: colors.accent, fontSize: 12, fontWeight: '800' }}>
                          ★ {rt.rating.toFixed(1)}
                        </Text>
                      </View>

                      <Pressable
                        onPress={() => router.push(`/route/${rt.id}`)}
                        style={{ alignSelf: 'flex-end' }}
                      >
                        <Text style={{ color: colors.primary, fontSize: 13, fontWeight: '700' }}>
                          Inspect elevation & guidance →
                        </Text>
                      </Pressable>
                    </View>
                  </Card>
                </Pressable>
              );
            })}
          </View>
        )}
      </ScrollView>
    </View>
  );
}
