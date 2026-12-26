import React from 'react';
import { ScrollView, Share, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/ThemeContext';
import { useAppStore } from '@/store/useAppStore';
import { Badge, Button, Card, ScreenHeader } from '@/components/ui/Primitives';
import { InteractiveRouteMap } from '@/components/maps/InteractiveRouteMap';
import { ElevationChart } from '@/components/charts/Charts';
import { SPORT_MAP } from '@/constants/sports';
import { formatDistance, formatDuration, formatElevation } from '@/utils/format';

export default function RouteDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const route = useAppStore((s) => s.routes.find((r) => r.id === id));
  const settings = useAppStore((s) => s.settings);
  const toggleSaveRoute = useAppStore((s) => s.toggleSaveRoute);
  const setActiveFollowRouteId = useAppStore((s) => s.setActiveFollowRouteId);
  const updateSettings = useAppStore((s) => s.updateSettings);

  if (!route) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top }}>
        <ScreenHeader title="Route" />
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: colors.text }}>Route not found</Text>
        </View>
      </View>
    );
  }

  const sport = SPORT_MAP[route.sport];

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top }}>
      <ScreenHeader title={route.name} subtitle={route.location} />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 44, gap: 16 }}>
        <InteractiveRouteMap
          track={route.track}
          height={250}
          routeColor={sport.color}
          mapStyle={settings.mapStyle}
          showControls
          onChangeMapStyle={(st) => updateSettings({ mapStyle: st })}
        />

        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          <Badge label={sport.label} color={sport.color} />
          <Badge label={route.difficulty.toUpperCase()} color={colors.warning} />
          <Badge label={route.surface.toUpperCase()} color={colors.info} />
          {route.tags.map((t) => (
            <Badge key={t} label={t} color={colors.accent} />
          ))}
        </View>

        <Card style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <StatItem label="Distance" value={formatDistance(route.distanceMeters, settings.units, 1)} />
          <StatItem label="Elevation" value={formatElevation(route.elevationGainMeters, settings.units)} />
          <StatItem label="Est. Time" value={formatDuration(route.estimatedTimeSec, true)} />
          <StatItem label="Rating" value={`★ ${route.rating}`} />
        </Card>

        <Card style={{ gap: 8 }}>
          <Text style={{ color: colors.text, fontSize: 16, fontWeight: '700' }}>Overview</Text>
          <Text style={{ color: colors.textSecondary, fontSize: 14, lineHeight: 21 }}>
            {route.description}
          </Text>
          <Text style={{ color: colors.textMuted, fontSize: 12 }}>
            Curated by {route.creatorName} (@{route.creatorHandle}) · {route.reviewCount} ratings
          </Text>
        </Card>

        <Card style={{ gap: 10 }}>
          <Text style={{ color: colors.text, fontSize: 16, fontWeight: '700' }}>Elevation Profile</Text>
          <ElevationChart track={route.track} units={settings.units} />
        </Card>

        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Button
            title={route.isSaved ? 'Saved' : 'Save Offline'}
            variant="secondary"
            icon={route.isSaved ? 'bookmark' : 'bookmark-outline'}
            onPress={() => toggleSaveRoute(route.id)}
            style={{ flex: 1 }}
          />
          <Button
            title="Share"
            variant="ghost"
            icon="share-outline"
            onPress={() =>
              Share.share({
                message: `Check out ${route.name} (${formatDistance(route.distanceMeters, settings.units, 1)}) on PaceX!`,
              })
            }
          />
        </View>

        <Button
          title="Follow Route & Start Recording"
          size="lg"
          fullWidth
          icon="navigate"
          onPress={() => {
            setActiveFollowRouteId(route.id);
            router.push('/(tabs)/record');
          }}
        />
      </ScrollView>
    </View>
  );
}

function StatItem({ label, value }: { label: string; value: string }) {
  const { colors } = useTheme();
  return (
    <View style={{ alignItems: 'center', gap: 2 }}>
      <Text style={{ color: colors.textMuted, fontSize: 10, fontWeight: '700', textTransform: 'uppercase' }}>
        {label}
      </Text>
      <Text style={{ color: colors.text, fontSize: 15, fontWeight: '800' }}>{value}</Text>
    </View>
  );
}
