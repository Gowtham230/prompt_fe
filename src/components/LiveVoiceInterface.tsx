import React, { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, X, Volume2, Sparkles, Radio, Wifi, WifiOff } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { useStore } from '../store/useStore';

interface LiveVoiceInterfaceProps {
  isOpen: boolean;
  onClose: () => void;
  conversationId: string | null;
  isPrivate: boolean;
}

export const LiveVoiceInterface: React.FC<LiveVoiceInterfaceProps> = ({
  isOpen,
  onClose,
  conversationId,
  isPrivate,
}) => {
  const queryClient = useQueryClient();

  const {
    isListening,
    isSpeaking,
    currentBranch,
    setIsListening,
    setIsSpeaking,
    setCurrentBranch,
    setCurrentRiskLevel,
    setCurrentConversationId,
  } = useStore();

  const [wsStatus, setWsStatus] = useState<'connecting' | 'connected' | 'disconnected'>('disconnected');
  const [userTranscript, setUserTranscript] = useState('');
  const [assistantReply, setAssistantReply] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const wsRef = useRef<WebSocket | null>(null);
  const recognitionRef = useRef<any>(null);

  // Initialize WebSocket Connection for Live Voice Interaction
  useEffect(() => {
    if (!isOpen) {
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
      return;
    }

    const host = window.location.hostname;
    const wsUrl = `ws://${host}:8000/api/ws/live-voice/${conversationId || 'new'}`;

    setWsStatus('connecting');
    const ws = new WebSocket(wsUrl);

    ws.onopen = () => {
      setWsStatus('connected');
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);

        if (data.type === 'conversation_created') {
          setCurrentConversationId(data.conversation_id);
          queryClient.invalidateQueries({ queryKey: ['conversations'] });
        } else if (data.type === 'chunk') {
          setIsProcessing(false);
          setAssistantReply((prev) => prev + data.text);
        } else if (data.type === 'metadata') {
          setIsProcessing(false);
          const isCrisis = data.branch === 'crisis';
          setCurrentBranch(isCrisis ? 'crisis' : 'routine');
          setCurrentRiskLevel(data.risk_assessment?.risk_level || 'none');

          const replyToSpeak = data.risk_assessment?.reasoning
            ? assistantReply || `I am right here with you, Gowtham. Let's take a slow breath together.`
            : assistantReply || `I hear you. Take a slow breath.`;
          
          speakText(replyToSpeak);

          queryClient.invalidateQueries({ queryKey: ['messages', conversationId] });
          queryClient.invalidateQueries({ queryKey: ['conversations'] });
          queryClient.invalidateQueries({ queryKey: ['caregiver-alerts-pending'] });
        }
      } catch (err) {
        console.error('Error handling WebSocket message:', err);
      }
    };

    ws.onerror = () => setWsStatus('disconnected');
    ws.onclose = () => setWsStatus('disconnected');

    wsRef.current = ws;

    return () => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.close();
      }
    };
  }, [isOpen, conversationId]);

  // Speech Synthesis Helper
  const speakText = (text: string) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.95;
    utterance.pitch = 1.05;

    const voices = window.speechSynthesis.getVoices();
    const naturalVoice = voices.find(
      (v) => v.lang.startsWith('en') && (v.name.includes('Natural') || v.name.includes('Google') || v.name.includes('Samantha'))
    );
    if (naturalVoice) utterance.voice = naturalVoice;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => {
      setIsSpeaking(false);
      if (isOpen && recognitionRef.current) {
        setTimeout(() => {
          try {
            recognitionRef.current.start();
          } catch (e) {}
        }, 400);
      }
    };
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  // Web Speech API Recognition
  useEffect(() => {
    if (!isOpen) return;

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    const rec = new SpeechRecognition();
    rec.continuous = false;
    rec.interimResults = false;
    rec.lang = 'en-US';

    rec.onstart = () => setIsListening(true);

    rec.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setIsListening(false);
      if (transcript.trim() && wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        setUserTranscript(transcript);
        setAssistantReply('');
        setIsProcessing(true);

        wsRef.current.send(
          JSON.stringify({
            type: 'voice_transcript',
            content: transcript,
            is_private: isPrivate,
          })
        );
      }
    };

    rec.onerror = () => setIsListening(false);
    rec.onend = () => setIsListening(false);

    recognitionRef.current = rec;

    try {
      rec.start();
    } catch (e) {}

    return () => {
      try {
        rec.stop();
      } catch (e) {}
    };
  }, [isOpen, isPrivate]);

  const toggleListening = () => {
    if (!recognitionRef.current) return;
    if (isListening) {
      recognitionRef.current.stop();
    } else {
      try {
        recognitionRef.current.start();
      } catch (err) {
        console.error('Failed to start mic', err);
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950 flex flex-col items-center justify-between p-6 sm:p-10 select-none animate-fade-in font-sans">
      {/* 21st.dev Header Bar */}
      <div className="w-full max-w-4xl flex items-center justify-between z-10">
        <div className="flex items-center space-x-3 bg-slate-900/80 border border-slate-800 px-4 py-2 rounded-2xl text-xs backdrop-blur-xl shadow-xl">
          <Sparkles className="w-4 h-4 text-emerald-400 animate-spin" />
          <span className="font-bold text-slate-200">Gemini Live Voice</span>
          <div className="flex items-center space-x-1 pl-2 border-l border-slate-700">
            {wsStatus === 'connected' ? (
              <Wifi className="w-3.5 h-3.5 text-emerald-400" />
            ) : (
              <WifiOff className="w-3.5 h-3.5 text-slate-500" />
            )}
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-11 h-11 rounded-2xl bg-slate-900/80 border border-slate-800 text-slate-400 hover:text-white flex items-center justify-center transition-all shadow-xl hover:border-slate-700"
          title="Exit Voice Mode"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* 21st.dev Style Glowing HSL Soundwave Orb */}
      <div className="flex-1 flex flex-col items-center justify-center my-auto space-y-10 z-10">
        <div className="relative flex items-center justify-center">
          {/* Animated Wave Pulsing Rings */}
          {(isListening || isSpeaking || isProcessing) && (
            <>
              <div
                className={`absolute w-72 h-72 rounded-full opacity-25 animate-ping ${
                  isSpeaking
                    ? 'bg-emerald-500'
                    : currentBranch === 'crisis'
                    ? 'bg-rose-500'
                    : 'bg-indigo-500'
                }`}
                style={{ animationDuration: '2.5s' }}
              />
              <div
                className={`absolute w-96 h-96 rounded-full opacity-15 animate-pulse ${
                  isSpeaking
                    ? 'bg-teal-400'
                    : currentBranch === 'crisis'
                    ? 'bg-amber-500'
                    : 'bg-cyan-500'
                }`}
              />
            </>
          )}

          {/* Interactive Glowing Orb */}
          <div
            onClick={toggleListening}
            className={`w-52 h-52 sm:w-64 sm:h-64 rounded-full flex items-center justify-center cursor-pointer shadow-2xl transition-all duration-700 transform hover:scale-105 active:scale-95 ${
              isSpeaking
                ? 'bg-gradient-to-tr from-emerald-500 via-teal-400 to-cyan-300 shadow-emerald-500/50 ring-8 ring-emerald-500/20'
                : isListening
                ? 'bg-gradient-to-tr from-indigo-600 via-purple-500 to-pink-500 shadow-purple-500/50 ring-8 ring-purple-500/20 animate-pulse'
                : isProcessing
                ? 'bg-gradient-to-tr from-amber-500 via-yellow-400 to-orange-500 shadow-amber-500/50 ring-8 ring-amber-500/20 animate-spin'
                : 'bg-gradient-to-tr from-slate-800 to-slate-900 border border-slate-700 shadow-black'
            }`}
          >
            <div className="w-44 h-44 sm:w-56 sm:h-56 rounded-full bg-slate-950/80 backdrop-blur-xl flex flex-col items-center justify-center text-white shadow-inner space-y-3">
              {isSpeaking ? (
                <Volume2 className="w-14 h-14 text-emerald-400 animate-bounce" />
              ) : isListening ? (
                <Mic className="w-14 h-14 text-purple-400 animate-pulse" />
              ) : isProcessing ? (
                <Radio className="w-14 h-14 text-amber-400 animate-spin" />
              ) : (
                <MicOff className="w-14 h-14 text-slate-500" />
              )}

              {/* Dynamic Sound Spectrum Frequency Equalizer */}
              {(isListening || isSpeaking) && (
                <div className="flex items-center space-x-1 pt-1">
                  <span className="w-1 h-3 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-1 h-5 bg-teal-300 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-1 h-2 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  <span className="w-1 h-6 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '450ms' }} />
                  <span className="w-1 h-3 bg-teal-300 rounded-full animate-bounce" style={{ animationDelay: '200ms' }} />
                </div>
              )}

              <span className="text-xs font-bold tracking-wider text-slate-300">
                {isSpeaking
                  ? 'Gemini Speaking'
                  : isListening
                  ? 'Listening to Gowtham...'
                  : isProcessing
                  ? 'Thinking...'
                  : 'Tap Orb to Speak'}
              </span>
            </div>
          </div>
        </div>

        {/* Real-Time Live Subtitle Overlay */}
        <div className="max-w-xl text-center space-y-3 px-4">
          {userTranscript && (
            <p className="text-xs text-indigo-300 font-semibold animate-fade-in">
              " {userTranscript} "
            </p>
          )}

          {assistantReply ? (
            <p className="text-base sm:text-lg font-medium text-slate-100 leading-relaxed drop-shadow-md backdrop-blur-md bg-slate-900/60 p-4 rounded-2xl border border-slate-800">
              {assistantReply}
            </p>
          ) : (
            <p className="text-xs text-slate-400">
              {isListening
                ? 'Speak naturally to Gowtham’s Gemini Recovery Guide...'
                : 'Tap the glowing orb to speak hands-free.'}
            </p>
          )}
        </div>
      </div>

      {/* 21st.dev Style Floating Controls */}
      <div className="w-full max-w-md flex items-center justify-center space-x-6 z-10 pb-4">
        <button
          onClick={toggleListening}
          className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-xl transition-all transform hover:scale-105 active:scale-95 ${
            isListening
              ? 'bg-rose-600 text-white ring-4 ring-rose-500/40'
              : 'bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-800'
          }`}
        >
          {isListening ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
        </button>

        <button
          onClick={onClose}
          className="px-6 py-3.5 rounded-2xl bg-rose-700 hover:bg-rose-600 text-white font-bold text-xs tracking-wide shadow-xl transition-all transform hover:scale-105 active:scale-95 border border-rose-600/30"
        >
          End Voice Session
        </button>
      </div>
    </div>
  );
};
