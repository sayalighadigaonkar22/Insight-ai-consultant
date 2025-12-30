
import React from 'react';
import { Language } from '../types';

interface Props {
  current: Language;
  onSelect: (lang: Language) => void;
}

const LanguageSelector: React.FC<Props> = ({ current, onSelect }) => {
  return (
    <div className="flex space-x-2 bg-slate-100 p-1 rounded-lg">
      {Object.values(Language).map((lang) => (
        <button
          key={lang}
          onClick={() => onSelect(lang)}
          className={`px-4 py-2 rounded-md transition-all duration-200 text-sm font-medium ${
            current === lang
              ? 'bg-white shadow-sm text-purple-900'
              : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          {lang}
        </button>
      ))}
    </div>
  );
};

export default LanguageSelector;
