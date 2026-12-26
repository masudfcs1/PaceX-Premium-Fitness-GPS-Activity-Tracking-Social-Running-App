import React, { useState } from 'react';
import { Image, Pressable, ScrollView, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { useTheme } from '@/theme/ThemeContext';
import { useAppStore } from '@/store/useAppStore';
import {
  Button,
  Card,
  Chip,
  InputField,
  ScreenHeader,
} from '@/components/ui/Primitives';
import { InteractiveRouteMap } from '@/components/maps/InteractiveRouteMap';
import { ElevationChart, PaceSplitsList } from '@/components/charts/Charts';
import { ConfettiBurst } from '@/components/animations/Motion';
import { SPORT_MAP } from '@/constants/sports';
import { ActivityPhoto, Visibility } from '@/types/models';
import { computeSplits } from '@/utils/geo';
import {
  formatDistance,
  formatDuration,
  formatElevation,
  formatPace,
  formatSpeed,
  paceUnitLabel,
} from '@/utils/format';

export default function CreateSummaryScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const draft = useAppStore((s) => s.recordingDraft);
  const user = useAppStore((s) => s.user);
  const athletes = useAppStore((s) => s.athletes);
  const units = useAppStore((s) => s.settings.units);
  const defaultVis = useAppStore((s) => s.settings.defaultVisibility);
  const addActivity = useAppStore((s) => s.addActivity);
  const setDraft = useAppStore((s) => s.setRecordingDraft);
  const showToast = useAppStore((s) => s.showToast);

  const sport = draft?.sport ?? 'run';
  const sportMeta = SPORT_MAP[sport];
  const [title, setTitle] = useState(`${sportMeta.label} Session`);
  const [description, setDescription] = useState('');
  const [visibility, setVisibility] = useState<Visibility>(defaultVis);
  const [photos, setPhotos] = useState<ActivityPhoto[]>([]);
  const [taggedIds, setTaggedIds] = useState<string[]>([]);

  if (!draft) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top }}>
        <ScreenHeader title="Activity Summary" />
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 12 }}>
          <Text style={{ color: colors.text, fontSize: 18, fontWeight: '700' }}>
            No completed session draft found
          </Text>
          <Button title="Go to Record" onPress={() => router.replace('/(tabs)/record')} />
        </View>
      </View>
    );
  }

  const splits = draft.track.length > 1 ? computeSplits(draft.track, 1000) : [];
  const avgPace =
    draft.distanceMeters > 20 ? (draft.movingTimeSec / draft.distanceMeters) * 1000 : 0;
  const bestPace = splits.length
    ? Math.min(...splits.filter((s) => s.paceSecPerKm > 0).map((s) => s.paceSecPerKm))
    : avgPace;
  const avgSpeed = draft.movingTimeSec > 0 ? draft.distanceMeters / draft.movingTimeSec : 0;

  const pickPhoto = async () => {
    try {
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.75,
      });
      if (!res.canceled && res.assets[0]) {
        setPhotos((p) => [...p, { id: `ph_${Date.now()}`, uri: res.assets[0].uri }]);
      }
    } catch {
      showToast('Photo library unavailable on this device', 'warning');
    }
  };

  const handleSave = () => {
    const saved = addActivity({
      id: `act_${Date.now()}`,
      userId: user.id,
      userName: user.name,
      userHandle: user.handle,
      userAvatarColor: user.avatarColor,
      userVerified: user.verified,
      sport: draft.sport,
      title: title.trim() || `${sportMeta.label} Session`,
      description: description.trim(),
      startedAt: draft.startedAt,
      endedAt: Date.now(),
      durationSec: Math.max(1, draft.elapsedSec),
      movingTimeSec: Math.max(1, draft.movingTimeSec),
      distanceMeters: draft.distanceMeters,
      elevationGainMeters: draft.elevationGainMeters,
      calories: draft.calories,
      avgPaceSecPerKm: avgPace,
      bestPaceSecPerKm: bestPace,
      avgSpeedMps: avgSpeed,
      maxSpeedMps: Math.max(draft.maxSpeedMps, avgSpeed),
      track: draft.track,
      splits,
      photos,
      taggedUserIds: taggedIds,
      likes: [],
      comments: [],
      visibility,
      locationLabel: user.location,
      gpsRecorded: draft.track.length > 1,
      sourceRouteId: draft.sourceRouteId,
    });
    router.replace(`/activity/${saved.id}`);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top }}>
      <ConfettiBurst active />
      <ScreenHeader title="Great Effort!" subtitle="Review & save your session" />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40, gap: 16 }}>
        <Card style={{ gap: 14 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
            <SummaryStat label="Distance" value={formatDistance(draft.distanceMeters, units)} />
            <SummaryStat label="Moving" value={formatDuration(draft.movingTimeSec, true)} />
            <SummaryStat label="Avg Pace" value={`${formatPace(avgPace, units)}${paceUnitLabel(units)}`} />
            <SummaryStat label="Avg Speed" value={formatSpeed(avgSpeed, units)} />
            <SummaryStat label="Elevation" value={formatElevation(draft.elevationGainMeters, units)} />
            <SummaryStat label="Calories" value={`${draft.calories} kcal`} />
          </View>
        </Card>

        {draft.track.length > 1 ? (
          <InteractiveRouteMap track={draft.track} height={200} routeColor={sportMeta.color} />
        ) : null}

        {draft.track.length > 2 ? (
          <Card style={{ gap: 8 }}>
            <Text style={{ color: colors.text, fontSize: 15, fontWeight: '700' }}>Elevation Profile</Text>
            <ElevationChart track={draft.track} units={units} />
          </Card>
        ) : null}

        {splits.length > 0 ? (
          <Card style={{ gap: 10 }}>
            <Text style={{ color: colors.text, fontSize: 15, fontWeight: '700' }}>Splits</Text>
            <PaceSplitsList splits={splits} units={units} />
          </Card>
        ) : null}

        <Card style={{ gap: 14 }}>
          <InputField label="Activity Title" value={title} onChangeText={setTitle} />
          <InputField
            label="Notes & How It Felt"
            value={description}
            onChangeText={setDescription}
            placeholder="Weather, effort, trail conditions..."
            multiline
          />
          <View style={{ gap: 8 }}>
            <Text style={{ color: colors.textSecondary, fontSize: 12, fontWeight: '600' }}>
              Visibility
            </Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {(['public', 'followers', 'private'] as Visibility[]).map((v) => (
                <Chip
                  key={v}
                  label={v[0].toUpperCase() + v.slice(1)}
                  selected={visibility === v}
                  onPress={() => setVisibility(v)}
                />
              ))}
            </View>
          </View>

          <View style={{ gap: 8 }}>
            <Text style={{ color: colors.textSecondary, fontSize: 12, fontWeight: '600' }}>
              Tag Athletes
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
              {athletes.slice(0, 4).map((ath) => {
                const selected = taggedIds.includes(ath.id);
                return (
                  <Chip
                    key={ath.id}
                    label={ath.name.split(' ')[0]}
                    selected={selected}
                    onPress={() =>
                      setTaggedIds((prev) =>
                        prev.includes(ath.id) ? prev.filter((x) => x !== ath.id) : [...prev, ath.id]
                      )
                    }
                  />
                );
              })}
            </ScrollView>
          </View>

          <Button
            title="Add Activity Photo"
            variant="secondary"
            icon="image-outline"
            onPress={pickPhoto}
          />
          {photos.length > 0 ? (
            <ScrollView horizontal contentContainerStyle={{ gap: 8 }}>
              {photos.map((p) => (
                <Image
                  key={p.id}
                  source={{ uri: p.uri }}
                  style={{ width: 88, height: 88, borderRadius: 12 }}
                />
              ))}
            </ScrollView>
          ) : null}
        </Card>

        <View style={{ flexDirection: 'row', gap: 12 }}>
          <Pressable
            onPress={() => {
              setDraft(null);
              router.replace('/(tabs)');
            }}
            style={{
              paddingVertical: 14,
              paddingHorizontal: 18,
              borderRadius: 999,
              backgroundColor: colors.dangerSoft,
              justifyContent: 'center',
            }}
          >
            <Text style={{ color: colors.danger, fontWeight: '700' }}>Discard</Text>
          </Pressable>
          <Button
            title="Save Activity"
            size="lg"
            icon="checkmark-circle"
            style={{ flex: 1 }}
            onPress={handleSave}
          />
        </View>
      </ScrollView>
    </View>
  );
}

function SummaryStat({ label, value }: { label: string; value: string }) {
  const { colors } = useTheme();
  return (
    <View style={{ width: '30%', gap: 2 }}>
      <Text style={{ color: colors.textMuted, fontSize: 10, fontWeight: '700', textTransform: 'uppercase' }}>
        {label}
      </Text>
      <Text style={{ color: colors.text, fontSize: 16, fontWeight: '800' }}>{value}</Text>
    </View>
  );
}
