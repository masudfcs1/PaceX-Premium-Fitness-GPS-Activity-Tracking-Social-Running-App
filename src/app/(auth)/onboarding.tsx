import React, { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/ThemeContext';
import {
  Button,
  Card,
  Chip,
  InputField,
  ScreenHeader,
  ToggleRow,
} from '@/components/ui/Primitives';
import { SPORTS } from '@/constants/sports';
import { ExperienceLevel, FitnessGoalType, SportType } from '@/types/models';
import { useAppStore } from '@/store/useAppStore';
import { requestLocationPermissions } from '@/services/gps';

const GOALS: Array<{ id: FitnessGoalType; label: string }> = [
  { id: 'endurance', label: 'Build Endurance' },
  { id: 'speed', label: 'Get Faster' },
  { id: 'consistency', label: 'Stay Consistent' },
  { id: 'strength', label: 'Build Strength' },
  { id: 'weight_loss', label: 'Weight & Health' },
];

const LEVELS: Array<{ id: ExperienceLevel; label: string }> = [
  { id: 'beginner', label: 'Beginner' },
  { id: 'intermediate', label: 'Intermediate' },
  { id: 'advanced', label: 'Advanced' },
  { id: 'elite', label: 'Competitive' },
];

export default function OnboardingScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const user = useAppStore((s) => s.user);
  const completeOnboarding = useAppStore((s) => s.completeOnboarding);
  const updatePermissions = useAppStore((s) => s.updatePermissions);
  const showToast = useAppStore((s) => s.showToast);

  const [step, setStep] = useState(0);
  const [heightCm, setHeightCm] = useState(String(user.heightCm));
  const [weightKg, setWeightKg] = useState(String(user.weightKg));
  const [dob, setDob] = useState(user.dob);
  const [goal, setGoal] = useState<FitnessGoalType>(user.fitnessGoal);
  const [level, setLevel] = useState<ExperienceLevel>(user.experienceLevel);
  const [sports, setSports] = useState<SportType[]>(user.preferredSports);
  const [weeklyTargetKm, setWeeklyTargetKm] = useState(String(user.weeklyTargetKm));
  const [isPrivate, setIsPrivate] = useState(user.isPrivateAccount);
  const [locGranted, setLocGranted] = useState(false);

  const totalSteps = 4;

  const toggleSport = (id: SportType) => {
    setSports((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleRequestLocation = async () => {
    const res = await requestLocationPermissions();
    setLocGranted(res.foreground);
    updatePermissions({
      locationGranted: res.foreground,
      backgroundLocationGranted: res.background,
    });
    showToast(
      res.foreground ? 'GPS location enabled!' : 'Permission denied — manual mode available',
      res.foreground ? 'success' : 'warning'
    );
  };

  const finish = () => {
    completeOnboarding({
      heightCm: Number(heightCm) || 175,
      weightKg: Number(weightKg) || 70,
      dob,
      fitnessGoal: goal,
      experienceLevel: level,
      preferredSports: sports.length ? sports : ['run'],
      weeklyTargetKm: Math.max(5, Number(weeklyTargetKm) || 30),
      isPrivateAccount: isPrivate,
      emailVerified: true,
    });
    router.replace('/(tabs)');
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top }}>
      <ScreenHeader
        title="Personalize PaceX"
        subtitle={`Step ${step + 1} of ${totalSteps}`}
        showBack={step > 0}
      />

      {/* Animated progress bar */}
      <View style={{ flexDirection: 'row', gap: 6, paddingHorizontal: 16, marginBottom: 12 }}>
        {Array.from({ length: totalSteps }).map((_, i) => (
          <View
            key={i}
            style={{
              flex: 1,
              height: 4,
              borderRadius: 2,
              backgroundColor: i <= step ? colors.primary : colors.surfaceHighlight,
            }}
          />
        ))}
      </View>

      <ScrollView contentContainerStyle={{ padding: 20, gap: 18 }}>
        {step === 0 ? (
          <Card style={{ gap: 14 }}>
            <Text style={{ color: colors.text, fontSize: 22, fontWeight: '800' }}>
              Athlete Metrics
            </Text>
            <Text style={{ color: colors.textSecondary, fontSize: 14 }}>
              Used locally to calibrate calorie expenditure and training insights.
            </Text>
            <InputField label="Date of Birth" value={dob} onChangeText={setDob} placeholder="YYYY-MM-DD" />
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <InputField
                label="Height (cm)"
                value={heightCm}
                onChangeText={setHeightCm}
                keyboardType="numeric"
                containerStyle={{ flex: 1 }}
              />
              <InputField
                label="Weight (kg)"
                value={weightKg}
                onChangeText={setWeightKg}
                keyboardType="numeric"
                containerStyle={{ flex: 1 }}
              />
            </View>
          </Card>
        ) : step === 1 ? (
          <Card style={{ gap: 14 }}>
            <Text style={{ color: colors.text, fontSize: 22, fontWeight: '800' }}>
              Preferred Sports
            </Text>
            <Text style={{ color: colors.textSecondary, fontSize: 14 }}>
              Choose the activities you want featured across your feed and recording bar.
            </Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {SPORTS.map((sp) => (
                <Chip
                  key={sp.id}
                  label={sp.label}
                  icon={sp.icon}
                  selected={sports.includes(sp.id)}
                  color={sp.color}
                  onPress={() => toggleSport(sp.id)}
                />
              ))}
            </View>
          </Card>
        ) : step === 2 ? (
          <Card style={{ gap: 16 }}>
            <Text style={{ color: colors.text, fontSize: 22, fontWeight: '800' }}>
              Goals & Experience
            </Text>
            <View style={{ gap: 8 }}>
              <Text style={{ color: colors.textSecondary, fontSize: 13, fontWeight: '600' }}>
                Primary Fitness Goal
              </Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {GOALS.map((g) => (
                  <Chip key={g.id} label={g.label} selected={goal === g.id} onPress={() => setGoal(g.id)} />
                ))}
              </View>
            </View>
            <View style={{ gap: 8 }}>
              <Text style={{ color: colors.textSecondary, fontSize: 13, fontWeight: '600' }}>
                Experience Level
              </Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {LEVELS.map((l) => (
                  <Chip key={l.id} label={l.label} selected={level === l.id} onPress={() => setLevel(l.id)} />
                ))}
              </View>
            </View>
            <InputField
              label="Weekly Distance Target (km)"
              value={weeklyTargetKm}
              onChangeText={setWeeklyTargetKm}
              keyboardType="numeric"
            />
          </Card>
        ) : (
          <Card style={{ gap: 14 }}>
            <Text style={{ color: colors.text, fontSize: 22, fontWeight: '800' }}>
              Permissions & Privacy
            </Text>
            <Text style={{ color: colors.textSecondary, fontSize: 14 }}>
              Grant GPS access for outdoor route tracking. You can always record indoor workouts without location.
            </Text>
            <Button
              title={locGranted ? 'GPS Location Enabled' : 'Enable GPS Location'}
              variant={locGranted ? 'accent' : 'secondary'}
              icon={locGranted ? 'checkmark-circle' : 'navigate-outline'}
              fullWidth
              onPress={handleRequestLocation}
            />
            <ToggleRow
              title="Private Account"
              subtitle="Only approved followers can view your activities."
              icon="lock-closed-outline"
              value={isPrivate}
              onValueChange={setIsPrivate}
            />
          </Card>
        )}

        <View style={{ flexDirection: 'row', gap: 12 }}>
          {step > 0 ? (
            <Button
              title="Back"
              variant="secondary"
              style={{ flex: 1 }}
              onPress={() => setStep((s) => s - 1)}
            />
          ) : null}
          <Button
            title={step < totalSteps - 1 ? 'Continue' : 'Start Using PaceX'}
            style={{ flex: 2 }}
            size="lg"
            icon={step < totalSteps - 1 ? 'arrow-forward' : 'rocket-outline'}
            onPress={() => (step < totalSteps - 1 ? setStep((s) => s + 1) : finish())}
          />
        </View>
      </ScrollView>
    </View>
  );
}
