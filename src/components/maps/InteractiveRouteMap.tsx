import React, { useMemo, useRef, useState } from 'react';
import {
  Image,
  LayoutChangeEvent,
  PanResponder,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Svg, {
  Circle,
  Defs,
  LinearGradient,
  Path,
  Stop,
} from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/theme/ThemeContext';
import { MapStyleType, TrackPoint } from '@/types/models';
import { pointsToSvgPath, projectTrackToSvg } from '@/utils/geo';
import {
  DEFAULT_CENTER,
  TILE_SIZE,
  buildVisibleTiles,
  computeFitZoom,
  getAttribution,
  getTrackCenter,
  latLngToWorldPx,
} from '@/utils/mercator';

function metersPerPixel(lat: number, zoom: number): number {
  return (156543.03392 * Math.cos((lat * Math.PI) / 180)) / Math.pow(2, zoom);
}

export function InteractiveRouteMap({
  track,
  secondaryTrack,
  userLocation,
  followUser = false,
  height = 240,
  fill = false,
  routeColor = '#FF5A1F',
  mapStyle = 'standard',
  showControls = false,
  showLiveDot = false,
  interactive = true,
  onChangeMapStyle,
  onPressLocate,
  onUserPan,
  borderRadius = 16,
  label,
}: {
  track: TrackPoint[];
  secondaryTrack?: TrackPoint[];
  userLocation?: TrackPoint | null;
  followUser?: boolean;
  height?: number;
  fill?: boolean;
  routeColor?: string;
  mapStyle?: MapStyleType;
  showControls?: boolean;
  showLiveDot?: boolean;
  interactive?: boolean;
  onChangeMapStyle?: (style: MapStyleType) => void;
  onPressLocate?: () => void;
  onUserPan?: () => void;
  borderRadius?: number;
  label?: string;
}) {
  const { colors, isDark } = useTheme();
  const [layout, setLayout] = useState({ width: 380, height });
  const [zoomOffset, setZoomOffset] = useState(0);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const panStart = useRef({ x: 0, y: 0 });
  const [tileErrors, setTileErrors] = useState<Record<string, boolean>>({});

  const basePoints = track.length > 0 ? track : secondaryTrack ?? [];

  // Smart camera center: prioritize live user follow, then route fit, then user location, then default
  const center = useMemo(() => {
    if (followUser && userLocation) {
      return { lat: userLocation.lat, lng: userLocation.lng };
    }
    if (basePoints.length > 0) {
      return getTrackCenter(basePoints);
    }
    if (userLocation) {
      return { lat: userLocation.lat, lng: userLocation.lng };
    }
    return DEFAULT_CENTER;
  }, [basePoints, followUser, userLocation]);

  const fitZoom = useMemo(() => {
    if (followUser && userLocation) return 15;
    if (basePoints.length >= 2) {
      return computeFitZoom(basePoints, layout.width, layout.height, 42, 10, 16);
    }
    if (userLocation) return 15;
    return 13;
  }, [basePoints, followUser, layout.height, layout.width, userLocation]);

  const zoom = Math.max(10, Math.min(18, fitZoom + zoomOffset));

  const { tiles, originX, originY } = useMemo(
    () =>
      buildVisibleTiles(
        center.lat,
        center.lng,
        zoom,
        layout.width,
        layout.height,
        pan.x,
        pan.y,
        mapStyle,
        isDark
      ),
    [center.lat, center.lng, isDark, layout.height, layout.width, mapStyle, pan.x, pan.y, zoom]
  );

  const projectPt = (p: { lat: number; lng: number }) => {
    const wp = latLngToWorldPx(p.lat, p.lng, zoom);
    return { x: wp.x - originX, y: wp.y - originY };
  };

  const xy = useMemo(() => track.map(projectPt), [track, zoom, originX, originY]);
  const secXy = useMemo(
    () => (secondaryTrack ? secondaryTrack.map(projectPt) : []),
    [secondaryTrack, zoom, originX, originY]
  );
  const userXy = useMemo(
    () => (userLocation ? projectPt(userLocation) : null),
    [userLocation, zoom, originX, originY]
  );
  const accuracyRadiusPx = useMemo(() => {
    if (!userLocation?.accuracy) return 0;
    const mpp = metersPerPixel(userLocation.lat, zoom);
    return Math.min(120, Math.max(14, userLocation.accuracy / Math.max(0.1, mpp)));
  }, [userLocation, zoom]);

  const pathD = pointsToSvgPath(xy);
  const secPathD = pointsToSvgPath(secXy);
  const start = xy[0] ?? secXy[0];
  const end = xy.length > 1 ? xy[xy.length - 1] : secXy.length > 1 ? secXy[secXy.length - 1] : undefined;

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => interactive && showControls,
        onMoveShouldSetPanResponder: (_, g) =>
          interactive && showControls && (Math.abs(g.dx) > 4 || Math.abs(g.dy) > 4),
        onPanResponderGrant: () => {
          panStart.current = { ...pan };
        },
        onPanResponderMove: (_, g) => {
          if (Math.abs(g.dx) > 6 || Math.abs(g.dy) > 6) {
            onUserPan?.();
          }
          setPan({ x: panStart.current.x + g.dx, y: panStart.current.y + g.dy });
        },
      }),
    [interactive, onUserPan, pan, showControls]
  );

  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height: h } = e.nativeEvent.layout;
    if (width > 10 && h > 10 && (Math.abs(width - layout.width) > 2 || Math.abs(h - layout.height) > 2)) {
      setLayout({ width, height: h });
    }
  };

  return (
    <View
      onLayout={onLayout}
      {...(interactive && showControls ? panResponder.panHandlers : {})}
      style={{
        ...(fill ? { flex: 1 } : { height }),
        width: '100%',
        borderRadius,
        overflow: 'hidden',
        borderWidth: borderRadius > 0 ? 1 : 0,
        borderColor: colors.border,
        backgroundColor: mapStyle === 'satellite' ? '#0C1410' : colors.mapBase,
        position: 'relative',
      }}
    >
      {/* Real Open-Source Slippy Map Tiles */}
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        {tiles.map((t) =>
          tileErrors[t.key] ? null : (
            <React.Fragment key={t.key}>
              <Image
                source={{ uri: t.url }}
                onError={() =>
                  setTileErrors((prev) => (prev[t.key] ? prev : { ...prev, [t.key]: true }))
                }
                style={{
                  position: 'absolute',
                  left: t.left,
                  top: t.top,
                  width: TILE_SIZE + 0.5,
                  height: TILE_SIZE + 0.5,
                }}
                resizeMode="cover"
              />
              {t.overlayUrl ? (
                <Image
                  source={{ uri: t.overlayUrl }}
                  style={{
                    position: 'absolute',
                    left: t.left,
                    top: t.top,
                    width: TILE_SIZE + 0.5,
                    height: TILE_SIZE + 0.5,
                    opacity: 0.9,
                  }}
                  resizeMode="cover"
                />
              ) : null}
            </React.Fragment>
          )
        )}
      </View>

      {/* Subtle contrast overlay */}
      <View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFill,
          {
            backgroundColor:
              mapStyle === 'satellite'
                ? 'rgba(5, 8, 12, 0.14)'
                : mapStyle === 'terrain'
                  ? isDark
                    ? 'rgba(9, 10, 13, 0.22)'
                    : 'rgba(255, 255, 255, 0.04)'
                  : 'transparent',
          },
        ]}
      />

      {/* Geographic Route & Live User GPS Overlay */}
      <Svg
        pointerEvents="none"
        width={layout.width}
        height={layout.height}
        style={StyleSheet.absoluteFill}
      >
        <Defs>
          <LinearGradient id="realRouteGrad" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#FF5A1F" />
            <Stop offset="1" stopColor="#FF9642" />
          </LinearGradient>
        </Defs>

        {secPathD ? (
          <>
            <Path
              d={secPathD}
              stroke="#090A0D"
              strokeWidth={7}
              opacity={0.45}
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <Path
              d={secPathD}
              stroke="#38BDF8"
              strokeWidth={4}
              strokeDasharray="7 6"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </>
        ) : null}

        {pathD ? (
          <>
            <Path
              d={pathD}
              stroke="#090A0D"
              strokeWidth={9}
              opacity={0.55}
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <Path
              d={pathD}
              stroke={routeColor}
              strokeWidth={12}
              opacity={0.22}
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <Path
              d={pathD}
              stroke={routeColor === '#FF5A1F' ? 'url(#realRouteGrad)' : routeColor}
              strokeWidth={4.2}
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </>
        ) : null}

        {/* Start Marker */}
        {start ? (
          <>
            <Circle cx={start.x} cy={start.y} r={10} fill="#B6F500" opacity={0.32} />
            <Circle cx={start.x} cy={start.y} r={5.5} fill="#B6F500" stroke="#090A0D" strokeWidth={2} />
          </>
        ) : null}

        {/* Route Finish Marker (when not replaced by live user marker) */}
        {end && !showLiveDot ? (
          <>
            <Circle cx={end.x} cy={end.y} r={10} fill={routeColor} opacity={0.32} />
            <Circle cx={end.x} cy={end.y} r={5.5} fill={routeColor} stroke="#FFFFFF" strokeWidth={2.2} />
          </>
        ) : null}

        {/* Real Live User GPS Blue Dot + Accuracy Ring */}
        {userXy ? (
          <>
            {accuracyRadiusPx > 0 ? (
              <Circle
                cx={userXy.x}
                cy={userXy.y}
                r={accuracyRadiusPx}
                fill="#38BDF8"
                opacity={0.14}
                stroke="#38BDF8"
                strokeWidth={1}
                strokeOpacity={0.45}
              />
            ) : null}
            <Circle cx={userXy.x} cy={userXy.y} r={15} fill="#38BDF8" opacity={0.28} />
            <Circle cx={userXy.x} cy={userXy.y} r={7.5} fill="#0EA5E9" stroke="#FFFFFF" strokeWidth={2.8} />
          </>
        ) : null}
      </Svg>

      {label ? (
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            left: 12,
            top: 12,
            backgroundColor: 'rgba(9,10,13,0.78)',
            paddingHorizontal: 10,
            paddingVertical: 5,
            borderRadius: 999,
            borderWidth: 1,
            borderColor: 'rgba(255,255,255,0.16)',
            maxWidth: '74%',
          }}
        >
          <Text style={{ color: '#F5F7FA', fontSize: 11, fontWeight: '700' }} numberOfLines={1}>
            {label}
          </Text>
        </View>
      ) : null}

      {showControls ? (
        <View style={{ position: 'absolute', right: 10, top: 10, gap: 7 }}>
          {onChangeMapStyle ? (
            <Pressable
              onPress={() => {
                const order: MapStyleType[] = ['standard', 'terrain', 'satellite'];
                const next = order[(order.indexOf(mapStyle) + 1) % order.length];
                onChangeMapStyle(next);
              }}
              style={controlBtnStyle}
            >
              <Ionicons name="layers-outline" size={17} color="#F5F7FA" />
            </Pressable>
          ) : null}
          <Pressable onPress={() => setZoomOffset((z) => Math.min(3, z + 1))} style={controlBtnStyle}>
            <Ionicons name="add" size={19} color="#F5F7FA" />
          </Pressable>
          <Pressable onPress={() => setZoomOffset((z) => Math.max(-4, z - 1))} style={controlBtnStyle}>
            <Ionicons name="remove" size={19} color="#F5F7FA" />
          </Pressable>
          <Pressable
            onPress={() => {
              setZoomOffset(0);
              setPan({ x: 0, y: 0 });
              onPressLocate?.();
            }}
            style={controlBtnStyle}
          >
            <Ionicons
              name={followUser ? 'locate' : 'locate-outline'}
              size={18}
              color={followUser ? '#38BDF8' : userLocation ? '#B6F500' : '#F5F7FA'}
            />
          </Pressable>
        </View>
      ) : null}

      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          left: 8,
          bottom: 8,
          backgroundColor: 'rgba(9,10,13,0.68)',
          paddingHorizontal: 7,
          paddingVertical: 3,
          borderRadius: 6,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 5,
        }}
      >
        <Text style={{ color: '#E2E8F0', fontSize: 9, fontWeight: '700' }}>
          {mapStyle.toUpperCase()} · {getAttribution(mapStyle)}
        </Text>
      </View>
    </View>
  );
}

const controlBtnStyle = {
  width: 34,
  height: 34,
  borderRadius: 17,
  backgroundColor: 'rgba(9,10,13,0.82)',
  borderWidth: 1,
  borderColor: 'rgba(255,255,255,0.18)',
  alignItems: 'center' as const,
  justifyContent: 'center' as const,
};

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
  const { colors, isDark } = useTheme();
  const center = useMemo(() => getTrackCenter(track), [track]);
  const zoom = useMemo(() => computeFitZoom(track, width, height, 8, 10, 14), [track, width, height]);
  const { tiles, originX, originY } = useMemo(
    () => buildVisibleTiles(center.lat, center.lng, zoom, width, height, 0, 0, 'standard', isDark),
    [center.lat, center.lng, isDark, width, height, zoom]
  );
  const xy = useMemo(
    () =>
      track.length > 0
        ? track.map((p) => {
            const wp = latLngToWorldPx(p.lat, p.lng, zoom);
            return { x: wp.x - originX, y: wp.y - originY };
          })
        : projectTrackToSvg(track, width, height, 8),
    [track, zoom, originX, originY, width, height]
  );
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
        position: 'relative',
      }}
    >
      {tiles.map((t) => (
        <Image
          key={t.key}
          source={{ uri: t.url }}
          style={{
            position: 'absolute',
            left: t.left,
            top: t.top,
            width: TILE_SIZE + 0.5,
            height: TILE_SIZE + 0.5,
          }}
        />
      ))}
      <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
        {pathD ? (
          <>
            <Path d={pathD} stroke="#090A0D" strokeWidth={4.5} opacity={0.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <Path d={pathD} stroke={color} strokeWidth={2.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </>
        ) : null}
      </Svg>
    </View>
  );
}
