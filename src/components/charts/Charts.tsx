import React from 'react';
import { Text, View } from 'react-native';
import Svg, {
  Circle,
  Defs,
  Line,
  LinearGradient,
  Path,
  Rect,
  Stop,
} from 'react-native-svg';
import { useTheme } from '@/theme/ThemeContext';
import { ActivitySplit, TrackPoint, UnitSystem } from '@/types/models';
import { distanceUnitLabel, formatElevation, formatPace } from '@/utils/format';

export interface BarDatum {
  label: string;
  value: number;
  highlight?: boolean;
}

export function BarChart({
  data,
  height = 148,
  color,
  unitSuffix = '',
}: {
  data: BarDatum[];
  height?: number;
  color?: string;
  unitSuffix?: string;
}) {
  const { colors } = useTheme();
  const barColor = color ?? colors.primary;
  const maxVal = Math.max(1, ...data.map((d) => d.value));

  return (
    <View style={{ width: '100%' }}>
      <View
        style={{
          height,
          flexDirection: 'row',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          gap: 8,
          paddingTop: 18,
          borderBottomWidth: 1,
          borderBottomColor: colors.chartGrid,
          paddingBottom: 6,
        }}
      >
        {data.map((item, idx) => {
          const pct = Math.max(4, Math.round((item.value / maxVal) * 100));
          return (
            <View
              key={`${item.label}-${idx}`}
              style={{ flex: 1, alignItems: 'center', height: '100%', justifyContent: 'flex-end' }}
            >
              {item.value > 0 ? (
                <Text
                  style={{
                    color: item.highlight ? barColor : colors.textMuted,
                    fontSize: 10,
                    fontWeight: '700',
                    marginBottom: 4,
                  }}
                >
                  {item.value % 1 === 0 ? item.value : item.value.toFixed(1)}
                  {unitSuffix}
                </Text>
              ) : null}
              <View
                style={{
                  width: '68%',
                  maxWidth: 34,
                  height: `${Math.min(82, pct)}%`,
                  borderRadius: 6,
                  backgroundColor: item.highlight ? barColor : `${barColor}55`,
                }}
              />
            </View>
          );
        })}
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 }}>
        {data.map((item, idx) => (
          <Text
            key={`${item.label}-lbl-${idx}`}
            style={{
              flex: 1,
              textAlign: 'center',
              color: item.highlight ? colors.text : colors.textMuted,
              fontSize: 11,
              fontWeight: item.highlight ? '700' : '500',
            }}
          >
            {item.label}
          </Text>
        ))}
      </View>
    </View>
  );
}

export function LineAreaChart({
  values,
  labels,
  height = 150,
  color,
  gradientId = 'lineArea',
}: {
  values: number[];
  labels?: string[];
  height?: number;
  color?: string;
  gradientId?: string;
}) {
  const { colors } = useTheme();
  const strokeColor = color ?? colors.primary;
  const width = 320;
  const padX = 12;
  const padY = 14;

  const safeVals = values.length >= 2 ? values : [0, 0];
  const minVal = Math.min(...safeVals);
  const maxVal = Math.max(...safeVals);
  const range = Math.max(0.001, maxVal - minVal);

  const coords = safeVals.map((v, i) => ({
    x: padX + (i / Math.max(1, safeVals.length - 1)) * (width - padX * 2),
    y: height - padY - ((v - minVal) / range) * (height - padY * 2),
  }));

  // Smooth cubic Bezier path for premium editorial chart curves
  const linePath = coords.reduce((acc, pt, i) => {
    if (i === 0) return `M ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
    const prev = coords[i - 1];
    const cpX = ((prev.x + pt.x) / 2).toFixed(1);
    return `${acc} C ${cpX} ${prev.y.toFixed(1)}, ${cpX} ${pt.y.toFixed(1)}, ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
  }, '');
  const areaPath = `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${height - padY} L ${coords[0].x.toFixed(1)} ${height - padY} Z`;

  return (
    <View style={{ width: '100%' }}>
      <Svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`}>
        <Defs>
          <LinearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={strokeColor} stopOpacity="0.34" />
            <Stop offset="1" stopColor={strokeColor} stopOpacity="0.01" />
          </LinearGradient>
        </Defs>
        {[0.25, 0.5, 0.75].map((ratio) => {
          const y = padY + (height - padY * 2) * ratio;
          return (
            <Line
              key={ratio}
              x1={padX}
              x2={width - padX}
              y1={y}
              y2={y}
              stroke={colors.chartGrid}
              strokeWidth={1}
              strokeDasharray="4 4"
            />
          );
        })}
        <Path d={areaPath} fill={`url(#${gradientId})`} />
        <Path
          d={linePath}
          stroke={strokeColor}
          strokeWidth={2.8}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {coords.length <= 14
          ? coords.map((pt, i) => (
              <Circle
                key={i}
                cx={pt.x}
                cy={pt.y}
                r={i === coords.length - 1 ? 4.5 : 3}
                fill={i === coords.length - 1 ? strokeColor : colors.surface}
                stroke={strokeColor}
                strokeWidth={2}
              />
            ))
          : null}
      </Svg>
      {labels && labels.length > 0 ? (
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 4 }}>
          {labels.map((l, idx) => (
            <Text key={`${l}-${idx}`} style={{ color: colors.textMuted, fontSize: 11, fontWeight: '500' }}>
              {l}
            </Text>
          ))}
        </View>
      ) : null}
    </View>
  );
}

export function ElevationChart({
  track,
  units = 'metric',
  height = 128,
}: {
  track: TrackPoint[];
  units?: UnitSystem;
  height?: number;
}) {
  const { colors } = useTheme();
  if (track.length < 2) return null;
  const elevations = track.map((t) => t.elevation);
  const minE = Math.min(...elevations);
  const maxE = Math.max(...elevations);

  return (
    <View>
      <LineAreaChart
        values={elevations}
        height={height}
        color="#B6F500"
        gradientId="elevChartGrad"
      />
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 }}>
        <Text style={{ color: colors.textMuted, fontSize: 11, fontWeight: '600' }}>
          Low: {formatElevation(minE, units)}
        </Text>
        <Text style={{ color: colors.textMuted, fontSize: 11, fontWeight: '600' }}>
          Peak: {formatElevation(maxE, units)}
        </Text>
      </View>
    </View>
  );
}

export interface DonutSlice {
  label: string;
  value: number;
  color: string;
}

export function DonutChart({
  slices,
  size = 132,
  centerTitle,
  centerSubtitle,
}: {
  slices: DonutSlice[];
  size?: number;
  centerTitle: string;
  centerSubtitle: string;
}) {
  const { colors } = useTheme();
  const total = Math.max(1, slices.reduce((sum, s) => sum + s.value, 0));
  const strokeW = 14;
  const r = (size - strokeW) / 2;
  const circ = 2 * Math.PI * r;
  let offsetAcc = 0;

  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 18 }}>
      <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
        <Svg width={size} height={size} style={{ transform: [{ rotate: '-90deg' }] }}>
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            stroke={colors.surfaceHighlight}
            strokeWidth={strokeW}
            fill="none"
          />
          {slices.map((sl, i) => {
            const frac = sl.value / total;
            const dashLen = frac * circ;
            const node = (
              <Circle
                key={`${sl.label}-${i}`}
                cx={size / 2}
                cy={size / 2}
                r={r}
                stroke={sl.color}
                strokeWidth={strokeW}
                strokeDasharray={`${dashLen} ${circ}`}
                strokeDashoffset={-offsetAcc}
                strokeLinecap="butt"
                fill="none"
              />
            );
            offsetAcc += dashLen;
            return node;
          })}
        </Svg>
        <View style={{ position: 'absolute', alignItems: 'center' }}>
          <Text style={{ color: colors.text, fontSize: 20, fontWeight: '800' }}>{centerTitle}</Text>
          <Text style={{ color: colors.textMuted, fontSize: 10, fontWeight: '600' }}>{centerSubtitle}</Text>
        </View>
      </View>
      <View style={{ flex: 1, gap: 9 }}>
        {slices.map((sl) => (
          <View
            key={sl.label}
            style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <View style={{ width: 9, height: 9, borderRadius: 4.5, backgroundColor: sl.color }} />
              <Text style={{ color: colors.textSecondary, fontSize: 13, fontWeight: '600' }}>
                {sl.label}
              </Text>
            </View>
            <Text style={{ color: colors.text, fontSize: 13, fontWeight: '700' }}>
              {Math.round((sl.value / total) * 100)}%
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

export function ConsistencyHeatmap({ activeDays }: { activeDays: number[] }) {
  const { colors } = useTheme();
  const cols = 7;
  const rows = 4;
  return (
    <View style={{ gap: 6 }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        {Array.from({ length: cols * rows }).map((_, i) => {
          const level = activeDays[i] ?? 0;
          const bg =
            level >= 3
              ? colors.primary
              : level === 2
                ? `${colors.primary}AA`
                : level === 1
                  ? `${colors.primary}4D`
                  : colors.surfaceHighlight;
          return (
            <View
              key={i}
              style={{
                width: '12.2%',
                aspectRatio: 1,
                borderRadius: 6,
                backgroundColor: bg,
              }}
            />
          );
        })}
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 2 }}>
        <Text style={{ color: colors.textMuted, fontSize: 11 }}>4 weeks ago</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          <Text style={{ color: colors.textMuted, fontSize: 10 }}>Less</Text>
          {[0.15, 0.4, 0.72, 1].map((o) => (
            <View
              key={o}
              style={{
                width: 9,
                height: 9,
                borderRadius: 2.5,
                backgroundColor: o === 0.15 ? colors.surfaceHighlight : colors.primary,
                opacity: o === 0.15 ? 1 : o,
              }}
            />
          ))}
          <Text style={{ color: colors.textMuted, fontSize: 10 }}>More</Text>
        </View>
      </View>
    </View>
  );
}

export function PaceSplitsList({
  splits,
  units = 'metric',
}: {
  splits: ActivitySplit[];
  units?: UnitSystem;
}) {
  const { colors } = useTheme();
  if (splits.length === 0) return null;
  const fastest = Math.min(...splits.filter((s) => s.paceSecPerKm > 0).map((s) => s.paceSecPerKm));
  const slowest = Math.max(...splits.map((s) => s.paceSecPerKm));
  const span = Math.max(1, slowest - fastest);

  return (
    <View style={{ gap: 10 }}>
      <View style={{ flexDirection: 'row', paddingHorizontal: 4 }}>
        <Text style={{ width: 42, color: colors.textMuted, fontSize: 11, fontWeight: '700' }}>
          {distanceUnitLabel(units).toUpperCase()}
        </Text>
        <Text style={{ width: 64, color: colors.textMuted, fontSize: 11, fontWeight: '700' }}>
          PACE
        </Text>
        <Text style={{ flex: 1, color: colors.textMuted, fontSize: 11, fontWeight: '700' }}>
          EFFORT
        </Text>
        <Text style={{ width: 52, textAlign: 'right', color: colors.textMuted, fontSize: 11, fontWeight: '700' }}>
          ELEV
        </Text>
      </View>
      {splits.map((sp) => {
        const isBest = sp.paceSecPerKm > 0 && Math.abs(sp.paceSecPerKm - fastest) < 1;
        const barPct = sp.paceSecPerKm > 0 ? Math.max(25, 100 - ((sp.paceSecPerKm - fastest) / span) * 62) : 25;
        return (
          <View
            key={sp.index}
            style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 4 }}
          >
            <Text style={{ width: 42, color: colors.text, fontSize: 13, fontWeight: '700' }}>
              {sp.index}
            </Text>
            <Text
              style={{
                width: 64,
                color: isBest ? colors.accent : colors.text,
                fontSize: 13,
                fontWeight: '700',
              }}
            >
              {formatPace(sp.paceSecPerKm, units)}
            </Text>
            <View style={{ flex: 1, height: 10, borderRadius: 5, backgroundColor: colors.surfaceHighlight, overflow: 'hidden', marginRight: 10 }}>
              <View
                style={{
                  width: `${barPct}%`,
                  height: '100%',
                  borderRadius: 5,
                  backgroundColor: isBest ? colors.accent : colors.primary,
                }}
              />
            </View>
            <Text style={{ width: 52, textAlign: 'right', color: colors.textSecondary, fontSize: 12, fontWeight: '600' }}>
              {sp.elevationDiff >= 0 ? `+${sp.elevationDiff}` : sp.elevationDiff}m
            </Text>
          </View>
        );
      })}
    </View>
  );
}

export function SparkMiniRect({ width = 120, height = 36 }: { width?: number; height?: number }) {
  const { colors } = useTheme();
  return (
    <Svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <Rect x="0" y="0" width={width} height={height} fill={colors.surfaceMuted} rx="8" />
    </Svg>
  );
}
