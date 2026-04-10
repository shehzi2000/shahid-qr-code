import React from 'react';
import { useTheme } from '../contexts/ThemeContext';
import { Palette, Check } from 'lucide-react';

export default function Settings() {
  const { theme, setTheme } = useTheme();

  const themes = [
    { id: 'indigo', name: 'Indigo (Default)', colorClass: 'bg-[#4f46e5]' },
    { id: 'emerald', name: 'Emerald', colorClass: 'bg-[#059669]' },
    { id: 'rose', name: 'Rose', colorClass: 'bg-[#e11d48]' },
    { id: 'amber', name: 'Amber', colorClass: 'bg-[#d97706]' },
  ];

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-gray-900 flex items-center gap-2">
          <Palette className="h-6 w-6 text-primary-600" />
          Appearance Settings
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Customize the look and feel of your application.
        </p>
      </div>

      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4">Color Theme</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {themes.map((t) => (
            <button
              key={t.id}
              onClick={() => setTheme(t.id as any)}
              className={`relative flex flex-col items-center p-4 border-2 rounded-xl transition-all ${
                theme === t.id ? 'border-primary-600 bg-primary-50' : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className={`w-10 h-10 rounded-full ${t.colorClass} mb-3 shadow-sm`} />
              <span className="text-sm font-medium text-gray-900">{t.name}</span>
              {theme === t.id && (
                <div className="absolute top-2 right-2">
                  <Check className="h-4 w-4 text-primary-600" />
                </div>
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
