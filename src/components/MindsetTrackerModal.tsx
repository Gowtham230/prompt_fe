import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../api/client';
import {
  Brain,
  X,
  Sparkles,
  Plus,
  Trash2,
  TrendingUp,
  HeartPulse,
  Activity,
  MessageSquare
} from 'lucide-react';

export interface MindsetRecord {
  id: string;
  mood: string;
  stress_level: number;
  urge_intensity: number;
  sleep_hours: number;
  notes?: string;
  recovery_score: number;
  ai_feedback: string;
  created_at: string;
}

export interface MindsetMaster {
  id: string;
  category_name: string;
  icon_name: string;
  description: string;
  recommended_prompt: string;
  is_custom: boolean;
}

interface MindsetTrackerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectPrompt: (prompt: string) => void;
}

export const MindsetTrackerModal: React.FC<MindsetTrackerModalProps> = ({
  isOpen,
  onClose,
  onSelectPrompt,
}) => {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<'checkin' | 'masters' | 'history'>('checkin');

  // Form State
  const [mood, setMood] = useState('Calm');
  const [stressLevel, setStressLevel] = useState(4);
  const [urgeIntensity, setUrgeIntensity] = useState(2);
  const [sleepHours, setSleepHours] = useState(7.5);
  const [notes, setNotes] = useState('');
  const [lastEvaluatedRecord, setLastEvaluatedRecord] = useState<MindsetRecord | null>(null);

  // New Custom Master State
  const [isAddingMaster, setIsAddingMaster] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newPrompt, setNewPrompt] = useState('');

  // Fetch mindset history
  const historyQuery = useQuery<MindsetRecord[]>({
    queryKey: ['mindset-history'],
    queryFn: async () => {
      const res = await apiClient.get('/api/mindset/history');
      return res.data;
    },
    enabled: isOpen,
  });

  // Fetch mindset master configs
  const mastersQuery = useQuery<MindsetMaster[]>({
    queryKey: ['mindset-masters'],
    queryFn: async () => {
      const res = await apiClient.get('/api/mindset/masters');
      return res.data;
    },
    enabled: isOpen,
  });

  // Check-In Mutation
  const checkInMutation = useMutation({
    mutationFn: async () => {
      const res = await apiClient.post<MindsetRecord>('/api/mindset/check-in', {
        mood,
        stress_level: stressLevel,
        urge_intensity: urgeIntensity,
        sleep_hours: sleepHours,
        notes,
      });
      return res.data;
    },
    onSuccess: (data) => {
      setLastEvaluatedRecord(data);
      queryClient.invalidateQueries({ queryKey: ['mindset-history'] });
    },
  });

  // Add Custom Master Mutation
  const addMasterMutation = useMutation({
    mutationFn: async () => {
      const res = await apiClient.post('/api/mindset/masters', {
        category_name: newCatName,
        description: newDesc,
        recommended_prompt: newPrompt,
        icon_name: 'Brain',
      });
      return res.data;
    },
    onSuccess: () => {
      setIsAddingMaster(false);
      setNewCatName('');
      setNewDesc('');
      setNewPrompt('');
      queryClient.invalidateQueries({ queryKey: ['mindset-masters'] });
    },
  });

  // Delete Custom Master Mutation
  const deleteMasterMutation = useMutation({
    mutationFn: async (masterId: string) => {
      await apiClient.delete(`/api/mindset/masters/${masterId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mindset-masters'] });
    },
  });

  if (!isOpen) return null;

  const moods = ['Calm', 'Determined', 'Anxious', 'Overwhelmed', 'Craving', 'Hopeful'];

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-emerald-400 border-emerald-500 bg-emerald-500/10';
    if (score >= 60) return 'text-yellow-400 border-yellow-500 bg-yellow-500/10';
    return 'text-rose-400 border-rose-500 bg-rose-500/10';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xl animate-fade-in font-sans">
      <div className="bg-[#0b101c] border border-slate-800 rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-6 border-b border-slate-800/80 flex items-center justify-between bg-slate-900/50">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Brain className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white tracking-tight">User Mindset & Resilience Tracker</h3>
              <p className="text-xs text-slate-400">Gather mindset metrics, calculate health feedback & manage recovery configurations.</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-xl bg-slate-800/50 hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="grid grid-cols-3 bg-slate-900/80 p-1.5 border-b border-slate-800/80">
          <button
            onClick={() => setActiveTab('checkin')}
            className={`py-2 text-xs font-semibold rounded-xl transition flex items-center justify-center space-x-2 ${
              activeTab === 'checkin' ? 'bg-emerald-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <HeartPulse className="w-4 h-4" />
            <span>Mindset Check-In</span>
          </button>

          <button
            onClick={() => setActiveTab('masters')}
            className={`py-2 text-xs font-semibold rounded-xl transition flex items-center justify-center space-x-2 ${
              activeTab === 'masters' ? 'bg-emerald-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Brain className="w-4 h-4" />
            <span>Mindset Master Config</span>
          </button>

          <button
            onClick={() => setActiveTab('history')}
            className={`py-2 text-xs font-semibold rounded-xl transition flex items-center justify-center space-x-2 ${
              activeTab === 'history' ? 'bg-emerald-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <TrendingUp className="w-4 h-4" />
            <span>Score History</span>
          </button>
        </div>

        {/* Body Content */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6 scrollbar-thin scrollbar-thumb-slate-800">
          {activeTab === 'checkin' && (
            <div className="space-y-6">
              {/* Mood Chips */}
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Current Mindset / Mood State
                </label>
                <div className="flex flex-wrap gap-2">
                  {moods.map((m) => (
                    <button
                      key={m}
                      onClick={() => setMood(m)}
                      className={`px-4 py-2 rounded-xl text-xs font-semibold transition border ${
                        mood === m
                          ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300 shadow-md'
                          : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              {/* Stress Slider */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-slate-400 uppercase tracking-wider">Stress Level</span>
                  <span className="text-emerald-400 font-mono">{stressLevel} / 10</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={stressLevel}
                  onChange={(e) => setStressLevel(Number(e.target.value))}
                  className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                />
              </div>

              {/* Urge Slider */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-slate-400 uppercase tracking-wider">Urge / Craving Intensity</span>
                  <span className="text-rose-400 font-mono">{urgeIntensity} / 10</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="10"
                  value={urgeIntensity}
                  onChange={(e) => setUrgeIntensity(Number(e.target.value))}
                  className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-rose-500"
                />
              </div>

              {/* Sleep Hours */}
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Sleep Duration (Hours)
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={sleepHours}
                  onChange={(e) => setSleepHours(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-emerald-500"
                />
              </div>

              {/* Notes */}
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Mindset Notes / Thoughts
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Describe how you are feeling right now..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-emerald-500 resize-none"
                />
              </div>

              {/* Analyze Button */}
              <button
                onClick={() => checkInMutation.mutate()}
                disabled={checkInMutation.isPending}
                className="w-full py-3 bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-bold rounded-2xl shadow-xl shadow-emerald-600/20 transition flex items-center justify-center space-x-2 text-xs uppercase tracking-wider"
              >
                {checkInMutation.isPending ? (
                  <div className="h-4 w-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <Activity className="w-4 h-4" />
                    <span>Evaluate Mindset & Calculate Recovery Score</span>
                  </>
                )}
              </button>

              {/* Evaluated Score Result Card */}
              {lastEvaluatedRecord && (
                <div className="p-6 bg-slate-900/90 border border-slate-800 rounded-2xl space-y-4 animate-fade-in">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                        Recovery Resilience Score
                      </span>
                      <h4 className="text-3xl font-extrabold text-white mt-1">
                        {lastEvaluatedRecord.recovery_score} <span className="text-sm font-normal text-slate-400">/ 100</span>
                      </h4>
                    </div>
                    <div
                      className={`w-14 h-14 rounded-2xl border-2 flex items-center justify-center font-bold text-xl ${getScoreColor(
                        lastEvaluatedRecord.recovery_score
                      )}`}
                    >
                      {lastEvaluatedRecord.recovery_score}
                    </div>
                  </div>

                  <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
                    <div className="flex items-center space-x-2 text-xs font-bold text-emerald-400">
                      <Sparkles className="w-4 h-4" />
                      <span>AI Health Feedback</span>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">{lastEvaluatedRecord.ai_feedback}</p>
                  </div>

                  <button
                    onClick={() => {
                      onSelectPrompt(
                        `My current mindset score is ${lastEvaluatedRecord.recovery_score}/100 with mood '${lastEvaluatedRecord.mood}' and stress ${lastEvaluatedRecord.stress_level}/10. ${lastEvaluatedRecord.ai_feedback} Help me improve my score.`
                      );
                      onClose();
                    }}
                    className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl transition text-xs flex items-center justify-center space-x-2 shadow-lg"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>Start Recovery Chat to Improve Score</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {activeTab === 'masters' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-white">Mindset Master Configurations</h4>
                  <p className="text-xs text-slate-400">Select a pre-configured mindset master or add your own custom template.</p>
                </div>
                <button
                  onClick={() => setIsAddingMaster(!isAddingMaster)}
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-xl transition flex items-center space-x-1.5 shadow-md"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Master</span>
                </button>
              </div>

              {/* Add Custom Master Form */}
              {isAddingMaster && (
                <div className="p-4 bg-slate-900 border border-emerald-500/40 rounded-2xl space-y-4 animate-fade-in">
                  <h5 className="text-xs font-bold text-emerald-400 uppercase tracking-wider">New Mindset Master Template</h5>
                  <div>
                    <input
                      type="text"
                      placeholder="Category Name (e.g., Evening Gratitude Check)"
                      value={newCatName}
                      onChange={(e) => setNewCatName(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-emerald-500 mb-2"
                    />
                    <input
                      type="text"
                      placeholder="Short Description"
                      value={newDesc}
                      onChange={(e) => setNewDesc(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-emerald-500 mb-2"
                    />
                    <textarea
                      rows={2}
                      placeholder="Recommended Prompt for AI"
                      value={newPrompt}
                      onChange={(e) => setNewPrompt(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-emerald-500 resize-none"
                    />
                  </div>
                  <div className="flex justify-end space-x-2">
                    <button
                      onClick={() => setIsAddingMaster(false)}
                      className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-lg"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => addMasterMutation.mutate()}
                      disabled={!newCatName || !newPrompt || addMasterMutation.isPending}
                      className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg disabled:opacity-40"
                    >
                      Save Master
                    </button>
                  </div>
                </div>
              )}

              {/* Master Cards Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {mastersQuery.data?.map((m) => (
                  <div
                    key={m.id}
                    className="p-4 bg-slate-900/80 border border-slate-800 hover:border-emerald-500/50 rounded-2xl space-y-3 transition group flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-bold text-emerald-400 flex items-center space-x-1">
                          <Brain className="w-3.5 h-3.5" />
                          <span>{m.category_name}</span>
                        </span>
                        {m.is_custom && (
                          <button
                            onClick={() => deleteMasterMutation.mutate(m.id)}
                            className="text-slate-500 hover:text-rose-400 transition"
                            title="Delete custom master"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-400 leading-relaxed">{m.description}</p>
                    </div>

                    <button
                      onClick={() => {
                        onSelectPrompt(m.recommended_prompt);
                        onClose();
                      }}
                      className="w-full py-2 bg-slate-800 hover:bg-emerald-600 text-slate-200 hover:text-white text-xs font-semibold rounded-xl transition flex items-center justify-center space-x-1.5 mt-2"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>Use Master Prompt</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'history' && (
            <div className="space-y-4">
              <h4 className="text-sm font-bold text-white">Recent Mindset Log Trajectory</h4>
              {historyQuery.data?.length === 0 ? (
                <p className="text-xs text-slate-500 text-center py-8">No mindset check-ins logged yet.</p>
              ) : (
                historyQuery.data?.map((h) => (
                  <div key={h.id} className="p-4 bg-slate-900/80 border border-slate-800 rounded-2xl space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-200">Mood: {h.mood}</span>
                      <span className="font-mono text-emerald-400 font-bold">Score: {h.recovery_score}/100</span>
                    </div>
                    <div className="flex space-x-4 text-[11px] text-slate-400">
                      <span>Stress: {h.stress_level}/10</span>
                      <span>Urge: {h.urge_intensity}/10</span>
                      <span>Sleep: {h.sleep_hours}h</span>
                    </div>
                    <p className="text-xs text-slate-300 border-t border-slate-800/80 pt-2 mt-2">{h.ai_feedback}</p>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
