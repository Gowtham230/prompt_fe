import { create } from 'zustand';
import type { User } from '../types/api';

interface StoreState {
  user: User | null;
  currentConversationId: string | null;
  isListening: boolean;
  isSpeaking: boolean;
  isLiveVoiceMode: boolean;
  currentRiskLevel: 'none' | 'low' | 'moderate' | 'high' | 'emergency';
  currentBranch: 'crisis' | 'routine';
  isPrivate: boolean;
  activeSafetyCheckId: string | null;
  activeTab: 'recovery' | 'caregiver';

  setUser: (user: User | null) => void;
  setCurrentConversationId: (id: string | null) => void;
  setIsListening: (isListening: boolean) => void;
  setIsSpeaking: (isSpeaking: boolean) => void;
  setIsLiveVoiceMode: (isLive: boolean) => void;
  setCurrentRiskLevel: (risk: 'none' | 'low' | 'moderate' | 'high' | 'emergency') => void;
  setCurrentBranch: (branch: 'crisis' | 'routine') => void;
  setIsPrivate: (isPrivate: boolean) => void;
  setActiveSafetyCheckId: (id: string | null) => void;
  setActiveTab: (tab: 'recovery' | 'caregiver') => void;
}

export const useStore = create<StoreState>((set) => ({
  user: null,
  currentConversationId: null,
  isListening: false,
  isSpeaking: false,
  isLiveVoiceMode: true, // Default to Gemini Live Voice Mode enabled
  currentRiskLevel: 'none',
  currentBranch: 'routine',
  isPrivate: false,
  activeSafetyCheckId: null,
  activeTab: 'recovery',

  setUser: (user) => set({ user }),
  setCurrentConversationId: (id) => set({ currentConversationId: id }),
  setIsListening: (isListening) => set({ isListening }),
  setIsSpeaking: (isSpeaking) => set({ isSpeaking }),
  setIsLiveVoiceMode: (isLive) => set({ isLiveVoiceMode: isLive }),
  setCurrentRiskLevel: (risk) => set({ currentRiskLevel: risk }),
  setCurrentBranch: (branch) => set({ currentBranch: branch }),
  setIsPrivate: (isPrivate) => set({ isPrivate }),
  setActiveSafetyCheckId: (id) => set({ activeSafetyCheckId: id }),
  setActiveTab: (tab) => set({ activeTab: tab }),
}));
