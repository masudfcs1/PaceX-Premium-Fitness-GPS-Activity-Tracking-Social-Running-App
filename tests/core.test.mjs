import assert from 'node:assert/strict';
import test from 'node:test';

// Mirror core pure formulas from src/utils/geo.ts and src/utils/format.ts
const EARTH_RADIUS_M = 6_371_000;
const toRad = (deg) => (deg * Math.PI) / 180;

function haversineMeters(lat1, lng1, lat2, lng2) {
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return EARTH_RADIUS_M * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function validateActivityAntiCheat(sport, distanceMeters, movingTimeSec, maxSpeedMps) {
  if (distanceMeters < 200 || movingTimeSec < 30) return { isSuspicious: false };
  const avgSpeedKph = (distanceMeters / movingTimeSec) * 3.6;
  const maxSpeedKph = maxSpeedMps * 3.6;
  if (['run', 'trail_run', 'indoor_run'].includes(sport)) {
    if (avgSpeedKph > 24.5 || maxSpeedKph > 46) return { isSuspicious: true };
  }
  if (['walk', 'hike'].includes(sport) && avgSpeedKph > 12) return { isSuspicious: true };
  if (['cycle', 'mtb'].includes(sport) && avgSpeedKph > 65) return { isSuspicious: true };
  return { isSuspicious: false };
}

function formatPace(secPerKm, units = 'metric') {
  if (!Number.isFinite(secPerKm) || secPerKm <= 0 || secPerKm > 3600) return '--:--';
  const adjusted = units === 'imperial' ? secPerKm / 0.621371 : secPerKm;
  const mins = Math.floor(adjusted / 60);
  const secs = Math.round(adjusted % 60);
  return `${secs === 60 ? mins + 1 : mins}:${String(secs === 60 ? 0 : secs).padStart(2, '0')}`;
}

test('haversine computes realistic distance between SF landmarks', () => {
  const ferryToCrissy = haversineMeters(37.7955, -122.3937, 37.8044, -122.464);
  assert.ok(ferryToCrissy > 5800 && ferryToCrissy < 6600, `Unexpected distance: ${ferryToCrissy}`);
});

test('anti-cheat flags impossible running speeds and allows realistic runs', () => {
  assert.equal(validateActivityAntiCheat('run', 10000, 2700, 4.5).isSuspicious, false);
  assert.equal(validateActivityAntiCheat('run', 10000, 900, 15).isSuspicious, true);
  assert.equal(validateActivityAntiCheat('cycle', 40000, 4200, 14).isSuspicious, false);
  assert.equal(validateActivityAntiCheat('cycle', 40000, 1500, 30).isSuspicious, true);
});

test('formatPace renders metric and imperial accurately', () => {
  assert.equal(formatPace(300, 'metric'), '5:00');
  assert.equal(formatPace(300, 'imperial'), '8:03');
  assert.equal(formatPace(0, 'metric'), '--:--');
});
