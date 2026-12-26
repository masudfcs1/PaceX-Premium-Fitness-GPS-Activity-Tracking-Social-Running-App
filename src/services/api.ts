import { Activity, UserProfile } from '@/types/models';

/**
 * Backend-ready API client abstraction.
 * Currently running in local-first mode with zero required backend server.
 * Set EXPO_PUBLIC_API_URL to wire real REST endpoints later without modifying screens.
 */
const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? '';

export interface ApiResponse<T> {
  ok: boolean;
  data?: T;
  error?: string;
  offlineFallback?: boolean;
}

class PaceXApiClient {
  private token: string | null = null;

  setAuthToken(token: string | null) {
    this.token = token;
  }

  get isConfigured(): boolean {
    return API_BASE_URL.length > 0;
  }

  async syncActivity(activity: Activity): Promise<ApiResponse<{ id: string }>> {
    if (!this.isConfigured) {
      // Simulate clean local-first persistence ack
      return { ok: true, data: { id: activity.id }, offlineFallback: true };
    }
    try {
      const res = await fetch(`${API_BASE_URL}/v1/activities`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(this.token ? { Authorization: `Bearer ${this.token}` } : {}),
        },
        body: JSON.stringify(activity),
      });
      if (!res.ok) return { ok: false, error: `HTTP ${res.status}` };
      const json = (await res.json()) as { id: string };
      return { ok: true, data: json };
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : 'Network error',
      };
    }
  }

  async syncProfile(profile: UserProfile): Promise<ApiResponse<UserProfile>> {
    if (!this.isConfigured) {
      return { ok: true, data: profile, offlineFallback: true };
    }
    try {
      const res = await fetch(`${API_BASE_URL}/v1/me`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...(this.token ? { Authorization: `Bearer ${this.token}` } : {}),
        },
        body: JSON.stringify(profile),
      });
      if (!res.ok) return { ok: false, error: `HTTP ${res.status}` };
      return { ok: true, data: (await res.json()) as UserProfile };
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : 'Network error',
      };
    }
  }
}

export const apiClient = new PaceXApiClient();
