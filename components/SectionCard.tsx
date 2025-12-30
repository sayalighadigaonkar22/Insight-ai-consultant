
import React from 'react';

interface Props {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  accentColor: string;
}

const SectionCard: React.FC<Props> = ({ title, icon, children, accentColor }) => {
  return (
    <div className="bg-white rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 overflow-hidden transition-all duration-500 hover:shadow-[0_20px_50px_rgba(0,0,0,0.1)] hover:-translate-y-1">
      <div className={`h-1.5 w-full ${accentColor}`}></div>
      <div className="p-8 md:p-10">
        <div className="flex items-center space-x-4 mb-8">
          <div className={`p-3 rounded-2xl ${accentColor.replace('bg-', 'bg-opacity-10 ')} flex items-center justify-center`}>
            {icon}
          </div>
          <h2 className="text-xs font-black text-slate-800 uppercase tracking-[0.2em]">{title}</h2>
        </div>
        <div className="content-area text-slate-600 leading-relaxed">
          {children}
        </div>
      </div>
    </div>
  );
};

export default SectionCard;
