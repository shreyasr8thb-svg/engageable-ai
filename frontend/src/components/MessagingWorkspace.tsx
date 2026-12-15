import React, { useEffect, useRef, useState } from 'react';
import { CheckCheck, Image, Mic, Paperclip, Send, Square, Video } from 'lucide-react';
import { useCollabStore } from '../stores/useCollabStore';

export const MessagingWorkspace: React.FC = () => {
  const {
    currentUser,
    conversations,
    messages,
    children,
    therapists,
    sendMessage,
    markConversationRead,
  } = useCollabStore();

  const myConvs = conversations.filter((c) =>
    currentUser?.role === 'parent'
      ? c.parent_id === currentUser?.id
      : c.therapist_id === currentUser?.id
  );

  const [activeConvId, setActiveConvId] = useState<string>(myConvs[0]?.id || '');
  const [text, setText] = useState('');
  const [attachedFile, setAttachedFile] = useState<File | null>(null);
  const [recording, setRecording] = useState(false);
  const mediaRecRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    if (!activeConvId && myConvs[0]?.id) setActiveConvId(myConvs[0].id);
  }, [myConvs.length]);

  useEffect(() => {
    if (activeConvId) markConversationRead(activeConvId);
  }, [activeConvId, messages.length]);

  const activeConv = myConvs.find((c) => c.id === activeConvId) || myConvs[0];
  const thread = messages.filter((m) => m.conversation_id === activeConv?.id);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeConv || (!text.trim() && !attachedFile)) return;
    await sendMessage(activeConv.id, text.trim(), attachedFile);
    setText('');
    setAttachedFile(null);
  };

  const toggleVoiceRecord = async () => {
    if (recording) {
      mediaRecRef.current?.stop();
      setRecording(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      chunksRef.current = [];
      rec.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      rec.onstop = async () => {
        stream.getTracks().forEach((tr) => tr.stop());
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const file = new File([blob], `voice_note_${Date.now()}.webm`, { type: 'audio/webm' });
        if (activeConv) {
          await sendMessage(activeConv.id, text.trim() || 'Voice message', file, 'audio');
          setText('');
        }
      };
      rec.start();
      mediaRecRef.current = rec;
      setRecording(true);
    } catch {
      // Gracefully ignore when mic unavailable in browser
    }
  };

  if (myConvs.length === 0) {
    return (
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-lavender-200 p-8 text-center space-y-2">
        <p className="font-bold text-slate-800 dark:text-slate-100">No Active Conversations Yet</p>
        <p className="text-sm text-slate-500">
          Conversations unlock automatically as soon as a parent–therapist connection is approved.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-slate-800 rounded-3xl border border-lavender-200 dark:border-slate-700 overflow-hidden grid grid-cols-1 md:grid-cols-12 min-h-[520px]">
      {/* Conversation list */}
      <div className="md:col-span-4 border-b md:border-b-0 md:border-r border-slate-200 dark:border-slate-700 p-3 space-y-2 bg-lavender-50/40 dark:bg-slate-900/40">
        <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500 px-2">
          Care Threads ({myConvs.length})
        </div>
        {myConvs.map((conv) => {
          const child = children.find((c) => c.id === conv.child_id);
          const therapist = therapists.find((t) => t.id === conv.therapist_id);
          const unread = messages.filter(
            (m) => m.conversation_id === conv.id && m.sender_id !== currentUser?.id && !m.read_at
          ).length;
          return (
            <button
              key={conv.id}
              type="button"
              onClick={() => setActiveConvId(conv.id)}
              className={`w-full text-left p-3 rounded-2xl border transition flex items-center justify-between gap-2 ${
                activeConv?.id === conv.id
                  ? 'bg-white dark:bg-slate-800 border-lavender-400 shadow-xs'
                  : 'border-transparent hover:bg-white/70'
              }`}
            >
              <div>
                <div className="font-bold text-sm text-slate-900 dark:text-white">
                  {currentUser?.role === 'parent'
                    ? therapist?.full_name || 'Connected Therapist'
                    : `${child?.first_name || 'Child'}'s Parent`}
                </div>
                <div className="text-xs text-slate-500">Child: {child?.first_name || 'Participant'}</div>
              </div>
              {unread > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-calmteal-600 text-white text-[10px] font-bold">
                  {unread}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Active thread */}
      <div className="md:col-span-8 flex flex-col justify-between">
        <div className="p-4 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between">
          <div>
            <div className="font-extrabold text-sm text-slate-900 dark:text-white">
              Real-Time Encrypted Care Chat
            </div>
            <div className="text-xs text-slate-500">
              Supports text, images, short videos &amp; voice messages
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 text-[11px] font-bold">
            Live Synced
          </span>
        </div>

        <div className="flex-1 p-4 space-y-3 overflow-y-auto max-h-[380px]">
          {thread.map((msg) => {
            const isMine = msg.sender_id === currentUser?.id || msg.sender_role === currentUser?.role;
            return (
              <div key={msg.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[82%] rounded-2xl px-4 py-2.5 text-sm space-y-1.5 ${
                    isMine
                      ? 'bg-lavender-600 text-white rounded-br-xs'
                      : 'bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-100 rounded-bl-xs'
                  }`}
                >
                  {msg.signed_url && msg.message_type === 'image' && (
                    <img src={msg.signed_url} alt="Shared attachment" className="max-h-44 rounded-xl object-cover" />
                  )}
                  {msg.signed_url && msg.message_type === 'video' && (
                    <video src={msg.signed_url} controls className="max-h-44 rounded-xl" />
                  )}
                  {msg.signed_url && msg.message_type === 'audio' && (
                    <audio src={msg.signed_url} controls className="max-w-full" />
                  )}
                  {msg.body && <p>{msg.body}</p>}
                  <div className={`flex items-center justify-end gap-1 text-[10px] ${isMine ? 'text-lavender-200' : 'text-slate-400'}`}>
                    <span>{new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    {isMine && <CheckCheck className={`w-3.5 h-3.5 ${msg.read_at ? 'text-calmteal-300' : 'opacity-60'}`} />}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <form onSubmit={handleSend} className="p-3 border-t border-slate-200 dark:border-slate-700 space-y-2">
          {attachedFile && (
            <div className="flex items-center justify-between px-3 py-1.5 rounded-xl bg-lavender-50 text-xs font-semibold text-lavender-900">
              <span className="flex items-center gap-1.5 truncate">
                {attachedFile.type.startsWith('video') ? <Video className="w-3.5 h-3.5" /> : <Image className="w-3.5 h-3.5" />}
                {attachedFile.name}
              </span>
              <button type="button" onClick={() => setAttachedFile(null)} className="text-rose-600 font-bold">
                Remove
              </button>
            </div>
          )}
          <div className="flex items-center gap-2">
            <label className="p-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer" title="Attach image, video, or audio">
              <Paperclip className="w-4 h-4 text-slate-600" />
              <input
                type="file"
                accept="image/*,video/*,audio/*"
                className="hidden"
                onChange={(e) => setAttachedFile(e.target.files?.[0] || null)}
              />
            </label>
            <button
              type="button"
              onClick={toggleVoiceRecord}
              aria-label={recording ? 'Stop voice recording' : 'Record voice message'}
              className={`p-2.5 rounded-xl border ${
                recording ? 'bg-rose-100 border-rose-300 text-rose-700' : 'border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {recording ? <Square className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>
            <input
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Write a message to your care partner..."
              className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 dark:bg-slate-900 text-sm"
            />
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-calmteal-600 text-white text-sm font-bold flex items-center gap-1.5 hover:bg-calmteal-700"
            >
              <Send className="w-4 h-4" />
              Send
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
