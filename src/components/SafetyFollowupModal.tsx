import React from 'react';
import { useResolveSafety } from '../hooks/useConversation';
import { ShieldAlert, CheckCircle2, AlertTriangle, Mic } from 'lucide-react';

interface SafetyFollowupModalProps {
  assessmentId: string;
  reasoning?: string;
  onClose: () => void;
}

export const SafetyFollowupModal: React.FC<SafetyFollowupModalProps> = ({
  assessmentId,
  reasoning,
  onClose,
}) => {
  const resolveSafety = useResolveSafety();

  const handleResolve = async (safe: boolean) => {
    try {
      await resolveSafety.mutateAsync({ assessmentId, isSafe: safe });
      onClose();
    } catch (err) {
      console.error('Failed to resolve safety check:', err);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
      <div className="bg-gradient-to-b from-slate-900 to-rose-950/90 border-2 border-rose-500/50 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl space-y-6 text-center">
        <div className="w-16 h-16 rounded-full bg-rose-500/20 border border-rose-500/40 flex items-center justify-center mx-auto text-rose-400 animate-pulse">
          <ShieldAlert className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <span className="text-xs font-semibold tracking-wider text-rose-400 uppercase bg-rose-950/80 border border-rose-800/60 px-3 py-1 rounded-full">
            Active Safety Follow-up Loop
          </span>
          <h3 className="text-2xl font-bold text-white">Are you safe right now?</h3>
          <p className="text-sm text-slate-300">
            {reasoning || "We noticed an earlier high-stress moment. You get to close your own safety episode."}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            onClick={() => handleResolve(true)}
            disabled={resolveSafety.isPending}
            className="flex-1 flex items-center justify-center space-x-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-3.5 px-5 rounded-2xl shadow-lg transition-all transform hover:scale-[1.02] active:scale-95 text-sm"
          >
            <CheckCircle2 className="w-5 h-5" />
            <span>Yes, I am safe now</span>
          </button>

          <button
            onClick={() => handleResolve(false)}
            disabled={resolveSafety.isPending}
            className="flex-1 flex items-center justify-center space-x-2 bg-rose-700 hover:bg-rose-600 text-white font-semibold py-3.5 px-5 rounded-2xl shadow-lg transition-all transform hover:scale-[1.02] active:scale-95 text-sm"
          >
            <AlertTriangle className="w-5 h-5" />
            <span>No, I need support</span>
          </button>
        </div>

        <div className="text-xs text-slate-400 flex items-center justify-center space-x-1">
          <Mic className="w-3.5 h-3.5 text-rose-400" />
          <span>You can also speak your answer aloud</span>
        </div>
      </div>
    </div>
  );
};
