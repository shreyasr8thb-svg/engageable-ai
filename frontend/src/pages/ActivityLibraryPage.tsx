import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Play, Sparkles } from 'lucide-react';
import { TherapistLayout } from '../layouts/TherapistLayout';
import { api } from '../services/api';
import { useSessionStore } from '../stores/useSessionStore';
import type { ChildProfile } from '../types';

export const ActivityLibraryPage: React.FC = () => {
  const [activities, setActivities] = useState<any[]>([]);
  const [children, setChildren] = useState<ChildProfile[]>([]);
  const [selectedChildId, setSelectedChildId] = useState('');
  const { startSession } = useSessionStore();
  const navigate = useNavigate();

  useEffect(() => {
    api.getActivities().then(setActivities);
    api.getChildren().then((list) => {
      setChildren(list);
      if (list.length > 0) setSelectedChildId(list[0].id);
    });
  }, []);

  const handleQuickTry = async (act: any) => {
    if (!selectedChildId) return;
    const objId = act.supported_objectives?.[0] || 'emotion_recognition';
    const session = await startSession({
      child_id: selectedChildId,
      objective_id: objId,
      mode: 'offline_adaptive',
    });
    await api.overrideSession(session.id, { action: 'switch_activity', activity_type: act.activity_type });
    navigate(`/session/${session.id}`);
  };

  return (
    <TherapistLayout title="Interactive Activity Library" subtitle="10 multimodal activity components dynamically populated by AI or local rules">
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-lavender-200/80 dark:border-slate-700 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="text-sm font-semibold">Quick-Launch Activity For:</div>
        <select
          value={selectedChildId}
          onChange={(e) => setSelectedChildId(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
        >
          {children.map((c) => (
            <option key={c.id} value={c.id}>
              {c.display_name} ({c.participant_id})
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {activities.map((act) => (
          <div key={act.id} className="bg-white dark:bg-slate-800 rounded-2xl border border-lavender-200/80 dark:border-slate-700 p-5 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-lavender-100 text-lavender-800">
                  {act.domain}
                </span>
                <Sparkles className="w-4 h-4 text-calmteal-500" />
              </div>
              <h3 className="font-bold text-slate-900 dark:text-white">{act.title}</h3>
              <p className="text-xs text-slate-600 dark:text-slate-300">{act.description}</p>
              <div className="flex flex-wrap gap-1 pt-1">
                {(act.supported_objectives || []).map((obj: string) => (
                  <span key={obj} className="text-[10px] px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-700 capitalize">
                    {obj.replace(/_/g, ' ')}
                  </span>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleQuickTry(act)}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-calmteal-600 text-white text-xs font-bold hover:bg-calmteal-700"
            >
              <Play className="w-3.5 h-3.5" />
              Preview Live with Buddy
            </button>
          </div>
        ))}
      </div>
    </TherapistLayout>
  );
};
