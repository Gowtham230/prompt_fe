import React, { useState } from 'react';
import { useSaveScript, useRegenerateScript } from '../hooks/useConversation';
import { ShieldAlert, Copy, RefreshCw, BookmarkCheck, Check } from 'lucide-react';
import type { EmergencyScript } from '../types/api';

interface EmergencyScriptCardProps {
  script: EmergencyScript;
}

export const EmergencyScriptCard: React.FC<EmergencyScriptCardProps> = ({ script }) => {
  const [copied, setCopied] = useState(false);
  const saveScript = useSaveScript();
  const regenerateScript = useRegenerateScript();

  const handleCopy = () => {
    navigator.clipboard.writeText(script.script_text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="my-4 bg-gradient-to-r from-rose-950/80 to-slate-900 border-2 border-rose-500/50 rounded-2xl p-5 shadow-2xl space-y-4 animate-fade-in">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2 text-rose-400 font-bold text-sm">
          <ShieldAlert className="w-5 h-5 text-rose-400" />
          <span>Personalized Emergency Support Script</span>
        </div>
        <span
          className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${
            script.status === 'saved'
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
              : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
          }`}
        >
          {script.status === 'saved' ? 'Saved to Safety Plan' : 'Ready to Send'}
        </span>
      </div>

      <p className="text-xs text-slate-300">
        Grounded in your saved emergency contacts (Sarah Mercer, Dr. Marcus Vance) and your current conversation:
      </p>

      <div className="bg-slate-950/90 border border-rose-900/60 rounded-xl p-4 text-xs text-slate-100 font-sans leading-relaxed shadow-inner">
        {script.script_text}
      </div>

      <div className="flex flex-wrap items-center gap-2 pt-1">
        <button
          onClick={handleCopy}
          className="flex-1 min-w-[120px] flex items-center justify-center space-x-1.5 bg-rose-600 hover:bg-rose-500 text-white font-medium py-2 px-3 rounded-xl text-xs transition-all shadow-md"
        >
          {copied ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? 'Copied to Clipboard' : 'Copy Message'}</span>
        </button>

        <button
          onClick={() => regenerateScript.mutate(script.id)}
          disabled={regenerateScript.isPending}
          className="flex items-center justify-center space-x-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium py-2 px-3 rounded-xl text-xs border border-slate-700 transition-colors"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${regenerateScript.isPending ? 'animate-spin' : ''}`} />
          <span>Regenerate</span>
        </button>

        {script.status !== 'saved' && (
          <button
            onClick={() => saveScript.mutate(script.id)}
            disabled={saveScript.isPending}
            className="flex items-center justify-center space-x-1.5 bg-emerald-600/80 hover:bg-emerald-500 text-white font-medium py-2 px-3 rounded-xl text-xs transition-colors"
          >
            <BookmarkCheck className="w-3.5 h-3.5" />
            <span>Save to Plan</span>
          </button>
        )}
      </div>
    </div>
  );
};
