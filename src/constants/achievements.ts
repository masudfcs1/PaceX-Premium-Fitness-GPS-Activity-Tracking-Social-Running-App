import { Achievement, Activity } from '@/types/models';

export function computeAchievements(activities: Activity[], currentUserId: string): Achievement[] {
  const mine = activities.filter((a) => a.userId === currentUserId);
  const totalKm = mine.reduce((acc, a) => acc + a.distanceMeters / 1000, 0);
  const maxDistKm = mine.reduce((m, a) => Math.max(m, a.distanceMeters / 1000), 0);
  const maxElev = mine.reduce((m, a) => Math.max(m, a.elevationGainMeters), 0);
  const runActivities = mine.filter((a) => ['run', 'trail_run', 'indoor_run'].includes(a.sport));

  // Fastest estimated 1K/5K/10K from recorded runs
  const fastest1k = runActivities.reduce((best, a) => {
    if (a.distanceMeters < 1000 || a.bestPaceSecPerKm <= 0) return best;
    return best === 0 ? a.bestPaceSecPerKm : Math.min(best, a.bestPaceSecPerKm);
  }, 0);

  const fastest5k = runActivities.reduce((best, a) => {
    if (a.distanceMeters < 5000 || a.avgPaceSecPerKm <= 0) return best;
    const est = a.avgPaceSecPerKm * 5;
    return best === 0 ? est : Math.min(best, est);
  }, 0);

  const fastest10k = runActivities.reduce((best, a) => {
    if (a.distanceMeters < 10000 || a.avgPaceSecPerKm <= 0) return best;
    const est = a.avgPaceSecPerKm * 10;
    return best === 0 ? est : Math.min(best, est);
  }, 0);

  // Streak calculation by unique calendar days
  const uniqueDays = new Set(
    mine.map((a) => {
      const d = new Date(a.startedAt);
      return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
    })
  );
  let streak = 0;
  const cursor = new Date();
  for (let i = 0; i < 60; i++) {
    const key = `${cursor.getFullYear()}-${cursor.getMonth()}-${cursor.getDate()}`;
    if (uniqueDays.has(key)) {
      streak++;
    } else if (i > 0) {
      break;
    }
    cursor.setDate(cursor.getDate() - 1);
  }

  const now = Date.now();
  return [
    {
      id: 'first_5k',
      title: 'First 5K',
      description: 'Complete a single activity of at least 5 km.',
      category: 'milestone',
      target: 5,
      current: Math.min(5, Number(maxDistKm.toFixed(1))),
      unit: 'km',
      color: '#FF5A1F',
      icon: 'flag',
      unlockedAt: maxDistKm >= 5 ? now - 86400_000 * 6 : undefined,
    },
    {
      id: 'first_10k',
      title: 'First 10K',
      description: 'Push past double digits in one continuous effort.',
      category: 'milestone',
      target: 10,
      current: Math.min(10, Number(maxDistKm.toFixed(1))),
      unit: 'km',
      color: '#F97316',
      icon: 'ribbon',
      unlockedAt: maxDistKm >= 10 ? now - 86400_000 * 3 : undefined,
    },
    {
      id: 'first_21k',
      title: 'Half Marathon',
      description: 'Cover 21.1 km in a single recorded session.',
      category: 'milestone',
      target: 21.1,
      current: Math.min(21.1, Number(maxDistKm.toFixed(1))),
      unit: 'km',
      color: '#38BDF8',
      icon: 'medal',
      unlockedAt: maxDistKm >= 21.1 ? now : undefined,
    },
    {
      id: 'first_42k',
      title: 'Marathon Finisher',
      description: 'Conquer the iconic 42.2 km distance.',
      category: 'milestone',
      target: 42.2,
      current: Math.min(42.2, Number(maxDistKm.toFixed(1))),
      unit: 'km',
      color: '#A855F7',
      icon: 'trophy',
      unlockedAt: maxDistKm >= 42.2 ? now : undefined,
    },
    {
      id: 'total_100k',
      title: '100 KM Club',
      description: 'Log 100 cumulative kilometers across all sports.',
      category: 'distance',
      target: 100,
      current: Math.min(100, Number(totalKm.toFixed(1))),
      unit: 'km',
      color: '#B6F500',
      icon: 'flame',
      unlockedAt: totalKm >= 100 ? now : undefined,
    },
    {
      id: 'total_500k',
      title: '500 KM Voyager',
      description: 'Accumulate 500 km of tracked movement.',
      category: 'distance',
      target: 500,
      current: Math.min(500, Number(totalKm.toFixed(1))),
      unit: 'km',
      color: '#22C55E',
      icon: 'planet',
      unlockedAt: totalKm >= 500 ? now : undefined,
    },
    {
      id: 'total_1000k',
      title: '1,000 KM Legend',
      description: 'Hit four figures in lifetime tracked distance.',
      category: 'distance',
      target: 1000,
      current: Math.min(1000, Number(totalKm.toFixed(1))),
      unit: 'km',
      color: '#F59E0B',
      icon: 'star',
      unlockedAt: totalKm >= 1000 ? now : undefined,
    },
    {
      id: 'streak_7',
      title: '7-Day Streak',
      description: 'Record an activity every day for a full week.',
      category: 'streak',
      target: 7,
      current: Math.min(7, streak),
      unit: 'days',
      color: '#FF5A1F',
      icon: 'flash',
      unlockedAt: streak >= 7 ? now : undefined,
    },
    {
      id: 'streak_30',
      title: '30-Day Iron Will',
      description: 'Stay active for 30 consecutive days.',
      category: 'streak',
      target: 30,
      current: Math.min(30, streak),
      unit: 'days',
      color: '#EF4444',
      icon: 'bonfire',
      unlockedAt: streak >= 30 ? now : undefined,
    },
    {
      id: 'fast_1k',
      title: 'Speedster 1K',
      description: 'Clock a sub-4:30 fastest kilometer split.',
      category: 'speed',
      target: 270,
      current: fastest1k > 0 ? Math.min(270, Math.round(fastest1k)) : 0,
      unit: 's',
      color: '#06B6D4',
      icon: 'speedometer',
      unlockedAt: fastest1k > 0 && fastest1k <= 270 ? now : undefined,
    },
    {
      id: 'fast_5k',
      title: 'Sub-25 5K',
      description: 'Complete a 5K at under 25 minutes.',
      category: 'speed',
      target: 1500,
      current: fastest5k > 0 ? Math.round(fastest5k) : 0,
      unit: 's',
      color: '#38BDF8',
      icon: 'stopwatch',
      unlockedAt: fastest5k > 0 && fastest5k <= 1500 ? now : undefined,
    },
    {
      id: 'fast_10k',
      title: 'Sub-52 10K',
      description: 'Hold strong pace through 10 km under 52 min.',
      category: 'speed',
      target: 3120,
      current: fastest10k > 0 ? Math.round(fastest10k) : 0,
      unit: 's',
      color: '#A855F7',
      icon: 'rocket',
      unlockedAt: fastest10k > 0 && fastest10k <= 3120 ? now : undefined,
    },
    {
      id: 'elev_500',
      title: 'Peak Climber',
      description: 'Gain 500 m of elevation in a single outing.',
      category: 'elevation',
      target: 500,
      current: Math.min(500, maxElev),
      unit: 'm',
      color: '#A3E635',
      icon: 'trending-up',
      unlockedAt: maxElev >= 500 ? now : undefined,
    },
  ];
}

export function computePersonalRecords(activities: Activity[], currentUserId: string) {
  const mine = activities.filter((a) => a.userId === currentUserId);
  const runs = mine.filter((a) => ['run', 'trail_run', 'indoor_run'].includes(a.sport));
  const longest = mine.reduce((best, a) => (a.distanceMeters > best ? a.distanceMeters : best), 0);
  const highestElev = mine.reduce((best, a) => (a.elevationGainMeters > best ? a.elevationGainMeters : best), 0);
  const fastestPace = runs.reduce((best, a) => {
    if (a.bestPaceSecPerKm <= 0) return best;
    return best === 0 ? a.bestPaceSecPerKm : Math.min(best, a.bestPaceSecPerKm);
  }, 0);
  const best5k = runs.reduce((best, a) => {
    if (a.distanceMeters < 5000 || a.avgPaceSecPerKm <= 0) return best;
    const t = a.avgPaceSecPerKm * 5;
    return best === 0 ? t : Math.min(best, t);
  }, 0);
  const best10k = runs.reduce((best, a) => {
    if (a.distanceMeters < 10000 || a.avgPaceSecPerKm <= 0) return best;
    const t = a.avgPaceSecPerKm * 10;
    return best === 0 ? t : Math.min(best, t);
  }, 0);
  const maxSpeed = mine.reduce((best, a) => Math.max(best, a.maxSpeedMps), 0);

  return {
    longestDistanceMeters: longest,
    highestElevationMeters: highestElev,
    fastest1kSec: fastestPace,
    best5kSec: best5k,
    best10kSec: best10k,
    maxSpeedMps: maxSpeed,
  };
}
