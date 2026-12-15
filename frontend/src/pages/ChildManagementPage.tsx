import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Download, Play, Plus, Search, ShieldCheck, Trash2, User } from 'lucide-react';
import { TherapistLayout } from '../layouts/TherapistLayout';
import { api } from '../services/api';
import type { ChildProfile, LanguageCode } from '../types';

const INTEREST_OPTIONS = ['animals', 'cars', 'trains', 'space', 'sports', 'nature', 'music', 'toys', 'cartoon_characters'];
const OBJECTIVE_OPTIONS = [
  'emotion_recognition',
  'social_understanding',
  'communication',
  'daily_routine_sequencing',
  'colour_recognition',
  'shape_recognition',
  'object_identification',
  'memory_practice',
  'attention_support',
];

export const ChildManagementPage: React.FC = () => {
  const [children, setChildren] = useState<ChildProfile[]>([]);
  const [search, setSearch] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({
    display_name: '',
    participant_id: '',
    age_range: '6-8 years',
    preferred_language: 'en' as LanguageCode,
    communication_method: 'touch_and_voice',
    interests: ['animals'],
    favourite_animals: 'puppy',
    favourite_colours: 'blue',
    favourite_objects: 'blocks',
    learning_objectives: ['emotion_recognition'],
    min_difficulty: 1,
    max_difficulty: 3,
    guardian_consent_status: 'verified',
    therapist_notes: '',
  });
  const navigate = useNavigate();

  const load = () => {
    api.getChildren().then(setChildren).catch(() => {});
  };
  useEffect(load, []);

  const toggleItem = (arr: string[], val: string) =>
    arr.includes(val) ? arr.filter((x) => x !== val) : [...arr, val];

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const created = await api.createChild({
      display_name: form.display_name,
      participant_id: form.participant_id || undefined,
      age_range: form.age_range,
      preferred_language: form.preferred_language,
      communication_method: form.communication_method,
      interests: form.interests,
      favourite_animals: form.favourite_animals.split(',').map((s) => s.trim()).filter(Boolean),
      favourite_colours: form.favourite_colours.split(',').map((s) => s.trim()).filter(Boolean),
      favourite_objects: form.favourite_objects.split(',').map((s) => s.trim()).filter(Boolean),
      learning_objectives: form.learning_objectives,
      min_difficulty: form.min_difficulty,
      max_difficulty: form.max_difficulty,
      guardian_consent_status: form.guardian_consent_status,
      therapist_notes: form.therapist_notes,
    });
    setShowCreate(false);
    setForm({ ...form, display_name: '', participant_id: '', therapist_notes: '' });
    load();
    navigate(`/children/${created.id}`);
  };

  const handleExport = async (child: ChildProfile) => {
    const data = await api.exportChildData(child.id);
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `EngageAble_${child.participant_id}_export.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDelete = async (child: ChildProfile) => {
    if (!window.confirm(`Delete pseudonymous profile ${child.participant_id}?`)) return;
    await api.deleteChild(child.id);
    load();
  };

  const filtered = children.filter(
    (c) =>
      c.display_name.toLowerCase().includes(search.toLowerCase()) ||
      c.participant_id.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <TherapistLayout title="Child Profiles" subtitle="Pseudonymous participant records, interests, consent, and accessibility preferences">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[240px] max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by display name or ID (e.g. EA-101)..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
          />
        </div>
        <button
          type="button"
          onClick={() => setShowCreate(!showCreate)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-lavender-600 text-white text-sm font-semibold hover:bg-lavender-700"
        >
          <Plus className="w-4 h-4" />
          Add Child Profile
        </button>
      </div>

      {showCreate && (
        <form onSubmit={handleCreate} className="bg-white dark:bg-slate-800 rounded-2xl border-2 border-lavender-200 dark:border-slate-700 p-6 space-y-4">
          <h2 className="text-base font-bold">New Pseudonymous Educational Profile</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Display Name *</label>
              <input
                required
                value={form.display_name}
                onChange={(e) => setForm({ ...form, display_name: e.target.value })}
                placeholder="e.g. Dev"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Participant ID (optional)</label>
              <input
                value={form.participant_id}
                onChange={(e) => setForm({ ...form, participant_id: e.target.value })}
                placeholder="Auto-generated e.g. EA-204"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Age Range</label>
              <input
                value={form.age_range}
                onChange={(e) => setForm({ ...form, age_range: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Preferred Language</label>
              <select
                value={form.preferred_language}
                onChange={(e) => setForm({ ...form, preferred_language: e.target.value as LanguageCode })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
              >
                <option value="en">English</option>
                <option value="kn">Kannada (ಕನ್ನಡ)</option>
                <option value="hi">Hindi (हिन्दी)</option>
                <option value="ta">Tamil (தமிழ்)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Favourite Animals</label>
              <input
                value={form.favourite_animals}
                onChange={(e) => setForm({ ...form, favourite_animals: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Guardian Consent</label>
              <select
                value={form.guardian_consent_status}
                onChange={(e) => setForm({ ...form, guardian_consent_status: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
              >
                <option value="verified">Verified</option>
                <option value="pending">Pending</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1.5">Interests (personalise activities automatically)</label>
            <div className="flex flex-wrap gap-2">
              {INTEREST_OPTIONS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setForm({ ...form, interests: toggleItem(form.interests, tag) })}
                  className={`px-3 py-1 rounded-full text-xs font-medium capitalize border ${
                    form.interests.includes(tag)
                      ? 'bg-lavender-600 text-white border-lavender-600'
                      : 'bg-slate-50 dark:bg-slate-900 border-slate-300 dark:border-slate-700'
                  }`}
                >
                  {tag.replace('_', ' ')}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1.5">Approved Learning Objectives</label>
            <div className="flex flex-wrap gap-2">
              {OBJECTIVE_OPTIONS.map((obj) => (
                <button
                  key={obj}
                  type="button"
                  onClick={() => setForm({ ...form, learning_objectives: toggleItem(form.learning_objectives, obj) })}
                  className={`px-3 py-1 rounded-full text-xs font-medium capitalize border ${
                    form.learning_objectives.includes(obj)
                      ? 'bg-calmteal-600 text-white border-calmteal-600'
                      : 'bg-slate-50 dark:bg-slate-900 border-slate-300 dark:border-slate-700'
                  }`}
                >
                  {obj.replace(/_/g, ' ')}
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowCreate(false)} className="px-4 py-2 rounded-xl border text-sm">
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-lavender-600 text-white text-sm font-semibold">
              Save Child Profile
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((c) => (
          <div key={c.id} className="bg-white dark:bg-slate-800 rounded-2xl border border-lavender-200/80 dark:border-slate-700 p-5 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-lavender-100 dark:bg-lavender-950/60 flex items-center justify-center text-lavender-700 dark:text-lavender-300">
                    <User className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 dark:text-white">{c.display_name}</h3>
                    <div className="text-xs text-slate-500">
                      ID: {c.participant_id} &bull; {c.age_range} &bull; {c.preferred_language.toUpperCase()}
                    </div>
                  </div>
                </div>
                {c.is_simulated && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold">
                    SIMULATED
                  </span>
                )}
              </div>

              <div className="flex flex-wrap gap-1.5">
                {c.interests.map((i) => (
                  <span key={i} className="text-[11px] px-2 py-0.5 rounded-full bg-calmteal-50 dark:bg-calmteal-950/40 text-calmteal-700 dark:text-calmteal-300 capitalize">
                    {i.replace('_', ' ')}
                  </span>
                ))}
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                {c.therapist_notes || 'No therapist notes added yet.'}
              </p>

              <div className="flex items-center gap-1.5 text-xs text-emerald-700 dark:text-emerald-300">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Guardian consent: {c.guardian_consent_status}</span>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-700 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Link
                  to={`/children/${c.id}`}
                  className="text-xs font-semibold text-lavender-700 dark:text-lavender-300 hover:underline"
                >
                  Learning Profile
                </Link>
                <button
                  type="button"
                  onClick={() => handleExport(c)}
                  aria-label={`Export ${c.participant_id}`}
                  className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500"
                >
                  <Download className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(c)}
                  aria-label={`Delete ${c.participant_id}`}
                  className="p-1.5 rounded-lg hover:bg-rose-50 text-rose-500"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <Link
                to={`/planner?childId=${c.id}`}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-calmteal-600 text-white text-xs font-semibold hover:bg-calmteal-700"
              >
                <Play className="w-3 h-3" /> Plan Session
              </Link>
            </div>
          </div>
        ))}
      </div>
    </TherapistLayout>
  );
};
