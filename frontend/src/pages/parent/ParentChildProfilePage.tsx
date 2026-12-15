import React, { useState } from 'react';
import { CheckCircle2, ShieldCheck, Upload } from 'lucide-react';
import { ParentLayout } from '../../layouts/ParentLayout';
import { useCollabStore } from '../../stores/useCollabStore';
import type { CompanionAvatar, LangCode } from '../../types/collab';

export const ParentChildProfilePage: React.FC = () => {
  const {
    currentUser,
    children,
    consents,
    saveChildProfile,
    uploadChildPhoto,
    updateParentalConsent,
    requestChildDeletion,
  } = useCollabStore();

  const existing = children.find((c) => c.parent_id === currentUser?.id) || children[0];
  const consent = consents.find((c) => c.child_id === existing?.id);

  const [firstName, setFirstName] = useState(existing?.first_name || '');
  const [ageYears, setAgeYears] = useState(existing?.age_years || 5);
  const [language, setLanguage] = useState<LangCode>(existing?.preferred_language || 'en');
  const [characters, setCharacters] = useState(existing?.favorite_characters.join(', ') || '');
  const [animals, setAnimals] = useState(existing?.favorite_animals.join(', ') || '');
  const [activities, setActivities] = useState(existing?.favorite_activities.join(', ') || '');
  const [commPref, setCommPref] = useState(existing?.communication_preferences || '');
  const [sensoryPref, setSensoryPref] = useState(existing?.sensory_preferences || '');
  const [triggers, setTriggers] = useState(existing?.known_triggers || '');
  const [difficulties, setDifficulties] = useState(existing?.learning_difficulties || '');
  const [notes, setNotes] = useState(existing?.additional_notes || '');
  const [companion, setCompanion] = useState<CompanionAvatar>(existing?.companion_avatar || 'elephant');
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const parseCsv = (val: string) =>
    val
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveChildProfile({
      id: existing?.id,
      first_name: firstName,
      age_years: Number(ageYears),
      preferred_language: language,
      favorite_characters: parseCsv(characters),
      favorite_animals: parseCsv(animals),
      favorite_activities: parseCsv(activities),
      communication_preferences: commPref,
      sensory_preferences: sensoryPref,
      known_triggers: triggers,
      learning_difficulties: difficulties,
      additional_notes: notes,
      companion_avatar: companion,
    });
    setSavedNotice('Child profile saved securely.');
    window.setTimeout(() => setSavedNotice(null), 3000);
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !existing) return;
    await uploadChildPhoto(existing.id, file);
    setSavedNotice('Profile photograph uploaded privately.');
  };

  return (
    <ParentLayout
      title="My Child Profile"
      subtitle="Personalise interests, sensory needs & communication preferences (sensitive details optional)."
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleSave}
          className="lg:col-span-8 bg-white dark:bg-slate-800 rounded-3xl border border-lavender-200 dark:border-slate-700 p-6 space-y-5"
        >
          <div className="flex flex-wrap items-center gap-4 pb-4 border-b border-slate-100">
            {existing?.avatar_signed_url ? (
              <img src={existing.avatar_signed_url} alt={firstName} className="w-20 h-20 rounded-2xl object-cover border-2 border-lavender-300" />
            ) : (
              <div className="w-20 h-20 rounded-2xl bg-lavender-100 text-lavender-700 flex items-center justify-center text-2xl font-extrabold">
                {firstName?.[0] || 'C'}
              </div>
            )}
            <div className="space-y-1.5">
              <div className="font-bold text-sm">Child Photograph (Private Storage Only)</div>
              <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-lavender-50 border border-lavender-200 text-xs font-bold text-lavender-900 cursor-pointer hover:bg-lavender-100">
                <Upload className="w-3.5 h-3.5" />
                Upload Private Photo
                <input type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Child&rsquo;s Name *</label>
              <input
                type="text"
                required
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Age (Years) *</label>
              <input
                type="number"
                min={2}
                max={18}
                required
                value={ageYears}
                onChange={(e) => setAgeYears(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Preferred Language</label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as LangCode)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              >
                <option value="en">English</option>
                <option value="kn">Kannada</option>
                <option value="hi">Hindi</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Favourite Animals</label>
              <input
                type="text"
                value={animals}
                onChange={(e) => setAnimals(e.target.value)}
                placeholder="Elephants, Puppies"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Favourite Characters</label>
              <input
                type="text"
                value={characters}
                onChange={(e) => setCharacters(e.target.value)}
                placeholder="Ellie Elephant, Trains"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Favourite Activities</label>
              <input
                type="text"
                value={activities}
                onChange={(e) => setActivities(e.target.value)}
                placeholder="Stories, Matching"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Preferred Animated Therapy Companion</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(['elephant', 'rabbit', 'panda', 'teddy'] as CompanionAvatar[]).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCompanion(c)}
                  className={`py-2.5 px-3 rounded-xl border-2 text-xs font-extrabold capitalize ${
                    companion === c ? 'border-calmteal-500 bg-calmteal-50 text-calmteal-900' : 'border-slate-200 text-slate-600'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Communication Preferences (Optional)</label>
              <textarea rows={2} value={commPref} onChange={(e) => setCommPref(e.target.value)} className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Sensory Preferences (Optional)</label>
              <textarea rows={2} value={sensoryPref} onChange={(e) => setSensoryPref(e.target.value)} className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Known Triggers (Optional)</label>
              <textarea rows={2} value={triggers} onChange={(e) => setTriggers(e.target.value)} className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Learning Difficulties (Optional)</label>
              <textarea rows={2} value={difficulties} onChange={(e) => setDifficulties(e.target.value)} className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Additional Information Relevant to Therapy (Optional)</label>
            <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm" />
          </div>

          {savedNotice && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              {savedNotice}
            </div>
          )}

          <button type="submit" className="px-6 py-3 rounded-xl bg-lavender-600 text-white text-sm font-bold hover:bg-lavender-700">
            Save Child Profile
          </button>
        </form>

        {/* Parental Consent Card */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white dark:bg-slate-800 rounded-3xl border border-emerald-200 p-6 space-y-4">
            <div className="flex items-center gap-2 text-emerald-800 font-extrabold">
              <ShieldCheck className="w-5 h-5" />
              Parental Consent &amp; Safety
            </div>
            <p className="text-xs text-slate-600">
              Explicit parent consent is required before sharing child observations or private media with a connected therapist.
            </p>
            <label className="flex items-start gap-2.5 text-xs font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(consent?.data_collection_consented)}
                onChange={(e) =>
                  existing && updateParentalConsent(existing.id, { data_collection_consented: e.target.checked })
                }
                className="mt-0.5"
              />
              <span>I consent to storing educational therapy notes for my connected therapist.</span>
            </label>
            <label className="flex items-start gap-2.5 text-xs font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(consent?.media_storage_consented)}
                onChange={(e) =>
                  existing && updateParentalConsent(existing.id, { media_storage_consented: e.target.checked })
                }
                className="mt-0.5"
              />
              <span>I consent to private, signed-URL storage for photos, clips &amp; voice notes.</span>
            </label>
            <label className="flex items-start gap-2.5 text-xs font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(consent?.teletherapy_consented)}
                onChange={(e) =>
                  existing && updateParentalConsent(existing.id, { teletherapy_consented: e.target.checked })
                }
                className="mt-0.5"
              />
              <span>I consent to optional online WebRTC therapy sessions when scheduled.</span>
            </label>

            <div className="pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => existing && requestChildDeletion(existing.id)}
                className="text-xs font-bold text-rose-600 hover:underline"
              >
                {consent?.deletion_requested
                  ? 'Data Deletion Request Logged'
                  : 'Request Complete Child Data Deletion'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </ParentLayout>
  );
};
