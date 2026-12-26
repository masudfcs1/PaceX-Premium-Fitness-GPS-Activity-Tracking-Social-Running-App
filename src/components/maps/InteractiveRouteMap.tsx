import React, { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import Svg, {
  Circle,
  Defs,
  LinearGradient,
  Path,
  Rect,
  Stop,
  Line,
} from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/theme/ThemeContext';
import { MapStyleType, TrackPoint } from '@/types/models';
import { pointsToSvgPath, projectTrackToSvg } from '@/utils/geo';

function TopoBackdrop({
  width,
  height,
  mapStyle,
}: {
  width: number;
  height: number;
  mapStyle: MapStyleType;
}) {
  const { colors, isDark } = useTheme();

  const palette = useMemo(() => {
    if (mapStyle === 'satellite') {
      return {
        bg: '#0E1713',
        water: '#0B1B29',
        park: '#16291D',
        road: 'rgba(255,255,255,0.22)',
        roadMinor: 'rgba(255,255,255,0.08)',
        contour: 'rgba(182,245,0,0.08)',
      };
    }
    if (mapStyle === 'terrain') {
      return {
        bg: isDark ? '#141713' : '#E7ECE3',
        water: isDark ? '#0E2233' : '#C2DDF2',
        park: isDark ? '#1B291B' : '#CFE5C9',
        road: isDark ? '#323B2F' : '#FFFFFF',
        roadMinor: isDark ? '#232B21' : '#DCE4D8',
        contour: isDark ? 'rgba(214,225,180,0.14)' : 'rgba(92,115,82,0.22)',
      };
    }
    return {
      bg: colors.mapBase,
      water: colors.mapWater,
      park: colors.mapPark,
      road: colors.mapRoad,
      roadMinor: colors.mapRoadMinor,
      contour: colors.mapContour,
    };
  }, [colors, isDark, mapStyle]);

  return (
    <>
      <Rect x="0" y="0" width={width} height={height} fill={palette.bg} />
      {/* Coastal / bay water mass */}
      <Path
        d={`M 0 ${height * 0.68} Q ${width * 0.3} ${height * 0.62}, ${width * 0.52} ${height * 0.78} T ${width} ${height * 0.74} L ${width} ${height} L 0 ${height} Z`}
        fill={palette.water}
      />
      {/* Parklands */}
      <Path
        d={`M ${width * 0.04} ${height * 0.14} Q ${width * 0.25} ${height * 0.04}, ${width * 0.42} ${height * 0.22} Q ${width * 0.32} ${height * 0.46}, ${width * 0.08} ${height * 0.36} Z`}
        fill={palette.park}
      />
      <Path
        d={`M ${width * 0.62} ${height * 0.12} Q ${width * 0.85} ${height * 0.06}, ${width * 0.96} ${height * 0.28} Q ${width * 0.88} ${height * 0.5}, ${width * 0.68} ${height * 0.4} Z`}
        fill={palette.park}
        opacity={0.75}
      />
      {/* Topographic contour rings */}
      {[0, 1, 2, 3].map((i) => (
        <Path
          key={`c-${i}`}
          d={`M ${width * (0.1 + i * 0.04)} ${height * (0.28 + i * 0.05)} Q ${width * 0.45} ${height * (0.04 + i * 0.08)}, ${width * 0.92} ${height * (0.22 + i * 0.06)}`}
          stroke={palette.contour}
          strokeWidth={mapStyle === 'terrain' ? 1.4 : 1}
          fill="none"
        />
      ))}
      {/* Street grid hints */}
      {[0.2, 0.4, 0.6, 0.8].map((r) => (
        <Line
          key={`hg-${r}`}
          x1={0}
          x2={width}
          y1={height * r}
          y2={height * r + (r - 0.4) * 28}
          stroke={palette.roadMinor}
          strokeWidth={1.1}
        />
      ))}
      {[0.18, 0.36, 0.56, 0.78].map((c) => (
        <Line
          key={`vg-${c}`}
          x1={width * c}
          x2={width * c + 18}
          y1={0}
          y2={height}
          stroke={palette.roadMinor}
          strokeWidth={1.1}
        />
      ))}
      {/* Arterial roads */}
      <Path
        d={`M -10 ${height * 0.56} Q ${width * 0.34} ${height * 0.44}, ${width * 0.68} ${height * 0.58} T ${width + 10} ${height * 0.46}`}
        stroke={palette.road}
        strokeWidth={2.8}
        fill="none"
      />
      <Path
        d={`M ${width * 0.24} -10 Q ${width * 0.38} ${height * 0.45}, ${width * 0.54} ${height + 10}`}
        stroke={palette.road}
        strokeWidth={2.4}
        fill="none"
      />
    </>
  );
}

export function InteractiveRouteMap({
  track,
  secondaryTrack,
  height = 240,
  routeColor = '#FF5A1F',
  mapStyle = 'standard',
  showControls = false,
  showLiveDot = false,
  onChangeMapStyle,
  borderRadius = 16,
  label,
}: {
  track: TrackPoint[];
  secondaryTrack?: TrackPoint[];
  height?: number;
  routeColor?: string;
  mapStyle?: MapStyleType;
  showControls?: boolean;
  showLiveDot?: boolean;
  onChangeMapStyle?: (style: MapStyleType) => void;
  borderRadius?: number;
  label?: string;
}) {
  const { colors } = useTheme();
  const [zoomPadding, setZoomPadding] = useState(28);
  const width = 420;

  const basePoints = track.length > 0 ? track : secondaryTrack ?? [];
  const xy = useMemo(
    () => projectTrackToSvg(basePoints, width, height, zoomPadding),
    [basePoints, height, zoomPadding]
  );
  const secondaryXy = useMemo(
    () => (secondaryTrack ? projectTrackToSvg(secondaryTrack, width, height, zoomPadding) : []),
    [secondaryTrack, height, zoomPadding]
  );

  const pathD = pointsToSvgPath(xy);
  const secPathD = pointsToSvgPath(secondaryXy);
  const start = xy[0];
  const end = xy[xy.length - 1];

  return (
    <View
      style={{
        height,
        width: '100%',
        borderRadius,
        overflow: 'hidden',
        borderWidth: borderRadius > 0 ? 1 : 0,
        borderColor: colors.border,
        backgroundColor: colors.mapBase,
        position: 'relative',
      }}
    >
      <Svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="xMidYMid slice">
        <Defs>
          <LinearGradient id="routeGlow" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#FF5A1F" />
            <Stop offset="1" stopColor="#FF9B52" />
          </LinearGradient>
        </Defs>
        <TopoBackdrop width={width} height={height} mapStyle={mapStyle} />

        {/* Optional guide route (when following a route during live recording) */}
        {secPathD ? (
          <Path
            d={secPathD}
            stroke="#38BDF8"
            strokeWidth={4}
            strokeDasharray="7 6"
            opacity={0.72}
            fill="none"
            strokeLinecap="round"
          />
        ) : null}

        {/* Active route glow + crisp line */}
        {pathD ? (
          <>
            <Path
              d={pathD}
              stroke={routeColor}
              strokeWidth={11}
              opacity={0.18}
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <Path
              d={pathD}
              stroke={routeColor === '#FF5A1F' ? 'url(#routeGlow)' : routeColor}
              strokeWidth={4}
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </>
        ) : null}

        {/* Start Marker */}
        {start ? (
          <>
            <Circle cx={start.x} cy={start.y} r={9} fill="#B6F500" opacity={0.25} />
            <Circle cx={start.x} cy={start.y} r={5} fill="#B6F500" stroke="#090A0D" strokeWidth={2} />
          </>
        ) : null}

        {/* End / Live Marker */}
        {end ? (
          <>
            <Circle
              cx={end.x}
              cy={end.y}
              r={showLiveDot ? 15 : 9}
              fill={showLiveDot ? '#38BDF8' : routeColor}
              opacity={0.28}
            />
            <Circle
              cx={end.x}
              cy={end.y}
              r={showLiveDot ? 6.5 : 5.5}
              fill={showLiveDot ? '#38BDF8' : routeColor}
              stroke="#FFFFFF"
              strokeWidth={2}
            />
          </>
        ) : null}
      </Svg>

      {label ? (
        <View
          style={{
            position: 'absolute',
            left: 12,
            top: 12,
            backgroundColor: 'rgba(9,10,13,0.72)',
            paddingHorizontal: 10,
            paddingVertical: 5,
            borderRadius: 999,
            borderWidth: 1,
            borderColor: 'rgba(255,255,255,0.12)',
          }}
        >
          <Text style={{ color: '#F5F7FA', fontSize: 11, fontWeight: '700' }}>{label}</Text>
        </View>
      ) : null}

      {showControls ? (
        <View style={{ position: 'absolute', right: 12, top: 12, gap: 8 }}>
          {onChangeMapStyle ? (
            <Pressable
              onPress={() => {
                const order: MapStyleType[] = ['standard', 'terrain', 'satellite'];
                const next = order[(order.indexOf(mapStyle) + 1) % order.length];
                onChangeMapStyle(next);
              }}
              style={{
                width: 38,
                height: 38,
                borderRadius: 19,
                backgroundColor: 'rgba(9,10,13,0.78)',
                borderWidth: 1,
                borderColor: 'rgba(255,255,255,0.14)',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Ionicons name="layers-outline" size={18} color="#F5F7FA" />
            </Pressable>
          ) : null}
          <Pressable
            onPress={() => setZoomPadding((p) => Math.max(12, p - 12))}
            style={{
              width: 38,
              height: 38,
              borderRadius: 19,
              backgroundColor: 'rgba(9,10,13,0.78)',
              borderWidth: 1,
              borderColor: 'rgba(255,255,255,0.14)',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Ionicons name="add" size={20} color="#F5F7FA" />
          </Pressable>
          <Pressable
            onPress={() => setZoomPadding((p) => Math.min(72, p + 12))}
            style={{
              width: 38,
              height: 38,
              borderRadius: 19,
              backgroundColor: 'rgba(9,10,13,0.78)',
              borderWidth: 1,
              borderColor: 'rgba(255,255,255,0.14)',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Ionicons name="remove" size={20} color="#F5F7FA" />
          </Pressable>
          <Pressable
            onPress={() => setZoomPadding(28)}
            style={{
              width: 38,
              height: 38,
              borderRadius: 19,
              backgroundColor: 'rgba(9,10,13,0.78)',
              borderWidth: 1,
              borderColor: 'rgba(255,255,255,0.14)',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Ionicons name="locate-outline" size={18} color="#B6F500" />
          </Pressable>
        </View>
      ) : null}

      {showControls ? (
        <View
          style={{
            position: 'absolute',
            left: 12,
            bottom: 12,
            backgroundColor: 'rgba(9,10,13,0.68)',
            paddingHorizontal: 8,
            paddingVertical: 4,
            borderRadius: 6,
          }}
        >
          <Text style={{ color: '#D0D6E0', fontSize: 10, fontWeight: '700', textTransform: 'uppercase' }}>
            {mapStyle} · Vector Topo
          </Text>
        </View>
      ) : null}
    </View>
  );
}

export function RouteMiniMap({
  track,
  color = '#FF5A1F',
  width = 88,
  height = 56,
}: {
  track: TrackPoint[];
  color?: string;
  width?: number;
  height?: number;
}) {
  const { colors } = useTheme();
  const xy = projectTrackToSvg(track, width, height, 8);
  const pathD = pointsToSvgPath(xy);
  return (
    <View
      style={{
        width,
        height,
        borderRadius: 10,
        backgroundColor: colors.mapBase,
        borderWidth: 1,
        borderColor: colors.border,
        overflow: 'hidden',
      }}
    >
      <Svg width={width} height={height}>
        {pathD ? (
          <Path
            d={pathD}
            stroke={color}
            strokeWidth={2.5}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ) : null}
      </Svg>
    </View>
  );
}
