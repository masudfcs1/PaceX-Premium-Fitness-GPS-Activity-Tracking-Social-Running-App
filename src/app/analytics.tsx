import React, { useMemo, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useTheme } from '@/theme/ThemeContext';
import { useAppStore } from '@/store/useAppStore';
import { Badge, Button, Card, Chip, ScreenHeader } from '@/components/ui/Primitives';
import {
  BarChart,
  ConsistencyHeatmap,
  DonutChart,
  LineAreaChart,
} from '@/components/charts/Charts';
import { computePersonalRecords } from '@/constants/achievements';
import { SPORT_MAP } from '@/constants/sports';
import {
  formatDistance,
  formatDuration,
  formatElevation,
  formatPace,
  formatSpeed,
  paceUnitLabel,
} from '@/utils/format';

type RangeKey = '7d' | '30d' | '90d' | 'all';

export default function AnalyticsScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const user = useAppStore((s) => s.user);
  const activities = useAppStore((s) => s.activities);
  const units = useAppStore((s) => s.settings.units);
  const isPro = useAppStore((s) => s.subscription.tier === 'pro');
  const [range, setRange] = useState<RangeKey>('30d');

  const mine = useMemo(() => {
    const now = Date.now();
    const cutoff =
      range === '7d'
        ? now - 7 * 86400_000
        : range === '30d'
          ? now - 30 * 86400_000
          : range === '90d'
            ? now - 90 * 86400_000
            : 0;
    return activities.filter((a) => a.userId === user.id && a.startedAt >= cutoff);
  }, [activities, range, user.id]);

  const totals = useMemo(() => {
    const dist = mine.reduce((s, a) => s + a.distanceMeters, 0);
    const time = mine.reduce((s, a) => s + a.movingTimeSec, 0);
    const elev = mine.reduce((s, a) => s + a.elevationGainMeters, 0);
    const runActs = mine.filter((a) => a.distanceMeters > 500 && ['run', 'trail_run', 'indoor_run'].includes(a.sport));
    const avgPace = runActs.length
      ? runActs.reduce((s, a) => s + a.avgPaceSecPerKm, 0) / runActs.length
      : 0;
    return {
      distanceMeters: dist,
      timeSec: time,
      elevMeters: elev,
      count: mine.length,
      avgPace,
      avgSpeed: time > 0 ? dist / time : 0,
    };
  }, [mine]);

  const prs = useMemo(() => computePersonalRecords(activities, user.id), [activities, user.id]);

  // Weekly volume bars across last 7 days
  const dailyBars = useMemo(() => {
    const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const buckets = [0, 0, 0, 0, 0, 0, 0];
    mine.forEach((a) => {
      const jsDay = new Date(a.startedAt).getDay();
      const idx = (jsDay + 6) % 7;
      buckets[idx] += a.distanceMeters / 1000;
    });
    const todayIdx = (new Date().getDay() + 6) % 7;
    return labels.map((l, i) => ({
      label: l,
      value: Number(buckets[i].toFixed(1)),
      highlight: i === todayIdx,
    }));
  }, [mine]);

  // Sport distribution donut slices
  const sportSlices = useMemo(() => {
    const map = new Map<string, number>();
    mine.forEach((a) => {
      const key = SPORT_MAP[a.sport].shortLabel;
      map.set(key, (map.get(key) ?? 0) + Math.max(1, a.movingTimeSec / 60));
    });
    const palette = ['#FF5A1F', '#38BDF8', '#B6F500', '#A855F7', '#22C55E', '#F59E0B'];
    return Array.from(map.entries()).map(([label, value], i) => ({
      label,
      value: Math.round(value),
      color: palette[i % palette.length],
    }));
  }, [mine]);

  // 28-day heatmap intensity
  const heatmapDays = useMemo(() => {
    const now = new Date();
    const out: number[] = [];
    for (let i = 27; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const count = activities.filter((a) => {
        if (a.userId !== user.id) return false;
        const ad = new Date(a.startedAt);
        return (
          ad.getFullYear() === d.getFullYear() &&
          ad.getMonth() === d.getMonth() &&
          ad.getDate() === d.getDate()
        );
      }).length;
      out.push(Math.min(3, count));
    }
    return out;
  }, [activities, user.id]);

  // Pace trend from chronological runs
  const paceTrend = useMemo(() => {
    const runs = mine
      .filter((a) => ['run', 'trail_run', 'indoor_run'].includes(a.sport) && a.avgPaceSecPerKm > 0)
      .slice()
      .reverse();
    if (runs.length < 2) return [320, 308, 298, 286, 278];
    return runs.map((r) => Math.round(r.avgPaceSecPerKm));
  }, [mine]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top }}>
      <ScreenHeader title="Analytics" subtitle="Performance & training trends" />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 48, gap: 16 }}>
        {/* Timeframe filter */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          {(
            [
              ['7d', '7 Days'],
              ['30d', '30 Days'],
              ['90d', '3 Months'],
              ['all', 'All Time'],
            ] as Array<[RangeKey, string]>
          ).map(([k, lbl]) => (
            <Chip key={k} label={lbl} selected={range === k} onPress={() => setRange(k)} />
          ))}
        </ScrollView>

        {/* Summary KPIs */}
        <Card style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 16 }}>
          <KpiCell label="Total Distance" value={formatDistance(totals.distanceMeters, units, 1)} />
          <KpiCell label="Activities" value={String(totals.count)} />
          <KpiCell label="Active Time" value={formatDuration(totals.timeSec, true)} />
          <KpiCell label="Elevation Gain" value={formatElevation(totals.elevMeters, units)} />
          <KpiCell
            label="Avg Run Pace"
            value={totals.avgPace > 0 ? `${formatPace(totals.avgPace, units)}${paceUnitLabel(units)}` : '—'}
          />
          <KpiCell label="Avg Speed" value={formatSpeed(totals.avgSpeed, units)} />
        </Card>

        {/* Weekly Volume Bar Chart */}
        <Card style={{ gap: 12 }}>
          <Text style={{ color: colors.text, fontSize: 16, fontWeight: '700' }}>
            Distance by Weekday (km)
          </Text>
          <BarChart data={dailyBars} color={colors.primary} />
        </Card>

        {/* Pace Progression */}
        <Card style={{ gap: 12 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={{ color: colors.text, fontSize: 16, fontWeight: '700' }}>
              Pace Progression
            </Text>
            <Badge label="sec / km" color={colors.info} />
          </View>
          <LineAreaChart
            values={paceTrend}
            labels={['Start', 'Mid', 'Recent']}
            color={colors.info}
            gradientId="paceGrad"
          />
          <Text style={{ color: colors.textMuted, fontSize: 12 }}>
            Lower line indicates faster average kilometer pace across recent running efforts.
          </Text>
        </Card>

        {/* Sport Mix Donut */}
        {sportSlices.length > 0 ? (
          <Card style={{ gap: 12 }}>
            <Text style={{ color: colors.text, fontSize: 16, fontWeight: '700' }}>
              Sport Distribution
            </Text>
            <DonutChart
              slices={sportSlices}
              centerTitle={String(totals.count)}
              centerSubtitle="SESSIONS"
            />
          </Card>
        ) : null}

        {/* Training Consistency Heatmap */}
        <Card style={{ gap: 12 }}>
          <Text style={{ color: colors.text, fontSize: 16, fontWeight: '700' }}>
            28-Day Training Consistency
          </Text>
          <ConsistencyHeatmap activeDays={heatmapDays} />
        </Card>

        {/* Personal Records */}
        <Card style={{ gap: 12 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={{ color: colors.text, fontSize: 16, fontWeight: '700' }}>
              Personal Records
            </Text>
            <Badge label="AUTO-DETECTED" color={colors.accent} />
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 14 }}>
            <KpiCell label="Longest Effort" value={formatDistance(prs.longestDistanceMeters, units, 1)} />
            <KpiCell label="Biggest Climb" value={formatElevation(prs.highestElevationMeters, units)} />
            <KpiCell label="Fastest 1K" value={prs.fastest1kSec > 0 ? `${formatPace(prs.fastest1kSec, units)}/km` : '—'} />
            <KpiCell label="Best 5K" value={prs.best5kSec > 0 ? formatDuration(prs.best5kSec) : '—'} />
            <KpiCell label="Best 10K" value={prs.best10kSec > 0 ? formatDuration(prs.best10kSec) : '—'} />
            <KpiCell label="Max Speed" value={formatSpeed(prs.maxSpeedMps, units)} />
          </View>
        </Card>

        {/* Pro Insights Teaser */}
        {!isPro ? (
          <Card style={{ gap: 10, borderColor: `${colors.primary}55` }}>
            <Badge label="PACEX PRO" color={colors.primary} icon="sparkles" />
            <Text style={{ color: colors.text, fontSize: 17, fontWeight: '800' }}>
              Unlock Deep Performance Insights
            </Text>
            <Text style={{ color: colors.textSecondary, fontSize: 13 }}>
              VO₂ load modeling, race predictor curves, and year-over-year training comparisons.
            </Text>
            <Button title="Explore PaceX Pro" onPress={() => router.push('/subscription')} />
          </Card>
        ) : null}
      </ScrollView>
    </View>
  );
}

function KpiCell({ label, value }: { label: string; value: string }) {
  const { colors } = useTheme();
  return (
    <View style={{ width: '33.3%', gap: 2 }}>
      <Text style={{ color: colors.textMuted, fontSize: 10, fontWeight: '700', textTransform: 'uppercase' }}>
        {label}
      </Text>
      <Text style={{ color: colors.text, fontSize: 17, fontWeight: '800', fontVariant: ['tabular-nums'] }}>
        {value}
      </Text>
    </View>
  );
}
