import React, { useState } from 'react';
import { Alert, ScrollView, Share, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/ThemeContext';
import { useAppStore } from '@/store/useAppStore';
import {
  Button,
  Card,
  Chip,
  Divider,
  InputField,
  ScreenHeader,
  ToggleRow,
} from '@/components/ui/Primitives';
import { clearAllLocalData } from '@/services/storage';
import { Visibility } from '@/types/models';

export default function SettingsScreen() {
  const { colors, preference, setPreference } = useTheme();
  const insets = useSafeAreaInsets();
  const user = useAppStore((s) => s.user);
  const settings = useAppStore((s) => s.settings);
  const activities = useAppStore((s) => s.activities);
  const syncQueue = useAppStore((s) => s.syncQueue);
  const updateProfile = useAppStore((s) => s.updateProfile);
  const updateSettings = useAppStore((s) => s.updateSettings);
  const updateNotifPrefs = useAppStore((s) => s.updateNotificationPrefs);
  const addPrivacyZone = useAppStore((s) => s.addPrivacyZone);
  const togglePrivacyZone = useAppStore((s) => s.togglePrivacyZone);
  const processSyncQueue = useAppStore((s) => s.processSyncQueue);
  const logout = useAppStore((s) => s.logout);
  const deleteAccountReset = useAppStore((s) => s.deleteAccountReset);
  const showToast = useAppStore((s) => s.showToast);

  const [name, setName] = useState(user.name);
  const [bio, setBio] = useState(user.bio);
  const [location, setLocation] = useState(user.location);
  const [zoneLabel, setZoneLabel] = useState('');

  const handleExport = async () => {
    const payload = JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        profile: user,
        activitiesCount: activities.filter((a) => a.userId === user.id).length,
        settings,
      },
      null,
      2
    );
    try {
      await Share.share({ message: payload });
    } catch {
      showToast('Export JSON generated', 'success');
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top }}>
      <ScreenHeader title="Settings" subtitle="Account, privacy & preferences" />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 56, gap: 16 }}>
        {/* Profile */}
        <Card style={{ gap: 12 }}>
          <Text style={{ color: colors.text, fontSize: 16, fontWeight: '700' }}>Edit Profile</Text>
          <InputField label="Display Name" value={name} onChangeText={setName} />
          <InputField label="Location" value={location} onChangeText={setLocation} />
          <InputField label="Bio" value={bio} onChangeText={setBio} multiline />
          <Button
            title="Save Profile"
            variant="secondary"
            onPress={() => {
              updateProfile({ name: name.trim() || user.name, location, bio });
              showToast('Profile saved locally', 'success');
            }}
          />
        </Card>

        {/* Appearance & Units */}
        <Card style={{ gap: 12 }}>
          <Text style={{ color: colors.text, fontSize: 16, fontWeight: '700' }}>Appearance & Units</Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {(['dark', 'light', 'system'] as const).map((t) => (
              <Chip
                key={t}
                label={t[0].toUpperCase() + t.slice(1)}
                selected={preference === t}
                onPress={() => setPreference(t)}
              />
            ))}
          </View>
          <Divider />
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Chip
              label="Metric (km / m)"
              selected={settings.units === 'metric'}
              onPress={() => updateSettings({ units: 'metric' })}
            />
            <Chip
              label="Imperial (mi / ft)"
              selected={settings.units === 'imperial'}
              onPress={() => updateSettings({ units: 'imperial' })}
            />
          </View>
          <Divider />
          <Text style={{ color: colors.textSecondary, fontSize: 12, fontWeight: '600' }}>Language</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
            {(['English', 'Español', 'Français', 'Deutsch', '日本語'] as const).map((lng) => (
              <Chip
                key={lng}
                label={lng}
                selected={settings.language === lng}
                onPress={() => updateSettings({ language: lng })}
              />
            ))}
          </ScrollView>
        </Card>

        {/* Recording & Offline Sync */}
        <Card style={{ gap: 4 }}>
          <Text style={{ color: colors.text, fontSize: 16, fontWeight: '700', marginBottom: 4 }}>
            Recording & Offline Sync
          </Text>
          <ToggleRow
            title="Auto-Pause"
            subtitle="Pause timer automatically when movement stops."
            icon="pause-circle-outline"
            value={settings.autoPause}
            onValueChange={(v) => updateSettings({ autoPause: v })}
          />
          <ToggleRow
            title="Voice Announcements"
            subtitle="Audio kilometer split announcements."
            icon="volume-high-outline"
            value={settings.voiceAnnouncements}
            onValueChange={(v) => updateSettings({ voiceAnnouncements: v })}
          />
          <ToggleRow
            title="Keep Screen Awake"
            subtitle="Prevent lock screen during active recording."
            icon="phone-portrait-outline"
            value={settings.keepScreenAwake}
            onValueChange={(v) => updateSettings({ keepScreenAwake: v })}
          />
          <ToggleRow
            title="Simulate Offline Mode"
            subtitle={`Queue new activities locally (${syncQueue.length} pending).`}
            icon="cloud-offline-outline"
            value={settings.offlineModeSimulated}
            onValueChange={(v) => updateSettings({ offlineModeSimulated: v })}
          />
          {syncQueue.length > 0 ? (
            <Button
              title={`Sync ${syncQueue.length} Queued Item(s)`}
              size="sm"
              onPress={processSyncQueue}
            />
          ) : null}
        </Card>

        {/* Privacy Controls */}
        <Card style={{ gap: 12 }}>
          <Text style={{ color: colors.text, fontSize: 16, fontWeight: '700' }}>Privacy & GPS Zones</Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {(['public', 'followers', 'private'] as Visibility[]).map((v) => (
              <Chip
                key={v}
                label={v[0].toUpperCase() + v.slice(1)}
                selected={settings.defaultVisibility === v}
                onPress={() => updateSettings({ defaultVisibility: v })}
              />
            ))}
          </View>
          <ToggleRow
            title="Hide Start & End Coordinates"
            subtitle="Obscure first/last 250 m on shared maps."
            value={settings.hideStartEndLocation}
            onValueChange={(v) => updateSettings({ hideStartEndLocation: v })}
          />
          {settings.privacyZones.map((pz) => (
            <ToggleRow
              key={pz.id}
              title={pz.label}
              subtitle={`${pz.radiusMeters} m privacy buffer`}
              value={pz.enabled}
              onValueChange={() => togglePrivacyZone(pz.id)}
            />
          ))}
          <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
            <InputField
              placeholder="Add zone (e.g. Office)"
              value={zoneLabel}
              onChangeText={setZoneLabel}
              containerStyle={{ flex: 1 }}
            />
            <Button
              title="Add"
              size="sm"
              onPress={() => {
                if (!zoneLabel.trim()) return;
                addPrivacyZone(zoneLabel.trim(), 300);
                setZoneLabel('');
              }}
            />
          </View>
        </Card>

        {/* Notifications */}
        <Card style={{ gap: 2 }}>
          <Text style={{ color: colors.text, fontSize: 16, fontWeight: '700', marginBottom: 4 }}>
            Notifications
          </Text>
          <ToggleRow title="Likes & Applause" value={settings.notifications.likes} onValueChange={(v) => updateNotifPrefs({ likes: v })} />
          <ToggleRow title="Comments & Replies" value={settings.notifications.comments} onValueChange={(v) => updateNotifPrefs({ comments: v })} />
          <ToggleRow title="New Followers" value={settings.notifications.followers} onValueChange={(v) => updateNotifPrefs({ followers: v })} />
          <ToggleRow title="Challenge Progress" value={settings.notifications.challenges} onValueChange={(v) => updateNotifPrefs({ challenges: v })} />
          <ToggleRow title="Club Updates" value={settings.notifications.clubs} onValueChange={(v) => updateNotifPrefs({ clubs: v })} />
          <ToggleRow title="Weekly Summary" value={settings.notifications.weeklySummary} onValueChange={(v) => updateNotifPrefs({ weeklySummary: v })} />
        </Card>

        {/* Data & Account */}
        <Card style={{ gap: 10 }}>
          <Text style={{ color: colors.text, fontSize: 16, fontWeight: '700' }}>Data & Account</Text>
          <Button title="Export Personal Data (JSON)" variant="secondary" icon="download-outline" onPress={handleExport} />
          <Button title="Manage Subscription" variant="secondary" icon="card-outline" onPress={() => router.push('/subscription')} />
          <Button
            title="Log Out"
            variant="ghost"
            icon="log-out-outline"
            onPress={() => {
              logout();
              router.replace('/(auth)/welcome');
            }}
          />
          <Button
            title="Reset & Delete Local Account"
            variant="danger"
            icon="trash-outline"
            onPress={() => {
              Alert.alert('Delete Local Account', 'This clears all locally stored activities and preferences.', [
                { text: 'Cancel', style: 'cancel' },
                {
                  text: 'Reset Everything',
                  style: 'destructive',
                  onPress: async () => {
                    await clearAllLocalData();
                    deleteAccountReset();
                    router.replace('/(auth)/welcome');
                  },
                },
              ]);
            }}
          />
        </Card>
      </ScrollView>
    </View>
  );
}
