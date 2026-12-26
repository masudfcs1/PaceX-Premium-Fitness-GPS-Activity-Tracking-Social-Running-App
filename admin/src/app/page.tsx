'use client';

import React, { useState } from 'react';

type AdminTab = 'overview' | 'users' | 'activities' | 'community' | 'subscriptions' | 'system';

interface AdminUser {
  id: string;
  name: string;
  handle: string;
  email: string;
  city: string;
  plan: 'Free' | 'Pro';
  status: 'Active' | 'Suspended' | 'Verified';
  distanceKm: number;
  activities: number;
}

interface AdminActivity {
  id: string;
  athlete: string;
  title: string;
  sport: string;
  distanceKm: number;
  avgSpeedKph: number;
  flagged: boolean;
  reason?: string;
  status: 'Approved' | 'Review' | 'Removed';
}

const INITIAL_USERS: AdminUser[] = [
  { id: 'u1', name: 'Alex Morgan', handle: 'alexmorgan', email: 'alex@pacex.app', city: 'San Francisco', plan: 'Free', status: 'Verified', distanceKm: 62.3, activities: 5 },
  { id: 'u2', name: 'Maya Chen', handle: 'mayaruns', email: 'maya@example.com', city: 'Sausalito', plan: 'Pro', status: 'Verified', distanceKm: 4120, activities: 428 },
  { id: 'u3', name: 'Liam O’Connor', handle: 'liamrides', email: 'liam@example.com', city: 'Pacifica', plan: 'Pro', status: 'Active', distanceKm: 9850, activities: 312 },
  { id: 'u4', name: 'Noah Tanaka', handle: 'noahtrail', email: 'noah@example.com', city: 'Tokyo', plan: 'Pro', status: 'Verified', distanceKm: 5640, activities: 512 },
  { id: 'u5', name: 'Elena Alvarez', handle: 'elenaswims', email: 'elena@example.com', city: 'San Francisco', plan: 'Free', status: 'Active', distanceKm: 2890, activities: 255 },
];

const INITIAL_ACTIVITIES: AdminActivity[] = [
  { id: 'act_1', athlete: 'Alex Morgan', title: 'Golden Hour Embarcadero Tempo', sport: 'Run', distanceKm: 10.4, avgSpeedKph: 13.0, flagged: false, status: 'Approved' },
  { id: 'act_2', athlete: 'Maya Chen', title: 'Marin Headlands Ridge Loop', sport: 'Trail Run', distanceKm: 16.2, avgSpeedKph: 11.0, flagged: false, status: 'Approved' },
  { id: 'act_99', athlete: 'Flagged Tester', title: 'Morning City Jog', sport: 'Run', distanceKm: 10.0, avgSpeedKph: 36.2, flagged: true, reason: 'GPS spike > 24.5 km/h running threshold', status: 'Review' },
];

const AUDIT_LOGS = [
  { id: 'l1', time: '2m ago', actor: 'System Anti-Cheat', action: 'Flagged act_99 for speed anomaly (36.2 km/h)' },
  { id: 'l2', time: '1h ago', actor: 'admin@pacex.app', action: 'Promoted route "Hawk Hill Loop" to Featured' },
  { id: 'l3', time: '4h ago', actor: 'admin@pacex.app', action: 'Published December 120K Run Challenge banner' },
];

const TABS: Array<{ id: AdminTab; label: string }> = [
  { id: 'overview', label: 'Overview' },
  { id: 'users', label: 'Users' },
  { id: 'activities', label: 'Activities & Anti-Cheat' },
  { id: 'community', label: 'Clubs & Challenges' },
  { id: 'subscriptions', label: 'Subscriptions' },
  { id: 'system', label: 'System & Audit' },
];

export default function PaceXAdminPage() {
  const [tab, setTab] = useState<AdminTab>('overview');
  const [users, setUsers] = useState<AdminUser[]>(INITIAL_USERS);
  const [acts, setActs] = useState<AdminActivity[]>(INITIAL_ACTIVITIES);
  const [search, setSearch] = useState('');

  const filteredUsers = users.filter(
    (u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.handle.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
  );

  const updateUserStatus = (id: string, status: AdminUser['status']) =>
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, status } : u)));

  const updateActStatus = (id: string, status: AdminActivity['status']) =>
    setActs((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));

  return (
    <div className="min-h-screen flex bg-[#090A0D] text-[#F5F7FA]">
      {/* Sidebar */}
      <aside className="w-64 shrink-0 border-r border-white/10 bg-[#0D0F15] p-5 flex flex-col gap-6">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#FF7A3D] to-[#FF4500] flex items-center justify-center font-black text-white">
            PX
          </div>
          <div>
            <div className="font-extrabold tracking-tight text-lg">
              Pace<span className="text-[#FF5A1F]">X</span> Admin
            </div>
            <div className="text-[11px] text-slate-400">Local Operations Preview</div>
          </div>
        </div>

        <nav className="flex flex-col gap-1.5">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`text-left px-3.5 py-2.5 rounded-xl text-sm font-semibold transition ${
                tab === t.id
                  ? 'bg-[#FF5A1F]/15 text-[#FF5A1F] border border-[#FF5A1F]/30'
                  : 'text-slate-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>

        <div className="mt-auto rounded-xl border border-white/10 bg-[#13161F] p-3 text-xs text-slate-400">
          RBAC Role: <span className="text-[#B6F500] font-bold">Super Admin</span>
          <div className="mt-1">Mode: Local dataset (no backend connected)</div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-y-auto space-y-6">
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight">
              {TABS.find((t) => t.id === tab)?.label}
            </h1>
            <p className="text-sm text-slate-400">
              Monitor athletes, GPS integrity, community events, and PaceX Pro entitlements.
            </p>
          </div>
          <span className="px-3 py-1 rounded-full bg-[#B6F500]/15 text-[#B6F500] text-xs font-bold">
            Anti-Cheat Engine Online
          </span>
        </header>

        {tab === 'overview' && (
          <>
            <section className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Kpi title="Total Athletes" value="48,290" note="+12.4% MoM" />
              <Kpi title="Daily Active Users" value="14,180" note="68% stickiness" />
              <Kpi title="Activities Recorded" value="1.42M" note="34.8K today" />
              <Kpi title="MRR (PaceX Pro)" value="$42,810" note="5,120 subscribers" />
            </section>
            <section className="rounded-2xl border border-white/10 bg-[#13161F] p-6">
              <h2 className="font-bold text-base mb-4">Weekly Activity Volume (k km)</h2>
              <div className="h-44 flex items-end gap-4 border-b border-white/10 pb-2">
                {[42, 58, 51, 66, 74, 92, 84].map((v, i) => (
                  <div key={i} className="flex-1 flex flex-col items-center gap-2">
                    <span className="text-xs font-bold text-slate-300">{v}</span>
                    <div
                      className="w-full max-w-[44px] rounded-t-lg bg-gradient-to-t from-[#FF5A1F] to-[#FF9457]"
                      style={{ height: `${v * 1.4}px` }}
                    />
                  </div>
                ))}
              </div>
              <div className="flex justify-between text-xs text-slate-400 mt-2 px-2">
                {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
                  <span key={d}>{d}</span>
                ))}
              </div>
            </section>
          </>
        )}

        {tab === 'users' && (
          <section className="rounded-2xl border border-white/10 bg-[#13161F] p-6 space-y-4">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search users by name, handle, or email..."
              className="w-full max-w-md rounded-xl bg-[#090A0D] border border-white/10 px-4 py-2.5 text-sm outline-none focus:border-[#FF5A1F]"
            />
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs uppercase text-slate-400 border-b border-white/10">
                  <tr>
                    <th className="py-3">Athlete</th>
                    <th>City</th>
                    <th>Plan</th>
                    <th>Distance</th>
                    <th>Status</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filteredUsers.map((u) => (
                    <tr key={u.id}>
                      <td className="py-3 font-semibold">
                        {u.name} <span className="text-slate-400 font-normal">@{u.handle}</span>
                      </td>
                      <td className="text-slate-300">{u.city}</td>
                      <td>
                        <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${u.plan === 'Pro' ? 'bg-[#B6F500]/15 text-[#B6F500]' : 'bg-white/10 text-slate-300'}`}>
                          {u.plan}
                        </span>
                      </td>
                      <td className="tabular-nums">{u.distanceKm.toLocaleString()} km</td>
                      <td>{u.status}</td>
                      <td className="text-right space-x-2">
                        <button
                          onClick={() => updateUserStatus(u.id, 'Verified')}
                          className="px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-400 text-xs font-bold"
                        >
                          Verify
                        </button>
                        <button
                          onClick={() => updateUserStatus(u.id, 'Suspended')}
                          className="px-2.5 py-1 rounded-lg bg-rose-500/15 text-rose-400 text-xs font-bold"
                        >
                          Suspend
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {tab === 'activities' && (
          <section className="rounded-2xl border border-white/10 bg-[#13161F] p-6 space-y-3">
            {acts.map((a) => (
              <div
                key={a.id}
                className={`rounded-xl border p-4 flex items-center justify-between gap-4 ${
                  a.flagged && a.status === 'Review'
                    ? 'border-rose-500/50 bg-rose-500/10'
                    : 'border-white/10 bg-[#0D0F15]'
                }`}
              >
                <div>
                  <div className="font-bold">
                    {a.title} <span className="text-slate-400 font-normal">· {a.athlete} ({a.sport})</span>
                  </div>
                  <div className="text-xs text-slate-400 mt-1">
                    {a.distanceKm} km · {a.avgSpeedKph} km/h avg · Status: <span className="text-white font-semibold">{a.status}</span>
                  </div>
                  {a.reason ? <div className="text-xs text-rose-300 mt-1">⚠ {a.reason}</div> : null}
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => updateActStatus(a.id, 'Approved')}
                    className="px-3 py-1.5 rounded-lg bg-emerald-500/15 text-emerald-400 text-xs font-bold"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => updateActStatus(a.id, 'Removed')}
                    className="px-3 py-1.5 rounded-lg bg-rose-500/15 text-rose-400 text-xs font-bold"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </section>
        )}

        {tab === 'community' && (
          <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-white/10 bg-[#13161F] p-5 space-y-2">
              <div className="font-bold">Featured Clubs</div>
              <div className="text-sm text-slate-300">Ember Dawn Track Club · 1,482 members</div>
              <div className="text-sm text-slate-300">Pacific Velo Collective · 936 members</div>
              <div className="text-sm text-slate-300">Alpine Summit Seekers · 2,310 members</div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#13161F] p-5 space-y-2">
              <div className="font-bold">Active Challenges</div>
              <div className="text-sm text-slate-300">December 120K Run Challenge · 28,410 joined</div>
              <div className="text-sm text-slate-300">Climb 2,500m Vertical · 11,240 joined</div>
              <div className="text-sm text-slate-300">Winter Cycling 250K · 15,820 joined</div>
            </div>
          </section>
        )}

        {tab === 'subscriptions' && (
          <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Kpi title="Annual Pro ($59.99/yr)" value="3,410" note="66.6% of paid base" />
            <Kpi title="Monthly Pro ($8.99/mo)" value="1,710" note="33.4% of paid base" />
            <Kpi title="Refund Rate (30d)" value="0.42%" note="Below 1.5% SLA target" />
          </section>
        )}

        {tab === 'system' && (
          <section className="rounded-2xl border border-white/10 bg-[#13161F] p-6 space-y-3">
            <h2 className="font-bold">Audit Logs</h2>
            {AUDIT_LOGS.map((log) => (
              <div key={log.id} className="flex justify-between text-sm border-b border-white/5 pb-2">
                <span>
                  <span className="text-[#FF5A1F] font-semibold">{log.actor}</span> — {log.action}
                </span>
                <span className="text-slate-400 text-xs">{log.time}</span>
              </div>
            ))}
          </section>
        )}
      </main>
    </div>
  );
}

function Kpi({ title, value, note }: { title: string; value: string; note: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-[#13161F] p-5 space-y-1">
      <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">{title}</div>
      <div className="text-3xl font-black tracking-tight">{value}</div>
      <div className="text-xs font-semibold text-[#B6F500]">{note}</div>
    </div>
  );
}
