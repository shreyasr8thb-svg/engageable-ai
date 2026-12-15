import React, { useState } from 'react';
import { DndContext, DragEndEvent, useDraggable, useDroppable } from '@dnd-kit/core';
import { Check, Sparkles } from 'lucide-react';
import { ActivityIllustration } from '../assets/Illustrations';
import type { NextQuestionPayload } from '../types';

interface Props {
  question: NextQuestionPayload;
  onAnswer: (value: string, method?: string) => void;
  disabled?: boolean;
}

const DraggableItem: React.FC<{
  item: any;
  selected: boolean;
  onSelect: () => void;
}> = ({ item, selected, onSelect }) => {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({ id: item.id });
  const style = transform ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` } : undefined;

  return (
    <button
      ref={setNodeRef}
      style={style}
      type="button"
      onClick={onSelect}
      {...listeners}
      {...attributes}
      aria-label={`Select or drag ${item.label}`}
      className={`flex flex-col items-center p-4 rounded-2xl bg-white dark:bg-slate-800 border-2 transition cursor-grab active:cursor-grabbing touch-none ${
        selected ? 'border-lavender-600 ring-4 ring-lavender-200' : 'border-lavender-200 dark:border-slate-700 hover:border-lavender-400'
      }`}
    >
      <ActivityIllustration assetId={item.assetId} className="w-20 h-20" />
      <span className="mt-2 font-child font-bold text-slate-800 dark:text-slate-100">{item.label}</span>
    </button>
  );
};

const DropZone: React.FC<{
  zone: any;
  matchedItem?: any;
  onTapPlace: () => void;
}> = ({ zone, matchedItem, onTapPlace }) => {
  const { isOver, setNodeRef } = useDroppable({ id: zone.id });

  return (
    <button
      ref={setNodeRef}
      type="button"
      onClick={onTapPlace}
      aria-label={`Drop or tap to place in ${zone.label}`}
      style={{ borderColor: zone.color || '#8B5CF6' }}
      className={`min-h-[155px] rounded-3xl border-4 border-dashed p-4 flex flex-col items-center justify-center transition ${
        isOver ? 'bg-lavender-100 dark:bg-slate-700 scale-[1.02]' : 'bg-white/80 dark:bg-slate-800/70'
      }`}
    >
      {matchedItem ? (
        <>
          <ActivityIllustration assetId={matchedItem.assetId} className="w-16 h-16" />
          <span className="mt-2 inline-flex items-center gap-1 text-sm font-bold text-emerald-700 dark:text-emerald-300">
            <Check className="w-4 h-4" />
            {matchedItem.label}
          </span>
        </>
      ) : (
        <>
          <div className="w-10 h-10 rounded-full mb-2" style={{ backgroundColor: zone.color || '#A78BFA', opacity: 0.3 }} />
          <span className="font-child font-bold text-lg text-slate-700 dark:text-slate-200">{zone.label}</span>
          <span className="text-xs text-slate-400 mt-1">Drop here or tap after selecting</span>
        </>
      )}
    </button>
  );
};

export const DragDropActivity: React.FC<Props> = ({ question, onAnswer, disabled }) => {
  const mode = question.activityData?.mode || 'match_to_target';

  // Pattern choice mode (e.g. Circle -> Star -> Circle -> ?)
  if (mode === 'pattern_choice') {
    const seq: string[] = question.activityData?.sequence || [];
    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-center gap-4 bg-white dark:bg-slate-800 rounded-3xl p-6 border-2 border-lavender-200 dark:border-slate-700">
          {seq.map((asset, i) => (
            <div key={i} className="w-20 h-20 flex items-center justify-center rounded-2xl bg-lavender-50 dark:bg-slate-700">
              {asset === 'missing' ? (
                <Sparkles className="w-10 h-10 text-lavender-600" />
              ) : (
                <ActivityIllustration assetId={asset} className="w-16 h-16" />
              )}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-4 max-w-xl mx-auto">
          {question.answerOptions.map((opt) => (
            <button
              key={opt.id}
              type="button"
              disabled={disabled}
              onClick={() => onAnswer(opt.id, 'drag_drop')}
              className="flex flex-col items-center p-5 rounded-3xl bg-white dark:bg-slate-800 border-2 border-lavender-200 hover:border-lavender-500 shadow-sm"
            >
              <ActivityIllustration assetId={opt.assetId} className="w-20 h-20" />
              <span className="mt-2 font-child text-lg font-bold">{opt.label}</span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  const items: any[] = question.activityData?.items || [];
  const zones: any[] = question.activityData?.zones || [];
  const [placed, setPlaced] = useState<Record<string, any>>({});
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [helperMsg, setHelperMsg] = useState<string>('');

  const placeItemInZone = (itemId: string, zoneId: string) => {
    const item = items.find((i) => i.id === itemId);
    if (!item) return;
    if (item.targetId === zoneId) {
      const nextPlaced = { ...placed, [zoneId]: item };
      setPlaced(nextPlaced);
      setSelectedItemId(null);
      setHelperMsg(`Nice match! ${item.label} fits right there.`);
      if (Object.keys(nextPlaced).length === items.length) {
        window.setTimeout(() => onAnswer('matched_all', 'drag_drop'), 550);
      }
    } else {
      setHelperMsg('Not that spot — look at the colour or shape and try another spot!');
    }
  };

  const handleDragEnd = (ev: DragEndEvent) => {
    if (!ev.over) return;
    placeItemInZone(String(ev.active.id), String(ev.over.id));
  };

  const remainingItems = items.filter((it) => !Object.values(placed).some((p) => p.id === it.id));

  return (
    <DndContext onDragEnd={handleDragEnd}>
      <div className="max-w-4xl mx-auto space-y-6">
        <p className="text-center text-sm text-slate-600 dark:text-slate-300">
          Drag an item to its matching zone, or tap an item then tap a zone (keyboard accessible).
        </p>

        {helperMsg && (
          <div className="text-center text-sm font-semibold text-calmteal-700 dark:text-calmteal-300">
            {helperMsg}
          </div>
        )}

        <div className="flex flex-wrap justify-center gap-4">
          {remainingItems.map((item) => (
            <DraggableItem
              key={item.id}
              item={item}
              selected={selectedItemId === item.id}
              onSelect={() => setSelectedItemId(selectedItemId === item.id ? null : item.id)}
            />
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {zones.map((zone) => (
            <DropZone
              key={zone.id}
              zone={zone}
              matchedItem={placed[zone.id]}
              onTapPlace={() => {
                if (selectedItemId && !disabled) {
                  placeItemInZone(selectedItemId, zone.id);
                }
              }}
            />
          ))}
        </div>
      </div>
    </DndContext>
  );
};
