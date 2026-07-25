import { useState, useEffect, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useStore } from './store/useStore';
import {
  useConversations,
  useConversationMessages,
  useMatchedResources,
  useOpenCrisis,
} from './hooks/useConversation';

import { Auth } from './components/Auth';
import { CaregiverPanel } from './components/CaregiverPanel';
import { ChatInterface } from './components/ChatInterface';
import { LiveVoiceInterface } from './components/LiveVoiceInterface';
import { SafetyFollowupModal } from './components/SafetyFollowupModal';
import { MindsetTrackerModal } from './components/MindsetTrackerModal';
import type { Message } from './types/api';

import {
  Mic,
  Shield,
  ShieldOff,
  Plus,
  Sparkles,
  HeartHandshake,
  Flame,
  LogOut,
  User as UserIcon,
  MessageSquare,
  Brain
} from 'lucide-react';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
axios.defaults.withCredentials = true;

export function App() {
  const queryClient = useQueryClient();

  // Zustand Store
  const {
    user,
    setUser,
    currentConversationId,
    currentBranch,
    isPrivate,
    activeTab,
    setCurrentConversationId,
    setCurrentRiskLevel,
    setCurrentBranch,
    setIsPrivate,
    setActiveTab,
  } = useStore();

  // Local State
  const [inputText, setInputText] = useState('');
  const [streamingText, setStreamingText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [loadingSession, setLoadingSession] = useState(true);
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState(false);
  const [isMindsetModalOpen, setIsMindsetModalOpen] = useState(false);
  const [milestoneBanner, setMilestoneBanner] = useState<{ day_count: number; title: string; acknowledgment_text: string } | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Verify session on mount
  useEffect(() => {
    const checkSession = async () => {
      try {
        const response = await axios.get(`${API_URL}/api/auth/me`);
        setUser(response.data);
      } catch (err) {
        console.log("No active custom session, requiring sign in.");
      } finally {
        setLoadingSession(false);
      }
    };
    checkSession();
  }, [setUser]);

  // Clear TanStack Query cache whenever user switches or logs out
  useEffect(() => {
    queryClient.clear();
    setCurrentConversationId(null);
  }, [user?.id, queryClient]);

  const handleSignOut = async () => {
    try {
      await axios.post(`${API_URL}/api/auth/signout`);
    } catch (err) {
      console.error("Sign out error", err);
    } finally {
      queryClient.clear();
      setUser(null);
      setCurrentConversationId(null);
      setCurrentRiskLevel('none');
    }
  };

  const [optimisticMessages, setOptimisticMessages] = useState<Message[]>([]);

  // Queries
  const conversationsQuery = useConversations();
  const messagesQuery = useConversationMessages(currentConversationId);
  const openCrisisQuery = useOpenCrisis();

  const fetchedMessages = messagesQuery.data || [];
  const messages = [...fetchedMessages, ...optimisticMessages];

  // Clear optimistic messages whenever fetched messages update
  useEffect(() => {
    if (fetchedMessages.length > 0) {
      setOptimisticMessages([]);
    }
  }, [fetchedMessages]);

  // Derive last assistant message details
  const lastAssistantMessage = fetchedMessages
    .slice()
    .reverse()
    .find((m) => m.role === 'assistant');
  const activeSignals = lastAssistantMessage?.risk_assessment?.signals || [];
  const copingSuggestions = lastAssistantMessage?.risk_assessment?.coping_suggestions || [];
  const nextSuggestedQueries = lastAssistantMessage?.risk_assessment?.next_suggested_queries || [];

  // Matched resources query
  const resourcesQuery = useMatchedResources(activeSignals);
  const matchedResources = resourcesQuery.data || [];

  // Open crisis safety follow-up trigger
  const openCrisis = openCrisisQuery.data;
  const showSafetyModal = openCrisis?.has_open_crisis && openCrisis.assessment_id;

  // Scroll helper
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streamingText, isProcessing]);

  // Primary messaging function (Streams Gemini response)
  const sendMessage = async (textToSend?: string) => {
    const content = textToSend || inputText;
    if (!content.trim() || isProcessing) return;

    // Instant Optimistic UI Update (0ms lag)
    const userMsg: Message = {
      id: 'temp-' + Date.now(),
      conversation_id: currentConversationId || 'new',
      role: 'user',
      content,
      created_at: new Date().toISOString(),
    };
    setOptimisticMessages((prev) => [...prev, userMsg]);

    setInputText('');
    setStreamingText('');
    setIsProcessing(true);

    try {
      const targetConvId = currentConversationId || 'new';
      const response = await fetch(`${API_URL}/api/conversations/${targetConvId}/messages`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content,
          is_private: isPrivate,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      if (!reader) return;

      let partialText = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const dataStr = line.replace('data: ', '').trim();
            if (!dataStr) continue;

            try {
              const data = JSON.parse(dataStr);

              if (data.type === 'conversation_created') {
                setCurrentConversationId(data.conversation_id);
                queryClient.invalidateQueries({ queryKey: ['conversations'] });
              } else if (data.type === 'chunk') {
                partialText += data.text;
                setStreamingText(partialText);
              } else if (data.type === 'metadata') {
                setStreamingText('');

                const isCrisis = data.branch === 'crisis';
                setCurrentBranch(isCrisis ? 'crisis' : 'routine');
                setCurrentRiskLevel(data.risk_assessment?.risk_level || 'none');

                if (data.milestone) {
                  setMilestoneBanner(data.milestone);
                }

                queryClient.invalidateQueries({ queryKey: ['messages', currentConversationId] });
                queryClient.invalidateQueries({ queryKey: ['conversations'] });
                queryClient.invalidateQueries({ queryKey: ['caregiver-alerts-pending'] });
                queryClient.invalidateQueries({ queryKey: ['milestones'] });
              }
            } catch (e) {
              console.error('Error parsing SSE event', e);
            }
          }
        }
      }
    } catch (err) {
      console.error('Failed to post message:', err);
    } finally {
      setIsProcessing(false);
      queryClient.invalidateQueries({ queryKey: ['messages'] });
    }
  };

  const createNewChat = () => {
    setCurrentConversationId(null);
    setCurrentBranch('routine');
    setCurrentRiskLevel('none');
    setStreamingText('');
  };

  if (loadingSession) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-400">
        <div className="animate-pulse text-sm font-medium flex items-center space-x-2">
          <Sparkles className="w-5 h-5 text-emerald-400 animate-spin" />
          <span>Loading Recovery Platform...</span>
        </div>
      </div>
    );
  }

  // Render Sign In / Sign Up Auth screen if user is signed out
  if (!user) {
    return <Auth />;
  }

  return (
    <div
      className={`h-screen flex flex-col font-sans transition-colors duration-500 overflow-hidden ${
        currentBranch === 'crisis'
          ? 'bg-slate-950 text-slate-100 selection:bg-rose-500/30'
          : 'bg-slate-950 text-slate-100 selection:bg-emerald-500/30'
      }`}
    >
      {/* Top Navigation Bar */}
      <header className="border-b border-slate-800/80 bg-slate-900/90 backdrop-blur-md sticky top-0 z-40 px-4 py-3 flex items-center justify-between shadow-lg flex-shrink-0">
        <div className="flex items-center space-x-3">
          <div
            className={`w-10 h-10 rounded-2xl flex items-center justify-center font-bold text-white shadow-lg transition-transform ${
              currentBranch === 'crisis'
                ? 'bg-gradient-to-tr from-rose-600 to-amber-600 animate-pulse'
                : 'bg-gradient-to-tr from-emerald-600 to-teal-500'
            }`}
          >
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-bold text-base sm:text-lg text-white leading-tight flex items-center space-x-2">
              <span>Recovery Platform</span>
              {currentBranch === 'crisis' && (
                <span className="text-[11px] bg-rose-500/20 text-rose-300 border border-rose-500/40 px-2 py-0.5 rounded-full font-semibold">
                  Crisis Mode
                </span>
              )}
            </h1>
            <p className="text-[11px] text-slate-400">Gemini AI Assistant</p>
          </div>
        </div>

        {/* Navigation Controls */}
        <div className="flex items-center space-x-3">
          {/* Open Live Voice Mode Button */}
          <button
            onClick={() => setIsVoiceModalOpen(true)}
            className="flex items-center space-x-2 bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-semibold px-3.5 py-1.5 rounded-xl text-xs shadow-lg transition-all transform hover:scale-105 active:scale-95"
          >
            <Mic className="w-4 h-4" />
            <span className="hidden sm:inline">Live Voice Mode</span>
          </button>

          {/* Privacy Toggle */}
          <button
            onClick={() => setIsPrivate(!isPrivate)}
            title="Toggle Privacy: Private conversations are never shared with caregivers"
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium transition-all ${
              isPrivate
                ? 'bg-purple-950/80 border-purple-500 text-purple-300 shadow-md'
                : 'bg-slate-800/80 border-slate-700 text-slate-400 hover:text-slate-200'
            }`}
          >
            {isPrivate ? <Shield className="w-4 h-4 text-purple-400" /> : <ShieldOff className="w-4 h-4 text-slate-400" />}
            <span className="hidden sm:inline">{isPrivate ? 'Private Mode ON' : 'Private Mode'}</span>
          </button>

          {/* View Tab Buttons */}
          <div className="bg-slate-800/80 p-1 rounded-xl border border-slate-700 flex items-center space-x-1">
            <button
              onClick={() => setActiveTab('recovery')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center space-x-1.5 ${
                activeTab === 'recovery'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Companion</span>
            </button>
            <button
              onClick={() => setIsMindsetModalOpen(true)}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center space-x-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 shadow-sm"
            >
              <Brain className="w-3.5 h-3.5 text-emerald-400" />
              <span>Mindset Score</span>
            </button>
            <button
              onClick={() => setActiveTab('caregiver')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center space-x-1.5 ${
                activeTab === 'caregiver'
                  ? 'bg-purple-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <HeartHandshake className="w-3.5 h-3.5" />
              <span>Caregiver Portal</span>
            </button>
          </div>

          {/* User Profile & Sign Out */}
          <div className="flex items-center space-x-2 bg-slate-800/80 border border-slate-700 px-3 py-1.5 rounded-xl text-xs">
            <UserIcon className="w-4 h-4 text-emerald-400" />
            <span className="font-semibold text-slate-200 hidden sm:inline">{user.name}</span>
            <button
              onClick={handleSignOut}
              title="Sign Out"
              className="ml-2 text-slate-400 hover:text-rose-400 transition-colors p-0.5"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace Layout */}
      <div className="flex-1 flex overflow-hidden">
        {activeTab === 'caregiver' ? (
          <CaregiverPanel conversationId={currentConversationId} />
        ) : (
          <>
            {/* Sidebar Conversation List */}
            <aside className="w-64 border-r border-slate-800/80 bg-slate-900/60 hidden md:flex flex-col p-4 space-y-4">
              <button
                onClick={createNewChat}
                className="w-full flex items-center justify-center space-x-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-2.5 px-4 rounded-xl shadow-lg transition-all text-xs"
              >
                <Plus className="w-4 h-4" />
                <span>New Session</span>
              </button>

              <div className="flex-1 overflow-y-auto space-y-2">
                <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider px-2">
                  Recent Sessions
                </div>
                {(conversationsQuery.data || []).map((conv) => (
                  <button
                    key={conv.id}
                    onClick={() => setCurrentConversationId(conv.id)}
                    className={`w-full text-left p-3 rounded-xl border transition-all flex items-center justify-between text-xs ${
                      currentConversationId === conv.id
                        ? 'bg-indigo-950/70 border-indigo-500/50 text-white shadow-md'
                        : 'bg-slate-800/40 border-slate-800 text-slate-300 hover:bg-slate-800/80'
                    }`}
                  >
                    <div className="truncate flex-1 mr-2">
                      <div className="font-medium truncate">{conv.title}</div>
                      <div className="text-[10px] text-slate-500">
                        {new Date(conv.created_at).toLocaleDateString()}
                      </div>
                    </div>
                    {conv.is_private && <Shield className="w-3.5 h-3.5 text-purple-400 flex-shrink-0" />}
                  </button>
                ))}
              </div>

              {/* Recovery Milestone Streak Card */}
              <div className="bg-slate-800/80 border border-slate-700/80 rounded-2xl p-3.5 space-y-1.5">
                <div className="flex items-center space-x-2 text-amber-400 font-semibold text-xs">
                  <Flame className="w-4 h-4 text-amber-400" />
                  <span>Recovery Engagement</span>
                </div>
                <div className="flex items-baseline space-x-2">
                  <span className="text-2xl font-bold text-white">{messages.length}</span>
                  <span className="text-xs text-slate-400">Interventions</span>
                </div>
              </div>
            </aside>

            {/* Dedicated Clean Chat Component */}
            <ChatInterface
              userName={user?.name}
              messages={messages}
              streamingText={streamingText}
              inputText={inputText}
              setInputText={setInputText}
              onSendMessage={sendMessage}
              onOpenVoiceMode={() => setIsVoiceModalOpen(true)}
              copingSuggestions={copingSuggestions}
              nextSuggestedQueries={nextSuggestedQueries}
              matchedResources={matchedResources}
              currentBranch={currentBranch}
              isProcessing={isProcessing}
              messagesEndRef={messagesEndRef}
              milestoneBanner={milestoneBanner}
              onDismissMilestone={() => setMilestoneBanner(null)}
            />
          </>
        )}
      </div>

      {/* ChatGPT-Style Live Voice Interface Overlay */}
      <LiveVoiceInterface
        isOpen={isVoiceModalOpen}
        onClose={() => setIsVoiceModalOpen(false)}
        conversationId={currentConversationId}
        isPrivate={isPrivate}
      />

      {/* Active Safety Follow-Up Modal ("Are you safe now?") */}
      {showSafetyModal && (
        <SafetyFollowupModal
          assessmentId={openCrisis.assessment_id!}
          reasoning={openCrisis.reasoning}
          onClose={() => queryClient.invalidateQueries({ queryKey: ['open-crisis'] })}
        />
      )}

      {/* Mindset Evaluation & Master Configurator Modal */}
      <MindsetTrackerModal
        isOpen={isMindsetModalOpen}
        onClose={() => setIsMindsetModalOpen(false)}
        onSelectPrompt={(promptText) => {
          sendMessage(promptText);
        }}
      />
    </div>
  );
}
export default App;
