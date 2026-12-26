import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Location from 'expo-location';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useTheme } from '@/theme/ThemeContext';
import { useAppStore } from '@/store/useAppStore';
import { SPORTS, SPORT_MAP, isSpeedSport } from '@/constants/sports';
import { MapStyleType, SportType, TrackPoint } from '@/types/models';
import { InteractiveRouteMap } from '@/components/maps/InteractiveRouteMap';
import { Badge, Button, Card } from '@/components/ui/Primitives';
import { RecordingPulse } from '@/components/animations/Motion';
import {
  checkLocationPermissions,
  classifyGpsAccuracy,
  requestLocationPermissions,
  startGpsWatcher,
} from '@/services/gps';
import { announceVoice, triggerHaptic } from '@/services/audio';
import { estimateCalories, haversineMeters } from '@/utils/geo';
import {
  distanceUnitLabel,
  formatDistanceValue,
  formatDuration,
  formatElevation,
  formatPace,
  formatSpeed,
  paceUnitLabel,
} from '@/utils/format';
import { radius, spacing, typography } from '@/theme/tokens';

export default function RecordScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const settings = useAppStore((s) => s.settings);
  const user = useAppStore((s) => s.user);
  const routes = useAppStore((s) => s.routes);
  const draft = useAppStore((s) => s.recordingDraft);
  const activeFollowRouteId = useAppStore((s) => s.activeFollowRouteId);
  const setDraft = useAppStore((s) => s.setRecordingDraft);
  const setActiveFollowRouteId = useAppStore((s) => s.setActiveFollowRouteId);
  const updateSettings = useAppStore((s) => s.updateSettings);
  const updatePermissions = useAppStore((s) => s.updatePermissions);
  const showToast = useAppStore((s) => s.showToast);

  const [selectedSport, setSelectedSport] = useState<SportType>(draft?.sport ?? 'run');
  const [status, setStatus] = useState<'idle' | 'recording' | 'paused'>(
    draft ? (draft.paused ? 'paused' : 'recording') : 'idle'
  );
  const [elapsedSec, setElapsedSec] = useState(draft?.elapsedSec ?? 0);
  const [movingSec, setMovingSec] = useState(draft?.movingTimeSec ?? 0);
  const [distanceMeters, setDistanceMeters] = useState(draft?.distanceMeters ?? 0);
  const [elevGain, setElevGain] = useState(draft?.elevationGainMeters ?? 0);
  const [maxSpeedMps, setMaxSpeedMps] = useState(draft?.maxSpeedMps ?? 0);
  const [currentSpeedMps, setCurrentSpeedMps] = useState(0);
  const [track, setTrack] = useState<TrackPoint[]>(draft?.track ?? []);
  const [startedAt, setStartedAt] = useState<number>(draft?.startedAt ?? Date.now());
  const [gpsGranted, setGpsGranted] = useState(settings.permissions.locationGranted);
  const [gpsAccuracy, setGpsAccuracy] = useState<number | undefined>(undefined);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [manualDistanceKm, setManualDistanceKm] = useState(0);
  const [autoPaused, setAutoPaused] = useState(false);

  const watchRef = useRef<Location.LocationSubscription | null>(null);
  const lastAnnouncedKm = useRef(0);
  const sportMeta = SPORT_MAP[selectedSport];
  const followRoute = useMemo(
    () => routes.find((r) => r.id === activeFollowRouteId) ?? null,
    [activeFollowRouteId, routes]
  );

  // Check real permission status on mount
  useEffect(() => {
    let alive = true;
    checkLocationPermissions().then((res) => {
      if (!alive) return;
      setGpsGranted(res.foreground);
      updatePermissions({
        locationGranted: res.foreground,
        backgroundLocationGranted: res.background,
      });
    });
    return () => {
      alive = false;
    };
  }, [updatePermissions]);

  // Keep screen awake during active recording
  useEffect(() => {
    if (Platform.OS === 'web') return;
    if (status === 'recording' && settings.keepScreenAwake) {
      void activateKeepAwakeAsync('pacex-recording');
    } else {
      void deactivateKeepAwake('pacex-recording');
    }
    return () => {
      void deactivateKeepAwake('pacex-recording');
    };
  }, [settings.keepScreenAwake, status]);

  // Live timer & draft persistence
  useEffect(() => {
    if (status !== 'recording') return;
    const interval = setInterval(() => {
      setElapsedSec((prev) => prev + 1);
      if (!autoPaused) {
        setMovingSec((prev) => prev + 1);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [autoPaused, status]);

  // Sync draft so activity is never lost on app interruption
  useEffect(() => {
    if (status === 'idle') return;
    const effectiveDist = sportMeta.usesGps ? distanceMeters : manualDistanceKm * 1000;
    const cal = estimateCalories(selectedSport, effectiveDist, movingSec, user.weightKg);
    setDraft({
      sport: selectedSport,
      startedAt,
      elapsedSec,
      movingTimeSec: movingSec,
      distanceMeters: effectiveDist,
      elevationGainMeters: elevGain,
      calories: cal,
      maxSpeedMps,
      track,
      paused: status === 'paused',
      sourceRouteId: activeFollowRouteId ?? undefined,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [elapsedSec, movingSec, distanceMeters, manualDistanceKm, status, elevGain, track.length]);

  // Cleanup GPS watcher on unmount
  useEffect(() => {
    return () => {
      watchRef.current?.remove();
      watchRef.current = null;
    };
  }, []);

  const stopWatcher = () => {
    watchRef.current?.remove();
    watchRef.current = null;
  };

  const attachRealGps = async () => {
    setGpsError(null);
    const sub = await startGpsWatcher(
      (pt, acc) => {
        setGpsAccuracy(acc);
        const speed = pt.speed ?? 0;
        setCurrentSpeedMps(speed);
        if (speed > maxSpeedMps) setMaxSpeedMps(speed);

        if (settings.autoPause && sportMeta.usesGps && speed < 0.35 && track.length > 3) {
          setAutoPaused(true);
        } else {
          setAutoPaused(false);
        }

        setTrack((prev) => {
          if (prev.length === 0) return [pt];
          const last = prev[prev.length - 1];
          const seg = haversineMeters(last.lat, last.lng, pt.lat, pt.lng);
          if (seg < 2.5 || acc > 65) return prev;
          setDistanceMeters((d) => {
            const nextD = d + seg;
            const kmMark = Math.floor(nextD / 1000);
            if (settings.voiceAnnouncements && kmMark > lastAnnouncedKm.current) {
              lastAnnouncedKm.current = kmMark;
              announceVoice(`Kilometer ${kmMark} completed`, true);
            }
            return nextD;
          });
          const elevDelta = pt.elevation - last.elevation;
          if (elevDelta > 0.8) {
            setElevGain((g) => g + elevDelta);
          }
          return [...prev, pt];
        });
      },
      (msg) => setGpsError(msg)
    );
    watchRef.current = sub;
  };

  const handleRequestGps = async () => {
    const res = await requestLocationPermissions();
    setGpsGranted(res.foreground);
    updatePermissions({
      locationGranted: res.foreground,
      backgroundLocationGranted: res.background,
    });
    if (res.foreground) {
      showToast('GPS permission granted', 'success');
      setGpsError(null);
    } else {
      setGpsError(res.message ?? 'Location permission unavailable.');
      showToast('GPS unavailable — indoor timer remains active', 'warning');
    }
  };

  const handleStart = async () => {
    triggerHaptic('heavy');
    const now = Date.now();
    setStartedAt(now);
    setElapsedSec(0);
    setMovingSec(0);
    setDistanceMeters(0);
    setElevGain(0);
    setMaxSpeedMps(0);
    setTrack([]);
    setManualDistanceKm(0);
    lastAnnouncedKm.current = 0;

    if (sportMeta.usesGps && gpsGranted) {
      await attachRealGps();
    } else if (sportMeta.usesGps && !gpsGranted) {
      showToast('Starting timer without GPS (enable Location for live map tracking)', 'warning');
    }
    setStatus('recording');
    announceVoice(`Started ${sportMeta.label}`, settings.voiceAnnouncements);
  };

  const handlePause = () => {
    triggerHaptic('medium');
    stopWatcher();
    setStatus('paused');
    announceVoice('Workout paused', settings.voiceAnnouncements);
  };

  const handleResume = async () => {
    triggerHaptic('medium');
    setStatus('recording');
    if (sportMeta.usesGps && gpsGranted) {
      await attachRealGps();
    }
    announceVoice('Workout resumed', settings.voiceAnnouncements);
  };

  const handleFinish = () => {
    triggerHaptic('success');
    stopWatcher();
    const effectiveDist = sportMeta.usesGps ? distanceMeters : manualDistanceKm * 1000;
    const cal = estimateCalories(selectedSport, effectiveDist, movingSec, user.weightKg);
    setDraft({
      sport: selectedSport,
      startedAt,
      elapsedSec,
      movingTimeSec: Math.max(1, movingSec),
      distanceMeters: effectiveDist,
      elevationGainMeters: Math.round(elevGain),
      calories: cal,
      maxSpeedMps,
      track,
      paused: true,
      sourceRouteId: activeFollowRouteId ?? undefined,
    });
    setStatus('idle');
    router.push('/activity/create-summary');
  };

  const handleDiscard = () => {
    stopWatcher();
    setDraft(null);
    setStatus('idle');
    setElapsedSec(0);
    setMovingSec(0);
    setDistanceMeters(0);
    setTrack([]);
    setElevGain(0);
    setActiveFollowRouteId(null);
    showToast('Recording discarded', 'info');
  };

  const effectiveDistance = sportMeta.usesGps ? distanceMeters : manualDistanceKm * 1000;
  const avgPace = effectiveDistance > 30 ? (movingSec / effectiveDistance) * 1000 : 0;
  const avgSpeed = movingSec > 0 ? effectiveDistance / movingSec : 0;
  const gpsStatus = classifyGpsAccuracy(gpsAccuracy);
  const calories = estimateCalories(selectedSport, effectiveDistance, movingSec, user.weightKg);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      {/* Top Map Section */}
      <View style={{ flex: 1, position: 'relative' }}>
        <InteractiveRouteMap
          track={track}
          secondaryTrack={followRoute?.track}
          height={Platform.OS === 'web' ? 340 : 420}
          borderRadius={0}
          routeColor={sportMeta.color}
          mapStyle={settings.mapStyle}
          showControls
          showLiveDot={status === 'recording' && track.length > 0}
          onChangeMapStyle={(st: MapStyleType) => updateSettings({ mapStyle: st })}
        />

        {/* Floating Top Status Bar */}
        <View
          style={{
            position: 'absolute',
            top: Math.max(insets.top + 8, 16),
            left: 14,
            right: 60,
            flexDirection: 'row',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 8,
          }}
        >
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
              backgroundColor: 'rgba(9,10,13,0.82)',
              paddingHorizontal: 12,
              paddingVertical: 7,
              borderRadius: radius.pill,
              borderWidth: 1,
              borderColor: 'rgba(255,255,255,0.14)',
            }}
          >
            <RecordingPulse
              active={status === 'recording'}
              size={8}
              color={
                !sportMeta.usesGps
                  ? colors.info
                  : gpsGranted
                    ? gpsStatus.level === 'strong'
                      ? '#B6F500'
                      : '#F59E0B'
                    : '#EF4444'
              }
            />
            <Text style={{ color: '#F5F7FA', fontSize: 12, fontWeight: '700' }}>
              {!sportMeta.usesGps
                ? 'Indoor Mode'
                : gpsGranted
                  ? `${gpsStatus.label}${gpsAccuracy ? ` (±${Math.round(gpsAccuracy)}m)` : ''}`
                  : 'GPS Permission Off'}
            </Text>
          </View>
          {followRoute ? (
            <Pressable
              onPress={() => setActiveFollowRouteId(null)}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 5,
                backgroundColor: 'rgba(56,189,248,0.22)',
                paddingHorizontal: 10,
                paddingVertical: 6,
                borderRadius: radius.pill,
                borderWidth: 1,
                borderColor: '#38BDF8',
              }}
            >
              <Ionicons name="navigate" size={12} color="#38BDF8" />
              <Text style={{ color: '#F5F7FA', fontSize: 11, fontWeight: '700' }} numberOfLines={1}>
                {followRoute.name.slice(0, 18)} ×
              </Text>
            </Pressable>
          ) : null}
        </View>
      </View>

      {/* Bottom Live Telemetry Drawer */}
      <View
        style={{
          backgroundColor: colors.bgElevated,
          borderTopLeftRadius: 28,
          borderTopRightRadius: 28,
          borderTopWidth: 1,
          borderColor: colors.border,
          paddingHorizontal: spacing.lg,
          paddingTop: spacing.lg,
          paddingBottom: Math.max(insets.bottom + 88, 104),
          gap: 14,
        }}
      >
        {/* Honest GPS warning when outdoor sport lacks permission */}
        {sportMeta.usesGps && !gpsGranted ? (
          <Card
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: 12,
              backgroundColor: colors.warningSoft,
              borderColor: `${colors.warning}44`,
              gap: 10,
            }}
          >
            <View style={{ flex: 1 }}>
              <Text style={{ color: colors.text, fontSize: 12, fontWeight: '700' }}>
                Live GPS tracking unavailable
              </Text>
              <Text style={{ color: colors.textSecondary, fontSize: 11 }}>
                {gpsError ?? 'Enable location permission to record real GPS points. Timer works independently.'}
              </Text>
            </View>
            <Button title="Allow" size="sm" onPress={handleRequestGps} />
          </Card>
        ) : null}

        {/* Sport Selector (idle only) */}
        {status === 'idle' ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
            {SPORTS.map((sp) => {
              const selected = sp.id === selectedSport;
              return (
                <Pressable
                  key={sp.id}
                  onPress={() => {
                    triggerHaptic('light');
                    setSelectedSport(sp.id);
                  }}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 6,
                    paddingHorizontal: 14,
                    paddingVertical: 8,
                    borderRadius: radius.pill,
                    backgroundColor: selected ? sp.color : colors.surfaceMuted,
                    borderWidth: 1,
                    borderColor: selected ? sp.color : colors.border,
                  }}
                >
                  <Ionicons name={sp.icon} size={16} color={selected ? '#FFFFFF' : colors.textSecondary} />
                  <Text style={{ color: selected ? '#FFFFFF' : colors.text, fontSize: 13, fontWeight: '700' }}>
                    {sp.shortLabel}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        ) : null}

        {/* Primary Live Telemetry */}
        <View style={{ alignItems: 'center', gap: 2 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Text style={[typography.label, { color: colors.textMuted }]}>
              {autoPaused ? 'AUTO-PAUSED' : status === 'paused' ? 'PAUSED' : 'ELAPSED TIME'}
            </Text>
            {settings.autoPause && sportMeta.usesGps ? (
              <Badge label="Auto-Pause" color={colors.accent} />
            ) : null}
          </View>
          <Text style={[typography.heroMetric, { color: colors.text }]}>
            {formatDuration(elapsedSec)}
          </Text>
        </View>

        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            backgroundColor: colors.surface,
            borderRadius: radius.lg,
            borderWidth: 1,
            borderColor: colors.border,
            paddingVertical: 14,
            paddingHorizontal: 16,
          }}
        >
          <MetricBox
            label={`DISTANCE (${distanceUnitLabel(settings.units).toUpperCase()})`}
            value={formatDistanceValue(effectiveDistance, settings.units, 2)}
            accent={colors.primary}
          />
          <MetricBox
            label={isSpeedSport(selectedSport) ? 'AVG SPEED' : `AVG PACE (${paceUnitLabel(settings.units)})`}
            value={
              isSpeedSport(selectedSport)
                ? formatSpeed(status === 'recording' && currentSpeedMps > 0 ? currentSpeedMps : avgSpeed, settings.units).replace(/ .*/, '')
                : formatPace(avgPace, settings.units)
            }
          />
          <MetricBox
            label={sportMeta.usesGps ? 'ELEV GAIN' : 'CALORIES'}
            value={
              sportMeta.usesGps
                ? formatElevation(elevGain, settings.units)
                : `${calories}`
            }
          />
        </View>

        {/* Indoor distance stepper */}
        {!sportMeta.usesGps && status !== 'idle' ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
            <Button
              title="-0.5 km"
              size="sm"
              variant="secondary"
              onPress={() => setManualDistanceKm((d) => Math.max(0, Number((d - 0.5).toFixed(1))))}
            />
            <Text style={{ color: colors.textSecondary, fontSize: 12, fontWeight: '700' }}>
              Log Distance
            </Text>
            <Button
              title="+0.5 km"
              size="sm"
              variant="secondary"
              onPress={() => setManualDistanceKm((d) => Number((d + 0.5).toFixed(1)))}
            />
          </View>
        ) : null}

        {/* Settings Strip */}
        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 18 }}>
          <Pressable
            onPress={() => updateSettings({ voiceAnnouncements: !settings.voiceAnnouncements })}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}
          >
            <Ionicons
              name={settings.voiceAnnouncements ? 'volume-high' : 'volume-mute-outline'}
              size={16}
              color={settings.voiceAnnouncements ? colors.accent : colors.textMuted}
            />
            <Text style={{ color: colors.textSecondary, fontSize: 12, fontWeight: '600' }}>
              Audio Cues
            </Text>
          </Pressable>
          <Pressable
            onPress={() =>
              updateSettings({ units: settings.units === 'metric' ? 'imperial' : 'metric' })
            }
            style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}
          >
            <Ionicons name="swap-horizontal" size={16} color={colors.textMuted} />
            <Text style={{ color: colors.textSecondary, fontSize: 12, fontWeight: '600' }}>
              {settings.units === 'metric' ? 'Metric (km)' : 'Imperial (mi)'}
            </Text>
          </Pressable>
          <Pressable
            onPress={() => updateSettings({ autoPause: !settings.autoPause })}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}
          >
            <Ionicons
              name="pause-circle-outline"
              size={16}
              color={settings.autoPause ? colors.accent : colors.textMuted}
            />
            <Text style={{ color: colors.textSecondary, fontSize: 12, fontWeight: '600' }}>
              Auto-Pause
            </Text>
          </Pressable>
        </View>

        {/* Action Controls */}
        {status === 'idle' ? (
          <Button
            title={`Start ${sportMeta.shortLabel}`}
            size="lg"
            fullWidth
            icon="play"
            onPress={handleStart}
          />
        ) : status === 'recording' ? (
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <Button
              title="Pause"
              size="lg"
              variant="secondary"
              icon="pause"
              style={{ flex: 1 }}
              onPress={handlePause}
            />
            <Button
              title="Finish"
              size="lg"
              variant="accent"
              icon="flag"
              style={{ flex: 1 }}
              onPress={handleFinish}
            />
          </View>
        ) : (
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Button
              title="Discard"
              size="md"
              variant="danger"
              icon="trash-outline"
              onPress={handleDiscard}
            />
            <Button
              title="Resume"
              size="md"
              style={{ flex: 1 }}
              icon="play"
              onPress={handleResume}
            />
            <Button
              title="Finish"
              size="md"
              variant="accent"
              style={{ flex: 1 }}
              icon="checkmark"
              onPress={handleFinish}
            />
          </View>
        )}
      </View>
    </View>
  );
}

function MetricBox({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent?: string;
}) {
  const { colors } = useTheme();
  return (
    <View style={{ alignItems: 'center', flex: 1, gap: 3 }}>
      <Text style={{ color: colors.textMuted, fontSize: 10, fontWeight: '700' }}>{label}</Text>
      <Text
        style={{
          color: accent ?? colors.text,
          fontSize: 22,
          fontWeight: '800',
          fontVariant: ['tabular-nums'],
        }}
      >
        {value}
      </Text>
    </View>
  );
}
