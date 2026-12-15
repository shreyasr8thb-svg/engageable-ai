import type { RealtimeChannel } from '@supabase/supabase-js';
import { getSupabaseClient, isSupabaseClientConfigured } from './supabase';
import type { UserProfile, UserRole } from '../types/collab';

/**
 * Supabase Authentication, Private Signed-URL Media Storage & Realtime Layer.
 * Uses anon/publishable client only; never exposes service_role key.
 */

export async function supabaseSignUpWithRole(params: {
  email: string;
  password: string;
  fullName: string;
  role: UserRole;
  specialization?: string;
  clinicName?: string;
}): Promise<{ user: UserProfile; needsEmailConfirm: boolean }> {
  const sb = getSupabaseClient();
  if (!sb) throw new Error('Supabase client is not configured in environment.');

  const { data, error } = await sb.auth.signUp({
    email: params.email,
    password: params.password,
    options: {
      data: {
        full_name: params.fullName,
        role: params.role,
      },
    },
  });
  if (error) throw new Error(error.message);
  if (!data.user) throw new Error('Account creation failed.');

  const needsEmailConfirm = !data.session;

  if (data.session && params.role === 'therapist' && (params.specialization || params.clinicName)) {
    await sb
      .from('therapist_profiles')
      .update({
        specialization: params.specialization || 'Behavioral & Developmental Therapy',
        clinic_name: params.clinicName || 'EngageAble Collaborative Center',
      })
      .eq('id', data.user.id);
  }

  return {
    user: {
      id: data.user.id,
      email: data.user.email || params.email,
      full_name: params.fullName,
      role: params.role,
      preferred_language: 'en',
    },
    needsEmailConfirm,
  };
}

export async function supabaseSignIn(email: string, password: string): Promise<UserProfile> {
  const sb = getSupabaseClient();
  if (!sb) throw new Error('Supabase client is not configured.');

  const { data, error } = await sb.auth.signInWithPassword({ email, password });
  if (error) throw new Error(error.message);
  if (!data.user) throw new Error('Sign in failed.');

  const { data: profileRow, error: profErr } = await sb
    .from('profiles')
    .select('id, email, full_name, role, phone, preferred_language, avatar_url')
    .eq('id', data.user.id)
    .single();

  if (profErr || !profileRow) {
    const metaRole = data.user.user_metadata?.role === 'therapist' ? 'therapist' : 'parent';
    return {
      id: data.user.id,
      email: data.user.email || email,
      full_name: data.user.user_metadata?.full_name || email.split('@')[0],
      role: metaRole,
      preferred_language: 'en',
    };
  }

  return profileRow as UserProfile;
}

export async function supabaseForgotPassword(email: string): Promise<void> {
  const sb = getSupabaseClient();
  if (!sb) throw new Error('Supabase client is not configured.');
  const { error } = await sb.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/login`,
  });
  if (error) throw new Error(error.message);
}

export async function supabaseSignOut(): Promise<void> {
  const sb = getSupabaseClient();
  if (!sb) return;
  await sb.auth.signOut();
}

export async function uploadPrivateMedia(params: {
  bucket: 'observation-media' | 'child-avatars' | 'message-media' | 'session-reports';
  childId: string;
  file: File;
}): Promise<{ path: string; signedUrl: string }> {
  const sb = getSupabaseClient();
  if (!sb) {
    // Offline/Demo local fallback uses ephemeral in-browser ObjectURL (never public cloud)
    return {
      path: `local-demo/${params.childId}/${Date.now()}_${params.file.name}`,
      signedUrl: URL.createObjectURL(params.file),
    };
  }

  const safeName = params.file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const storagePath = `${params.childId}/${Date.now()}_${safeName}`;
  const { error: uploadErr } = await sb.storage.from(params.bucket).upload(storagePath, params.file, {
    upsert: true,
  });
  if (uploadErr) throw new Error(uploadErr.message);

  const { data: signedData } = await sb.storage.from(params.bucket).createSignedUrl(storagePath, 60 * 15);
  return {
    path: storagePath,
    signedUrl: signedData?.signedUrl || '',
  };
}

export async function getSignedMediaUrl(
  bucket: string,
  storagePath: string
): Promise<string | null> {
  const sb = getSupabaseClient();
  if (!sb || !storagePath || storagePath.startsWith('local-demo/')) return null;
  const { data, error } = await sb.storage.from(bucket).createSignedUrl(storagePath, 60 * 15);
  if (error || !data?.signedUrl) return null;
  return data.signedUrl;
}

export function createTherapyRoomRealtimeChannel(
  roomCode: string,
  onBroadcast: (event: string, payload: any) => void
): RealtimeChannel | null {
  if (!isSupabaseClientConfigured()) return null;
  const sb = getSupabaseClient();
  if (!sb) return null;

  const channel = sb
    .channel(`therapy_room_${roomCode}`)
    .on('broadcast', { event: 'session_sync' }, ({ payload }) => onBroadcast('session_sync', payload))
    .on('broadcast', { event: 'webrtc_signal' }, ({ payload }) => onBroadcast('webrtc_signal', payload))
    .subscribe();

  return channel;
}
