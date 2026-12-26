import React, { useState } from 'react';
import {
  Alert,
  Image,
  Pressable,
  ScrollView,
  Share,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/ThemeContext';
import { useAppStore } from '@/store/useAppStore';
import {
  Avatar,
  Badge,
  Button,
  Card,
  Chip,
  InputField,
  ScreenHeader,
} from '@/components/ui/Primitives';
import { InteractiveRouteMap } from '@/components/maps/InteractiveRouteMap';
import { ElevationChart, PaceSplitsList } from '@/components/charts/Charts';
import { LikeHeartButton } from '@/components/animations/Motion';
import { SPORT_MAP } from '@/constants/sports';
import { Visibility } from '@/types/models';
import {
  formatActivityDate,
  formatDistance,
  formatDuration,
  formatElevation,
  formatPace,
  formatRelativeTime,
  formatSpeed,
  paceUnitLabel,
} from '@/utils/format';

export default function ActivityDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const activity = useAppStore((s) => s.activities.find((a) => a.id === id));
  const user = useAppStore((s) => s.user);
  const units = useAppStore((s) => s.settings.units);
  const savedIds = useAppStore((s) => s.savedActivityIds);
  const toggleLike = useAppStore((s) => s.toggleLikeActivity);
  const toggleSave = useAppStore((s) => s.toggleSaveActivity);
  const addComment = useAppStore((s) => s.addComment);
  const updateActivity = useAppStore((s) => s.updateActivity);
  const deleteActivity = useAppStore((s) => s.deleteActivity);

  const [commentText, setCommentText] = useState('');
  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(activity?.title ?? '');
  const [editDesc, setEditDesc] = useState(activity?.description ?? '');
  const [editVis, setEditVis] = useState<Visibility>(activity?.visibility ?? 'public');

  if (!activity) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top }}>
        <ScreenHeader title="Activity" />
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 }}>
          <Text style={{ color: colors.text, fontSize: 16, fontWeight: '700' }}>Activity not found</Text>
          <Button title="Back to Home" onPress={() => router.replace('/(tabs)')} />
        </View>
      </View>
    );
  }

  const sport = SPORT_MAP[activity.sport];
  const isMine = activity.userId === user.id;
  const isLiked = activity.likes.includes(user.id);
  const isSaved = savedIds.includes(activity.id);

  const handleDelete = () => {
    Alert.alert('Delete Activity', 'This removes the activity from your local storage.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          deleteActivity(activity.id);
          router.replace('/(tabs)');
        },
      },
    ]);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top }}>
      <ScreenHeader
        title={sport.label}
        subtitle={formatActivityDate(activity.startedAt)}
        right={
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Pressable
              onPress={() =>
                Share.share({
                  message: `${activity.title} · ${formatDistance(activity.distanceMeters, units)} on PaceX`,
                })
              }
            >
              <Ionicons name="share-outline" size={22} color={colors.text} />
            </Pressable>
            {isMine ? (
              <Pressable
                onPress={() => {
                  setEditTitle(activity.title);
                  setEditDesc(activity.description);
                  setEditVis(activity.visibility);
                  setEditing((e) => !e);
                }}
              >
                <Ionicons name="create-outline" size={22} color={colors.text} />
              </Pressable>
            ) : null}
          </View>
        }
      />

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 44, gap: 16 }}>
        {/* Athlete Row */}
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Avatar
              name={activity.userName}
              color={activity.userAvatarColor}
              size={44}
              verified={activity.userVerified}
            />
            <View>
              <Text style={{ color: colors.text, fontSize: 16, fontWeight: '700' }}>
                {activity.userName}
              </Text>
              <Text style={{ color: colors.textSecondary, fontSize: 12 }}>
                @{activity.userHandle} · {activity.locationLabel}
              </Text>
            </View>
          </View>
          <Badge label={activity.visibility.toUpperCase()} color={sport.color} />
        </View>

        {activity.flaggedSuspicious ? (
          <Card style={{ backgroundColor: colors.dangerSoft, borderColor: colors.danger }}>
            <Text style={{ color: colors.danger, fontSize: 13, fontWeight: '700' }}>
              Anti-Cheat Flag: {activity.suspiciousReason}
            </Text>
          </Card>
        ) : null}

        {editing ? (
          <Card style={{ gap: 12 }}>
            <InputField label="Title" value={editTitle} onChangeText={setEditTitle} />
            <InputField
              label="Description"
              value={editDesc}
              onChangeText={setEditDesc}
              multiline
            />
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {(['public', 'followers', 'private'] as Visibility[]).map((v) => (
                <Chip
                  key={v}
                  label={v[0].toUpperCase() + v.slice(1)}
                  selected={editVis === v}
                  onPress={() => setEditVis(v)}
                />
              ))}
            </View>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Button
                title="Save Changes"
                style={{ flex: 1 }}
                onPress={() => {
                  updateActivity(activity.id, {
                    title: editTitle.trim() || activity.title,
                    description: editDesc.trim(),
                    visibility: editVis,
                  });
                  setEditing(false);
                }}
              />
              <Button title="Delete" variant="danger" onPress={handleDelete} />
            </View>
          </Card>
        ) : (
          <View style={{ gap: 6 }}>
            <Text style={{ color: colors.text, fontSize: 24, fontWeight: '800', letterSpacing: -0.5 }}>
              {activity.title}
            </Text>
            {activity.description ? (
              <Text style={{ color: colors.textSecondary, fontSize: 15, lineHeight: 22 }}>
                {activity.description}
              </Text>
            ) : null}
          </View>
        )}

        {/* Map */}
        {activity.gpsRecorded && activity.track.length > 1 ? (
          <InteractiveRouteMap
            track={activity.track}
            height={230}
            routeColor={sport.color}
            showControls
          />
        ) : null}

        {/* Photos */}
        {activity.photos.length > 0 ? (
          <ScrollView horizontal contentContainerStyle={{ gap: 10 }}>
            {activity.photos.map((p) => (
              <Image key={p.id} source={{ uri: p.uri }} style={{ width: 220, height: 150, borderRadius: 14 }} />
            ))}
          </ScrollView>
        ) : null}

        {/* Comprehensive Telemetry Grid */}
        <Card style={{ gap: 14 }}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 16 }}>
            <GridStat label="Distance" value={formatDistance(activity.distanceMeters, units)} />
            <GridStat label="Moving Time" value={formatDuration(activity.movingTimeSec)} />
            <GridStat label="Total Time" value={formatDuration(activity.durationSec)} />
            <GridStat label="Avg Pace" value={`${formatPace(activity.avgPaceSecPerKm, units)}${paceUnitLabel(units)}`} />
            <GridStat label="Best Pace" value={`${formatPace(activity.bestPaceSecPerKm, units)}${paceUnitLabel(units)}`} />
            <GridStat label="Avg Speed" value={formatSpeed(activity.avgSpeedMps, units)} />
            <GridStat label="Max Speed" value={formatSpeed(activity.maxSpeedMps, units)} />
            <GridStat label="Elev Gain" value={formatElevation(activity.elevationGainMeters, units)} />
            <GridStat label="Calories" value={`${activity.calories} kcal`} />
          </View>
        </Card>

        {/* Heart Rate (only displayed when actually received from a device!) */}
        {activity.avgHeartRate && activity.heartRateSource ? (
          <Card style={{ gap: 6 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={{ color: colors.text, fontSize: 15, fontWeight: '700' }}>Heart Rate</Text>
              <Badge label={activity.heartRateSource} color="#EF4444" icon="heart" />
            </View>
            <View style={{ flexDirection: 'row', gap: 28, marginTop: 4 }}>
              <View>
                <Text style={{ color: colors.textMuted, fontSize: 11 }}>Average</Text>
                <Text style={{ color: colors.text, fontSize: 22, fontWeight: '800' }}>
                  {activity.avgHeartRate} bpm
                </Text>
              </View>
              {activity.maxHeartRate ? (
                <View>
                  <Text style={{ color: colors.textMuted, fontSize: 11 }}>Max</Text>
                  <Text style={{ color: colors.danger, fontSize: 22, fontWeight: '800' }}>
                    {activity.maxHeartRate} bpm
                  </Text>
                </View>
              ) : null}
            </View>
          </Card>
        ) : null}

        {/* Elevation Chart */}
        {activity.track.length > 2 ? (
          <Card style={{ gap: 10 }}>
            <Text style={{ color: colors.text, fontSize: 16, fontWeight: '700' }}>Elevation Profile</Text>
            <ElevationChart track={activity.track} units={units} />
          </Card>
        ) : null}

        {/* Splits */}
        {activity.splits.length > 0 ? (
          <Card style={{ gap: 12 }}>
            <Text style={{ color: colors.text, fontSize: 16, fontWeight: '700' }}>Kilometer Splits</Text>
            <PaceSplitsList splits={activity.splits} units={units} />
          </Card>
        ) : null}

        {/* Action Strip */}
        <Card style={{ flexDirection: 'row', justifyContent: 'space-around', paddingVertical: 14 }}>
          <LikeHeartButton
            liked={isLiked}
            count={activity.likes.length}
            onPress={() => toggleLike(activity.id)}
            activeColor={colors.primary}
            textColor={colors.textSecondary}
          />
          <Pressable
            onPress={() => toggleSave(activity.id)}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}
          >
            <Ionicons
              name={isSaved ? 'bookmark' : 'bookmark-outline'}
              size={20}
              color={isSaved ? colors.primary : colors.textSecondary}
            />
            <Text style={{ color: colors.textSecondary, fontWeight: '700', fontSize: 13 }}>
              {isSaved ? 'Saved' : 'Save'}
            </Text>
          </Pressable>
        </Card>

        {/* Comments */}
        <Card style={{ gap: 14 }}>
          <Text style={{ color: colors.text, fontSize: 16, fontWeight: '700' }}>
            Comments ({activity.comments.length})
          </Text>
          {activity.comments.length === 0 ? (
            <Text style={{ color: colors.textMuted, fontSize: 13 }}>
              Be the first to drop encouragement!
            </Text>
          ) : (
            activity.comments.map((cm) => (
              <View key={cm.id} style={{ flexDirection: 'row', gap: 10 }}>
                <Avatar name={cm.userName} color={cm.userAvatarColor} size={32} />
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={{ color: colors.text, fontSize: 13, fontWeight: '700' }}>
                    {cm.userName}{' '}
                    <Text style={{ color: colors.textMuted, fontWeight: '500' }}>
                      · {formatRelativeTime(cm.createdAt)}
                    </Text>
                  </Text>
                  <Text style={{ color: colors.textSecondary, fontSize: 14 }}>{cm.text}</Text>
                </View>
              </View>
            ))
          )}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <TextInput
              value={commentText}
              onChangeText={setCommentText}
              placeholder="Write a comment or @mention..."
              placeholderTextColor={colors.textMuted}
              style={{
                flex: 1,
                backgroundColor: colors.surfaceMuted,
                borderRadius: 999,
                paddingHorizontal: 14,
                paddingVertical: 10,
                color: colors.text,
                fontSize: 14,
              }}
            />
            <Button
              title="Post"
              size="sm"
              disabled={!commentText.trim()}
              onPress={() => {
                addComment(activity.id, commentText);
                setCommentText('');
              }}
            />
          </View>
        </Card>
      </ScrollView>
    </View>
  );
}

function GridStat({ label, value }: { label: string; value: string }) {
  const { colors } = useTheme();
  return (
    <View style={{ width: '33.3%', gap: 2 }}>
      <Text style={{ color: colors.textMuted, fontSize: 10, fontWeight: '700', textTransform: 'uppercase' }}>
        {label}
      </Text>
      <Text style={{ color: colors.text, fontSize: 16, fontWeight: '800', fontVariant: ['tabular-nums'] }}>
        {value}
      </Text>
    </View>
  );
}
