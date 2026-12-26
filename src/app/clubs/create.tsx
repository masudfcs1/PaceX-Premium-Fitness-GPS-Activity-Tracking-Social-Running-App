import React, { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/ThemeContext';
import { useAppStore } from '@/store/useAppStore';
import { Button, Card, Chip, InputField, ScreenHeader, ToggleRow } from '@/components/ui/Primitives';
import { CreateClubValues, createClubSchema } from '@/utils/validation';
import { SportType } from '@/types/models';

export default function CreateClubScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const createClub = useAppStore((s) => s.createClub);
  const [sport, setSport] = useState<SportType>('run');
  const [isPrivate, setIsPrivate] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateClubValues>({
    resolver: zodResolver(createClubSchema),
    defaultValues: { name: '', location: '', description: '' },
  });

  const onSubmit = (data: CreateClubValues) => {
    const id = createClub({ ...data, sport, isPrivate });
    router.replace(`/clubs/${id}`);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top }}>
      <ScreenHeader title="Create Club" subtitle="Start your local sports community" />
      <ScrollView contentContainerStyle={{ padding: 16, gap: 16 }}>
        <Card style={{ gap: 14 }}>
          <Controller
            control={control}
            name="name"
            render={({ field: { onChange, value } }) => (
              <InputField
                label="Club Name"
                placeholder="Midnight Runners SF"
                value={value}
                onChangeText={onChange}
                error={errors.name?.message}
              />
            )}
          />
          <Controller
            control={control}
            name="location"
            render={({ field: { onChange, value } }) => (
              <InputField
                label="City / Region"
                placeholder="San Francisco, CA"
                value={value}
                onChangeText={onChange}
                error={errors.location?.message}
              />
            )}
          />
          <Controller
            control={control}
            name="description"
            render={({ field: { onChange, value } }) => (
              <InputField
                label="Description"
                placeholder="Who is this club for? Weekly meetups, pace groups..."
                multiline
                value={value}
                onChangeText={onChange}
                error={errors.description?.message}
              />
            )}
          />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {(['run', 'trail_run', 'cycle', 'hike', 'swim', 'gym'] as SportType[]).map((sp) => (
              <Chip key={sp} label={sp.replace('_', ' ').toUpperCase()} selected={sport === sp} onPress={() => setSport(sp)} />
            ))}
          </View>
          <ToggleRow
            title="Private Club"
            subtitle="Require admin approval before new members join."
            value={isPrivate}
            onValueChange={setIsPrivate}
          />
        </Card>
        <Button title="Create Club" size="lg" fullWidth onPress={handleSubmit(onSubmit)} />
      </ScrollView>
    </View>
  );
}
