import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/ThemeContext';
import { useAppStore } from '@/store/useAppStore';
import { Badge, Button, Card, ScreenHeader } from '@/components/ui/Primitives';
import { formatRelativeTime } from '@/utils/format';

export default function DevicesScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const devices = useAppStore((s) => s.devices);
  const toggleDevice = useAppStore((s) => s.toggleDeviceConnection);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top }}>
      <ScreenHeader title="Devices & Wearables" subtitle="Heart rate & sensor integrations" />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 44, gap: 14 }}>
        <Card style={{ backgroundColor: colors.infoSoft, borderColor: `${colors.info}44`, gap: 4 }}>
          <Text style={{ color: colors.text, fontSize: 13, fontWeight: '700' }}>
            Honest Telemetry Guarantee
          </Text>
          <Text style={{ color: colors.textSecondary, fontSize: 12, lineHeight: 17 }}>
            PaceX only displays live heart-rate or zone metrics when genuinely streamed from a paired wearable or Health SDK in a native development build.
          </Text>
        </Card>

        {devices.map((dev) => (
          <Card key={dev.id} style={{ gap: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <View
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 14,
                  backgroundColor: dev.connected ? colors.successSoft : colors.surfaceMuted,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Ionicons
                  name={dev.brand === 'ble_hr' ? 'heart-outline' : 'watch-outline'}
                  size={22}
                  color={dev.connected ? colors.success : colors.textSecondary}
                />
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={{ color: colors.text, fontSize: 16, fontWeight: '700' }}>{dev.name}</Text>
                <Text style={{ color: colors.textSecondary, fontSize: 12 }}>{dev.description}</Text>
              </View>
              <Button
                title={dev.connected ? 'Disconnect' : 'Connect'}
                size="sm"
                variant={dev.connected ? 'secondary' : 'primary'}
                onPress={() => toggleDevice(dev.id)}
              />
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
              {dev.capabilities.map((c) => (
                <Badge key={c} label={c} color={dev.connected ? colors.success : colors.textMuted} />
              ))}
              {dev.connected && dev.lastSyncedAt ? (
                <Text style={{ color: colors.textMuted, fontSize: 11, marginLeft: 4 }}>
                  Preview linked {formatRelativeTime(dev.lastSyncedAt)}
                </Text>
              ) : null}
            </View>
          </Card>
        ))}
      </ScrollView>
    </View>
  );
}
