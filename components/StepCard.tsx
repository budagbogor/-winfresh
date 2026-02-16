import React from 'react';
import { StepProps } from '../types';

export const StepCard: React.FC<StepProps> = ({ number, title, children }) => {
  return (
    <div className="flex gap-4 p-4 rounded-xl bg-slate-800/50 border border-slate-700 hover:border-cyan-500/50 transition-colors">
      <div className="flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-full bg-cyan-500/10 text-cyan-400 font-bold font-mono border border-cyan-500/20">
        {number}
      </div>
      <div>
        <h3 className="font-semibold text-slate-200 mb-1">{title}</h3>
        <div className="text-slate-400 text-sm leading-relaxed">
          {children}
        </div>
      </div>
    </div>
  );
};