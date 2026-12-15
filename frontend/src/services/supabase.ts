import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

let client: SupabaseClient | null = null;

export function isSupabaseClientConfigured(): boolean {
  return Boolean(supabaseUrl && supabaseAnonKey);
}

export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseClientConfigured()) return null;
  if (!client) {
    client = createClient(supabaseUrl, supabaseAnonKey);
  }
  return client;
}

/**
 * Persist CalmStep session & interaction events to Supabase when configured,
 * with automatic localStorage + backend fallback so live demos never stall offline.
 */
export async function persistCalmStepSession(sessionData: {
  id: string;
  participant_id: string;
  status: string;
  adaptation_mode: string;
  sustained_engagement_sec: number;
  independent_count: number;
  cue_count: number;
  prompt_count: number;
  reset_recoveries: number;
  avg_interest_score: number;
  is_demo: boolean;
}) {
  try {
    localStorage.setItem(`calmstep_session_${sessionData.id}`, JSON.stringify(sessionData));
  } catch {
    // ignore storage quota errors
  }

  const sb = getSupabaseClient();
  if (!sb) return { synced: false, target: 'local_fallback' };
  try {
    const { error } = await sb.from('calmstep_sessions').upsert(sessionData, { onConflict: 'id' });
    if (error) return { synced: false, target: 'local_fallback', error: error.message };
    return { synced: true, target: 'supabase' };
  } catch {
    return { synced: false, target: 'local_fallback' };
  }
}

export async function persistCalmStepEvent(eventData: {
  id: string;
  session_id: string;
  activity_id: string;
  activity_title: string;
  category: string;
  response_tier: string;
  adaptation_mode: string;
  interest_score: number;
  learning_curve_score: number;
  duration_sec: number;
  created_at: string;
}) {
  try {
    const existing = JSON.parse(localStorage.getItem(`calmstep_events_${eventData.session_id}`) || '[]');
    existing.push(eventData);
    localStorage.setItem(`calmstep_events_${eventData.session_id}`, JSON.stringify(existing));
  } catch {
    // ignore
  }

  const sb = getSupabaseClient();
  if (!sb) return { synced: false, target: 'local_fallback' };
  try {
    const { error } = await sb.from('calmstep_events').insert(eventData);
    if (error) return { synced: false, target: 'local_fallback', error: error.message };
    return { synced: true, target: 'supabase' };
  } catch {
    return { synced: false, target: 'local_fallback' };
  }
}
