import React from 'react';
import { useApprovedCaregiverAlerts, useCaregiverNotes, useConversations } from '../hooks/useConversation';
import { Shield, Bell, HeartHandshake, Calendar, MessageSquare, AlertTriangle } from 'lucide-react';

interface CaregiverPanelProps {
  conversationId: string | null;
}

export const CaregiverPanel: React.FC<CaregiverPanelProps> = ({ conversationId }) => {
  const alertsQuery = useApprovedCaregiverAlerts();
  const notesQuery = useCaregiverNotes(conversationId);
  const conversationsQuery = useConversations();

  const alerts = alertsQuery.data || [];
  const notes = notesQuery.data || [];
  const publicConversations = (conversationsQuery.data || []).filter((c) => !c.is_private);

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-950 text-slate-100 p-6 sm:p-8 overflow-y-auto space-y-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-indigo-950/80 to-purple-950/80 border border-indigo-500/30 rounded-3xl p-6 sm:p-8 backdrop-blur-xl shadow-2xl flex items-center justify-between">
        <div>
          <div className="flex items-center space-x-2 text-indigo-400 font-semibold text-xs tracking-wider uppercase mb-1">
            <HeartHandshake className="w-4 h-4" />
            <span>Caregiver Support Surface</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">Gowtham's Caregiver Portal</h2>
          <p className="text-slate-300 text-xs sm:text-sm mt-1 max-w-xl leading-relaxed">
            Real-time, factual insights, empathetic communication guidance, and public recovery timeline. Private sessions are excluded.
          </p>
        </div>
        <div className="hidden sm:flex items-center space-x-2 bg-slate-900/90 px-4 py-2.5 rounded-2xl border border-slate-800 shadow-md">
          <Shield className="w-4 h-4 text-emerald-400" />
          <span className="text-xs font-semibold text-slate-200">Server Privacy Guaranteed</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Approved Caregiver Alerts */}
        <div className="bg-slate-900/80 border border-slate-800/80 rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex items-center space-x-2 border-b border-slate-800 pb-4">
            <Bell className="w-5 h-5 text-amber-400" />
            <h3 className="text-base font-bold text-white">Approved Caregiver Notifications</h3>
            <span className="bg-amber-500/20 text-amber-300 text-xs px-2.5 py-0.5 rounded-full font-medium ml-auto">
              {alerts.length} Active
            </span>
          </div>

          {alertsQuery.isLoading ? (
            <div className="text-slate-500 text-xs py-4 animate-pulse">Loading notifications...</div>
          ) : alerts.length === 0 ? (
            <div className="text-slate-400 text-xs py-8 text-center border border-dashed border-slate-800 rounded-2xl">
              No pending alerts. Gowtham has not approved any caregiver notifications at this time.
            </div>
          ) : (
            <div className="space-y-3">
              {alerts.map((alert) => (
                <div key={alert.id} className="bg-slate-950/80 border border-amber-500/30 rounded-2xl p-4 space-y-2 shadow-sm">
                  <div className="flex items-center justify-between text-xs text-amber-400 font-medium">
                    <span className="flex items-center space-x-1">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>Approved Safety Check</span>
                    </span>
                    <span>{new Date(alert.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                  <p className="text-slate-200 text-xs leading-relaxed">{alert.alert_text}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* AI Support Language Guidance */}
        <div className="bg-slate-900/80 border border-slate-800/80 rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex items-center space-x-2 border-b border-slate-800 pb-4">
            <HeartHandshake className="w-5 h-5 text-purple-400" />
            <h3 className="text-base font-bold text-white">Empathic Support Guidance</h3>
          </div>

          {notesQuery.isLoading ? (
            <div className="text-slate-500 text-xs py-4 animate-pulse">Loading guidance notes...</div>
          ) : notes.length === 0 ? (
            <div className="bg-purple-950/30 border border-purple-800/40 rounded-2xl p-4 text-xs text-slate-300 space-y-2">
              <p className="font-semibold text-purple-300">Recommended Support Approach:</p>
              <ul className="list-disc pl-4 space-y-1 text-slate-300 leading-relaxed">
                <li>Practice reflective, non-judgmental listening ("I hear how challenging today feels").</li>
                <li>Avoid confrontational questions. Offer calm, supportive presence.</li>
                <li>Check if Gowtham needs assistance reaching out to their recovery coach or sponsor.</li>
              </ul>
            </div>
          ) : (
            <div className="space-y-3">
              {notes.map((note) => (
                <div key={note.id} className="bg-purple-950/20 border border-purple-500/30 rounded-2xl p-4 space-y-2">
                  <div className="text-[11px] text-purple-400 font-medium">Session Guidance Note</div>
                  <p className="text-slate-200 text-xs leading-relaxed">{note.note_text}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Public Recovery Timeline */}
      <div className="bg-slate-900/80 border border-slate-800/80 rounded-3xl p-6 shadow-xl space-y-4">
        <div className="flex items-center space-x-2 border-b border-slate-800 pb-4">
          <Calendar className="w-5 h-5 text-cyan-400" />
          <h3 className="text-base font-bold text-white">Public Recovery Timeline</h3>
          <span className="text-xs text-slate-500 ml-auto">Excludes Private Sessions</span>
        </div>

        {publicConversations.length === 0 ? (
          <div className="text-slate-400 text-xs py-6 text-center border border-dashed border-slate-800 rounded-2xl">
            No public recovery sessions recorded yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {publicConversations.map((conv) => (
              <div key={conv.id} className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 flex items-center justify-between shadow-sm">
                <div className="flex items-center space-x-3">
                  <div className="w-9 h-9 rounded-xl bg-cyan-950/60 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                    <MessageSquare className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-slate-200">{conv.title}</h4>
                    <p className="text-[11px] text-slate-500">
                      {new Date(conv.created_at).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                </div>
                <span className="text-[10px] px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 font-medium">
                  Public
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
