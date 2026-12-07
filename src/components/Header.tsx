import React from 'react';
import { CharacterProfile } from '../types';
import { Sun, Moon, Sparkles, ChevronDown } from 'lucide-react';

interface HeaderProps {
  activeCharacter: CharacterProfile;
  charactersList: CharacterProfile[];
  onSelectCharacter: (id: string) => void;
  onOpenLibrary: () => void;
  onNewCharacter: () => void;
  onOpenAIModal: () => void;
  onExportJSON: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeCharacter,
  charactersList,
  onSelectCharacter,
  onOpenLibrary,
  onNewCharacter,
  onOpenAIModal,
  onExportJSON,
  theme,
  onToggleTheme,
}) => {
  return (
    <header className="sticky top-0 z-30 h-14 bg-white/90 dark:bg-zinc-950/90 backdrop-blur-md border-b border-zinc-200 dark:border-zinc-800/90">
      <div className="max-w-[1440px] mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-6">
        {/* Zone 1: Single-element Brand Wordmark */}
        <span className="font-display text-base font-semibold tracking-tight text-zinc-950 dark:text-zinc-50 whitespace-nowrap shrink-0">
          Erotic Character Architect
        </span>

        {/* Zone 2: Clean Single-Line Studio Links */}
        <nav className="hidden md:flex items-center gap-6 text-[13px] font-medium text-zinc-600 dark:text-zinc-400">
          <div className="relative flex items-center">
            <select
              aria-label="Active character"
              value={activeCharacter.id}
              onChange={(e) => onSelectCharacter(e.target.value)}
              className="appearance-none bg-transparent pr-5 py-1 text-[13px] font-semibold text-zinc-900 dark:text-zinc-100 hover:text-rose-600 dark:hover:text-rose-400 focus:outline-none cursor-pointer max-w-[190px] truncate"
            >
              {charactersList.map((char) => (
                <option
                  key={char.id}
                  value={char.id}
                  className="bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100"
                >
                  {char.name || 'Untitled Profile'}
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-zinc-400 pointer-events-none -ml-4" />
          </div>

          <span className="text-zinc-300 dark:text-zinc-700" aria-hidden="true">/</span>

          <button
            type="button"
            onClick={onOpenLibrary}
            className="hover:text-zinc-950 dark:hover:text-zinc-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            Library ({charactersList.length})
          </button>

          <button
            type="button"
            onClick={onNewCharacter}
            className="hover:text-zinc-950 dark:hover:text-zinc-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            New Profile
          </button>

          <button
            type="button"
            onClick={onExportJSON}
            className="hover:text-zinc-950 dark:hover:text-zinc-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            Export JSON
          </button>
        </nav>

        {/* Zone 3: Theme Toggle + Single Primary Action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenLibrary}
            className="md:hidden px-2.5 py-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white cursor-pointer whitespace-nowrap"
          >
            Library
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-zinc-500 hover:text-zinc-950 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:text-zinc-100 dark:hover:bg-zinc-900 transition-colors cursor-pointer"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={onOpenAIModal}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-zinc-950 hover:bg-rose-600 dark:bg-zinc-100 dark:hover:bg-rose-500 text-white dark:text-zinc-950 dark:hover:text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Studio</span>
          </button>
        </div>
      </div>
    </header>
  );
};
