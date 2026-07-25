import React from 'react';
import { useApproveAlert, useSuppressAlert } from '../hooks/useConversation';
import { BellRing, Check, X } from 'lucide-react';

interface CaregiverAlertDraftCardProps {
  alertId: string;
  alertText: string;
  caregiverName?: string;
}

export const CaregiverAlertDraftCard: React.FC<CaregiverAlertDraftCardProps> = ({
  alertId,
  alertText,
  caregiverName = 'Sarah Mercer (Caregiver)',
}) => {
  const approveAlert = useApproveAlert();
  const suppressAlert = useSuppressAlert();

  return (
    <div className="my-4 bg-gradient-to-r from-amber-950/70 to-slate-900 border border-amber-500/40 rounded-2xl p-5 shadow-xl space-y-3 animate-fade-in">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2 text-amber-400 font-semibold text-sm">
          <BellRing className="w-4 h-4 text-amber-400 animate-bounce" />
          <span>Caregiver Notification Draft (Approval Needed)</span>
        </div>
        <span className="text-xs bg-amber-500/20 text-amber-300 px-2.5 py-0.5 rounded-full font-medium">
          Pending
        </span>
      </div>

      <p className="text-xs text-slate-300">
        Should I let <strong className="text-amber-300 font-medium">{caregiverName}</strong> know?
      </p>

      <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3 text-xs text-slate-200 leading-relaxed font-mono">
        "{alertText}"
      </div>

      <div className="flex items-center space-x-3 pt-1">
        <button
          onClick={() => approveAlert.mutate(alertId)}
          disabled={approveAlert.isPending}
          className="flex-1 flex items-center justify-center space-x-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-medium py-2 px-3 rounded-xl text-xs transition-colors"
        >
          <Check className="w-4 h-4" />
          <span>Approve & Notify</span>
        </button>

        <button
          onClick={() => suppressAlert.mutate(alertId)}
          disabled={suppressAlert.isPending}
          className="flex-1 flex items-center justify-center space-x-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium py-2 px-3 rounded-xl text-xs border border-slate-700 transition-colors"
        >
          <X className="w-4 h-4" />
          <span>Keep Internal (Dismiss)</span>
        </button>
      </div>
    </div>
  );
};
