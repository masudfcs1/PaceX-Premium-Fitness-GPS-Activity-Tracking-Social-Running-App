import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/ThemeContext';
import { useAppStore } from '@/store/useAppStore';
import {
  Badge,
  Button,
  Card,
  Chip,
  InputField,
  ScreenHeader,
} from '@/components/ui/Primitives';
import { ProgressRing } from '@/components/ui/ProgressRing';

export default function TrainingScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const user = useAppStore((s) => s.user);
  const sessions = useAppStore((s) => s.trainingSessions);
  const toggleDone = useAppStore((s) => s.toggleTrainingSessionComplete);
  const addSession = useAppStore((s) => s.addTrainingSession);
  const updateProfile = useAppStore((s) => s.updateProfile);

  const [weeklyTarget, setWeeklyTarget] = useState(String(user.weeklyTargetKm));
  const [monthlyTarget, setMonthlyTarget] = useState(String(user.monthlyTargetKm));
  const [showAdd, setShowAdd] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDist, setNewDist] = useState('8');

  const completedCount = sessions.filter((t) => t.completed).length;
  const pct = sessions.length > 0 ? completedCount / sessions.length : 0;

  const intensityColor = (level: string) =>
    level === 'interval'
      ? colors.danger
      : level === 'tempo'
        ? colors.warning
        : level === 'long'
          ? colors.primary
          : level === 'rest'
            ? colors.info
            : colors.success;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top }}>
      <ScreenHeader
        title="Training & Goals"
        subtitle="Weekly plan & target milestones"
        right={
          <Button
            title="Add"
            size="sm"
            icon="add"
            onPress={() => setShowAdd((s) => !s)}
          />
        }
      />

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 48, gap: 16 }}>
        <Card style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ gap: 6, flex: 1 }}>
            <Badge label="10K BUILD PLAN" color={colors.accent} />
            <Text style={{ color: colors.text, fontSize: 20, fontWeight: '800' }}>
              Week 6 · Threshold Phase
            </Text>
            <Text style={{ color: colors.textSecondary, fontSize: 13 }}>
              {completedCount} of {sessions.length} workouts completed
            </Text>
          </View>
          <ProgressRing progress={pct} size={76} strokeWidth={8} color={colors.accent}>
            <Text style={{ color: colors.text, fontSize: 16, fontWeight: '800' }}>
              {Math.round(pct * 100)}%
            </Text>
          </ProgressRing>
        </Card>

        {showAdd ? (
          <Card style={{ gap: 12 }}>
            <Text style={{ color: colors.text, fontSize: 16, fontWeight: '700' }}>
              Schedule Workout
            </Text>
            <InputField label="Workout Title" value={newTitle} onChangeText={setNewTitle} placeholder="Hill Repeats" />
            <InputField label="Planned Distance (km)" value={newDist} onChangeText={setNewDist} keyboardType="numeric" />
            <Button
              title="Add to Plan"
              onPress={() => {
                if (!newTitle.trim()) return;
                addSession({
                  dayIndex: sessions.length % 7,
                  dateIso: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][sessions.length % 7],
                  title: newTitle.trim(),
                  sport: 'run',
                  plannedDistanceKm: Number(newDist) || 5,
                  plannedDurationMin: 40,
                  intensity: 'tempo',
                  completed: false,
                  notes: 'Custom scheduled training session.',
                });
                setNewTitle('');
                setShowAdd(false);
              }}
            />
          </Card>
        ) : null}

        {/* Training Calendar */}
        <View style={{ gap: 10 }}>
          <Text style={{ color: colors.text, fontSize: 17, fontWeight: '700' }}>
            This Week’s Schedule
          </Text>
          {sessions.map((s) => (
            <Pressable key={s.id} onPress={() => toggleDone(s.id)}>
              <Card
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 12,
                  opacity: s.completed ? 0.85 : 1,
                  borderColor: s.completed ? `${colors.success}55` : colors.border,
                }}
              >
                <View
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 12,
                    backgroundColor: s.completed ? colors.successSoft : colors.surfaceMuted,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Text style={{ color: s.completed ? colors.success : colors.textSecondary, fontSize: 12, fontWeight: '800' }}>
                    {s.dateIso}
                  </Text>
                </View>
                <View style={{ flex: 1, gap: 3 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Text
                      style={{
                        color: colors.text,
                        fontSize: 15,
                        fontWeight: '700',
                        textDecorationLine: s.completed ? 'line-through' : 'none',
                      }}
                    >
                      {s.title}
                    </Text>
                  </View>
                  <Text style={{ color: colors.textSecondary, fontSize: 12 }}>{s.notes}</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 }}>
                    <Badge label={s.intensity.toUpperCase()} color={intensityColor(s.intensity)} />
                    {s.plannedDistanceKm ? (
                      <Text style={{ color: colors.textMuted, fontSize: 11, fontWeight: '600' }}>
                        {s.plannedDistanceKm} km
                      </Text>
                    ) : null}
                    {s.plannedDurationMin ? (
                      <Text style={{ color: colors.textMuted, fontSize: 11, fontWeight: '600' }}>
                        · {s.plannedDurationMin} min
                      </Text>
                    ) : null}
                  </View>
                </View>
                <Ionicons
                  name={s.completed ? 'checkmark-circle' : 'ellipse-outline'}
                  size={24}
                  color={s.completed ? colors.success : colors.textMuted}
                />
              </Card>
            </Pressable>
          ))}
        </View>

        {/* Editable Targets */}
        <Card style={{ gap: 12 }}>
          <Text style={{ color: colors.text, fontSize: 16, fontWeight: '700' }}>
            Distance Goals
          </Text>
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <InputField
              label="Weekly Target (km)"
              value={weeklyTarget}
              onChangeText={setWeeklyTarget}
              keyboardType="numeric"
              containerStyle={{ flex: 1 }}
            />
            <InputField
              label="Monthly Target (km)"
              value={monthlyTarget}
              onChangeText={setMonthlyTarget}
              keyboardType="numeric"
              containerStyle={{ flex: 1 }}
            />
          </View>
          <Button
            title="Save Goals"
            variant="secondary"
            onPress={() =>
              updateProfile({
                weeklyTargetKm: Math.max(1, Number(weeklyTarget) || 30),
                monthlyTargetKm: Math.max(5, Number(monthlyTarget) || 120),
              })
            }
          />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            <Chip label="5K Beginner" selected={false} onPress={() => setWeeklyTarget('20')} />
            <Chip label="10K Builder" selected={false} onPress={() => setWeeklyTarget('40')} />
            <Chip label="Half Marathon" selected={false} onPress={() => setWeeklyTarget('55')} />
            <Chip label="Marathon" selected={false} onPress={() => setWeeklyTarget('80')} />
          </View>
        </Card>
      </ScrollView>
    </View>
  );
}
