import React from 'react';
import { EmergencyScriptCard } from './EmergencyScriptCard';
import { CaregiverAlertDraftCard } from './CaregiverAlertDraftCard';
import {
  Mic,
  Send,
  Sparkles,
  BookOpen,
  Copy,
  Check,
  Compass,
  Heart,
  ShieldCheck,
  Award,
  X,
  HelpCircle
} from 'lucide-react';
import type { Message, EducationalResource } from '../types/api';

interface ChatInterfaceProps {
  userName?: string;
  messages: Message[];
  streamingText: string;
  inputText: string;
  setInputText: (text: string) => void;
  onSendMessage: (text?: string) => void;
  onOpenVoiceMode: () => void;
  copingSuggestions: string[];
  nextSuggestedQueries?: string[];
  matchedResources: EducationalResource[];
  currentBranch: 'crisis' | 'routine';
  isProcessing: boolean;
  messagesEndRef: React.RefObject<HTMLDivElement | null>;
  milestoneBanner?: { day_count: number; title: string; acknowledgment_text: string } | null;
  onDismissMilestone?: () => void;
}

export const ChatInterface: React.FC<ChatInterfaceProps> = ({
  userName = 'User',
  messages,
  streamingText,
  inputText,
  setInputText,
  onSendMessage,
  onOpenVoiceMode,
  copingSuggestions,
  nextSuggestedQueries = [],
  matchedResources,
  currentBranch,
  isProcessing,
  messagesEndRef,
  milestoneBanner,
  onDismissMilestone,
}) => {
  const [copiedId, setCopiedId] = React.useState<string | null>(null);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const samplePills = [
    { label: 'I am feeling overwhelmed right now', prompt: 'I am feeling overwhelmed right now and need grounding support.' },
    { label: 'Help me handle a sudden craving', prompt: 'I am experiencing a sudden craving. Guide me through urge surfing.' },
    { label: 'Guide me through box breathing', prompt: 'Please guide me through a 4-4-4 box breathing exercise.' },
    { label: 'Connect with my support circle', prompt: 'Help me draft a quick update message for my sponsor.' }
  ];

  // Auto-scroll helper on new messages or streaming chunks
  React.useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streamingText, messagesEndRef]);

  return (
    <div className="flex-1 flex flex-col h-full min-h-0 bg-slate-950 text-slate-100 overflow-hidden relative font-sans w-full">
      {/* Main Messages Thread Container */}
      <div className="flex-1 overflow-y-auto scroll-smooth p-4 sm:p-8 space-y-6 scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-transparent">
        <div className="max-w-4xl mx-auto w-full space-y-6 min-h-full flex flex-col justify-between">
          <div>
            {/* Milestone Toast Banner */}
            {milestoneBanner && (
              <div className="bg-gradient-to-r from-amber-950/90 via-yellow-950/80 to-slate-900 border border-amber-500/40 rounded-2xl p-4 text-slate-100 flex items-center justify-between shadow-2xl animate-fade-in backdrop-blur-md mb-6">
                <div className="flex items-center space-x-3">
                  <Award className="w-6 h-6 text-amber-400 animate-bounce" />
                  <div>
                    <h4 className="font-bold text-sm text-amber-200">{milestoneBanner.title}</h4>
                    <p className="text-xs text-slate-200 mt-0.5">{milestoneBanner.acknowledgment_text}</p>
                  </div>
                </div>
                {onDismissMilestone && (
                  <button
                    onClick={onDismissMilestone}
                    className="p-1.5 text-amber-300 hover:text-white bg-amber-900/50 hover:bg-amber-900/80 rounded-xl transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            )}

            {/* Empty State Centered Hero Section */}
            {messages.length === 0 && !streamingText ? (
              <div className="my-auto flex flex-col items-center justify-center text-center max-w-xl mx-auto space-y-8 py-16 animate-fade-in">
                <div className="relative flex items-center justify-center">
                  <div className="absolute w-28 h-28 rounded-full bg-emerald-500/20 blur-xl animate-pulse" />
                  <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-emerald-600 via-teal-500 to-cyan-400 flex items-center justify-center text-white shadow-2xl shadow-emerald-500/30 border border-emerald-400/30">
                    <Sparkles className="w-8 h-8" />
                  </div>
                </div>

                <div className="space-y-3">
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                    Welcome, {userName}. How can I support you today?
                  </h2>
                  <p className="text-sm text-slate-400 max-w-md mx-auto leading-relaxed">
                    Gemini AI provides instant cognitive load triage, grounded coping strategies, and live voice interaction.
                  </p>
                </div>

                {/* Centered Initial Suggestion Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full text-left">
                  {samplePills.map((pill, idx) => (
                    <button
                      key={idx}
                      onClick={() => onSendMessage(pill.prompt)}
                      className="p-4 bg-slate-900/80 hover:bg-slate-900 border border-slate-800 hover:border-emerald-500/50 rounded-2xl transition-all duration-300 group shadow-lg text-xs space-y-1.5 backdrop-blur-md transform hover:-translate-y-0.5"
                    >
                      <div className="flex items-center justify-between font-semibold text-slate-200 group-hover:text-emerald-400 transition-colors">
                        <span>{pill.label}</span>
                        <Compass className="w-3.5 h-3.5 text-slate-500 group-hover:text-emerald-400 transition-colors" />
                      </div>
                    </button>
                  ))}
                </div>

                {/* Launch Live Voice Mode Button */}
                <button
                  onClick={onOpenVoiceMode}
                  className="flex items-center space-x-2.5 bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-bold px-6 py-3 rounded-2xl shadow-xl shadow-emerald-600/20 transition-all transform hover:scale-105 active:scale-95 text-xs tracking-wide border border-emerald-400/30"
                >
                  <Mic className="w-4 h-4" />
                  <span>Launch Gemini Live Voice Mode</span>
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'} space-y-2`}
                  >
                    <div
                      className={`max-w-2xl rounded-3xl p-5 shadow-xl text-sm leading-relaxed transition-all duration-300 ${
                        msg.role === 'user'
                          ? 'bg-indigo-600 text-white rounded-br-none shadow-indigo-950/40'
                          : currentBranch === 'crisis'
                          ? 'bg-slate-900/90 border border-rose-500/40 text-slate-100 rounded-bl-none shadow-rose-950/20 backdrop-blur-md'
                          : 'bg-slate-900/90 border border-slate-800 text-slate-100 rounded-bl-none shadow-black/40 backdrop-blur-md'
                      }`}
                    >
                      {/* Message Card Header */}
                      <div className="flex items-center justify-between text-[11px] font-medium text-slate-400 mb-2 border-b border-slate-800/80 pb-2">
                        <div className="flex items-center space-x-1.5">
                          {msg.role === 'assistant' ? (
                            <>
                              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                              <span className="font-semibold text-emerald-400">Gemini 2.5 Flash</span>
                            </>
                          ) : (
                            <>
                              <Heart className="w-3.5 h-3.5 text-indigo-300" />
                              <span className="font-semibold text-slate-200">{userName}</span>
                            </>
                          )}
                        </div>
                        {msg.role === 'assistant' && (
                          <button
                            onClick={() => handleCopy(msg.content, msg.id)}
                            className="text-slate-400 hover:text-slate-200 transition-colors p-1"
                            title="Copy response"
                          >
                            {copiedId === msg.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                          </button>
                        )}
                      </div>

                      <p className="leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                    </div>

                    {/* Emergency Crisis Cards */}
                    {msg.role === 'assistant' && msg.risk_assessment && (
                      <div className="w-full max-w-2xl mt-3 space-y-3">
                        {msg.risk_assessment.emergency_script && (
                          <EmergencyScriptCard script={msg.risk_assessment.emergency_script} />
                        )}
                        {msg.risk_assessment.caregiver_alert && (
                          <CaregiverAlertDraftCard
                            alertId={msg.risk_assessment.caregiver_alert.id}
                            alertText={msg.risk_assessment.caregiver_alert.alert_text}
                          />
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Enhanced Glowing Streaming Response UI */}
            {streamingText && (
              <div className="flex flex-col items-start space-y-2 mt-6 animate-fade-in">
                <div className="max-w-2xl rounded-3xl p-5 bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border border-emerald-500/60 shadow-xl shadow-emerald-500/10 text-slate-100 rounded-bl-none text-sm leading-relaxed backdrop-blur-md relative overflow-hidden">
                  <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-500 animate-pulse" />
                  <div className="flex items-center justify-between text-xs font-semibold text-emerald-400 mb-2 border-b border-emerald-500/20 pb-2">
                    <div className="flex items-center space-x-2">
                      <Sparkles className="w-4 h-4 text-emerald-400 animate-spin" />
                      <span>Gemini Live Streaming...</span>
                    </div>
                    <span className="text-[10px] text-emerald-300 font-mono px-2 py-0.5 bg-emerald-500/10 rounded-full border border-emerald-500/30">
                      Real-time SSE
                    </span>
                  </div>
                  <p className="whitespace-pre-wrap leading-relaxed font-sans">
                    {streamingText}
                    <span className="inline-block w-2 h-4 ml-1 bg-emerald-400 animate-pulse align-middle" />
                  </p>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        </div>
      </div>

      {/* Pinned Fixed Bottom Input & Suggestions Container */}
      <div className="flex-shrink-0 bg-slate-950 border-t border-slate-800/80 backdrop-blur-xl z-20 w-full shadow-2xl">
        {/* Dynamic LLM Follow-Up Query Suggestions */}
        {nextSuggestedQueries.length > 0 && (
          <div className="px-6 py-2.5 bg-slate-900/90 border-b border-slate-800/60">
            <div className="max-w-4xl mx-auto space-y-2">
              <div className="text-[11px] font-bold text-indigo-400 uppercase tracking-wider flex items-center space-x-1.5">
                <HelpCircle className="w-3.5 h-3.5 text-indigo-400" />
                <span>Suggested Follow-up Questions (Dynamic AI Triage)</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {nextSuggestedQueries.map((query, idx) => (
                  <button
                    key={idx}
                    onClick={() => onSendMessage(query)}
                    className="bg-indigo-950/60 hover:bg-indigo-900/80 border border-indigo-500/40 text-indigo-200 text-xs px-3.5 py-1.5 rounded-xl transition-all shadow-md font-medium text-left"
                  >
                    <span>{query}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Recommended Coping Chips */}
        {copingSuggestions.length > 0 && (
          <div className="px-6 py-2 bg-slate-900/90 border-b border-slate-800/60 space-y-2">
            <div className="max-w-4xl mx-auto space-y-2">
              <div className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider flex items-center space-x-1.5">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Recommended Coping Actions (Grounded in your history)</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {copingSuggestions.map((suggestion, idx) => (
                  <button
                    key={idx}
                    onClick={() => onSendMessage(`Help me try this coping strategy: ${suggestion}`)}
                    className="bg-slate-800/90 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs px-3.5 py-1.5 rounded-xl transition-all shadow-md flex items-center space-x-1.5 font-medium"
                  >
                    <span>{suggestion}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Matched Educational Resources */}
        {matchedResources.length > 0 && (
          <div className="px-6 py-2 bg-slate-900/60 border-b border-slate-800/60 flex items-center justify-center">
            <div className="max-w-4xl w-full flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-semibold text-slate-400 flex items-center space-x-1 flex-shrink-0">
                <BookOpen className="w-3.5 h-3.5 text-cyan-400" />
                <span>Educational Guides:</span>
              </span>
              {matchedResources.map((res) => (
                <a
                  key={res.id}
                  href={res.content_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-slate-800/80 hover:bg-slate-700 text-cyan-300 text-xs px-3 py-1 rounded-lg flex-shrink-0 transition-colors border border-slate-700 font-medium"
                >
                  {res.title}
                </a>
              ))}
            </div>
          </div>
        )}

        {/* Floating Input Bar */}
        <div className="p-4 sm:p-5 flex items-center justify-center">
          <div className="max-w-4xl w-full flex items-center space-x-3">
            <button
              onClick={onOpenVoiceMode}
              title="Open Gemini Live Voice Mode"
              className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-600 via-teal-500 to-cyan-400 hover:from-emerald-500 hover:to-cyan-300 text-white flex items-center justify-center shadow-lg shadow-emerald-600/30 transition-all transform hover:scale-105 active:scale-95 flex-shrink-0 border border-emerald-400/30"
            >
              <Mic className="w-5 h-5" />
            </button>

            <div className="flex-1 flex items-center space-x-3 bg-slate-900/90 border border-slate-800 rounded-2xl px-4 py-3 shadow-inner focus-within:border-emerald-500/60 focus-within:ring-1 focus-within:ring-emerald-500/40 transition-all">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && onSendMessage()}
                placeholder="Ask Gemini anything or launch Live Voice Mode..."
                className="flex-1 bg-transparent text-sm text-slate-100 placeholder-slate-500 focus:outline-none"
              />
              <button
                onClick={() => onSendMessage()}
                disabled={!inputText.trim() || isProcessing}
                className="w-8 h-8 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white disabled:opacity-30 flex items-center justify-center transition-all shadow-md"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
