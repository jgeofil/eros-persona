import React, { useState, useEffect } from 'react';
import { CharacterProfile, ArchitectureType } from '../types';
import {
  X,
  Search,
  Plus,
  Trash2,
  Copy,
  Upload,
  Check,
  FolderOpen,
} from 'lucide-react';

interface CharacterListModalProps {
  isOpen: boolean;
  onClose: () => void;
  characters: CharacterProfile[];
  activeCharacterId: string;
  onSelectCharacter: (id: string) => void;
  onCreateNew: () => void;
  onDuplicateCharacter: (id: string) => void;
  onDeleteCharacter: (id: string) => void;
  onImportJSON: (jsonString: string) => void;
}

const ARCH_FILTERS: { id: 'all' | ArchitectureType; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'conflicted', label: 'Conflicted' },
  { id: 'hybrid', label: 'Hybrid' },
  { id: 'hedonic', label: 'Hedonic' },
];

const getInitials = (name: string) => {
  const cleaned = name.trim();
  if (!cleaned) return '—';
  return cleaned
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
};

const getArchInk = (type: ArchitectureType) => {
  switch (type) {
    case 'conflicted':
      return 'text-rose-600 dark:text-rose-400';
    case 'hybrid':
      return 'text-amber-600 dark:text-amber-400';
    case 'hedonic':
      return 'text-emerald-600 dark:text-emerald-400';
    default:
      return 'text-zinc-500 dark:text-zinc-400';
  }
};

export const CharacterListModal: React.FC<CharacterListModalProps> = ({
  isOpen,
  onClose,
  characters,
  activeCharacterId,
  onSelectCharacter,
  onCreateNew,
  onDuplicateCharacter,
  onDeleteCharacter,
  onImportJSON,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'all' | ArchitectureType>('all');

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const filtered = characters.filter((c) => {
    const q = searchTerm.trim().toLowerCase();
    const matchesSearch =
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.title.toLowerCase().includes(q) ||
      c.tags.some((t) => t.toLowerCase().includes(q));
    const matchesFilter = filterType === 'all' || c.architectureType === filterType;
    return matchesSearch && matchesFilter;
  });

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        onImportJSON(content);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-zinc-950/50 dark:bg-black/75 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl w-full max-w-4xl max-h-[88vh] flex flex-col shadow-2xl overflow-hidden animate-fadeIn">
        {/* Header */}
        <div className="px-6 py-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-4">
          <div>
            <div className="flex items-baseline gap-2.5">
              <h2 className="font-display text-lg font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
                Character Library
              </h2>
              <span className="font-mono text-[11px] text-zinc-400 dark:text-zinc-500 tabular-nums">
                {characters.length} {characters.length === 1 ? 'profile' : 'profiles'}
              </span>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              Switch dossiers, duplicate templates, or import JSON profiles.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close library"
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Toolbar */}
        <div className="px-6 py-3.5 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/40 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              placeholder="Search name, title, or tag..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:border-zinc-900 dark:focus:border-zinc-400 transition-colors"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between md:justify-end gap-2">
            {/* Segmented Architecture Filter */}
            <div className="inline-flex items-center p-0.5 rounded-lg bg-zinc-200/70 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
              {ARCH_FILTERS.map((opt) => {
                const active = filterType === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setFilterType(opt.id)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-zinc-50 shadow-xs'
                        : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-200 text-xs font-medium border border-zinc-200 dark:border-zinc-800 transition-colors cursor-pointer whitespace-nowrap">
                <Upload className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400" />
                <span>Import JSON</span>
                <input
                  type="file"
                  accept=".json"
                  className="hidden"
                  onChange={handleFileUpload}
                />
              </label>

              <button
                type="button"
                onClick={() => {
                  onCreateNew();
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-950 hover:bg-rose-600 dark:bg-zinc-100 dark:hover:bg-rose-500 text-white dark:text-zinc-950 dark:hover:text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New Profile</span>
              </button>
            </div>
          </div>
        </div>

        {/* Character Grid */}
        <div className="p-6 overflow-y-auto flex-1">
          {filtered.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filtered.map((char) => {
                const isActive = char.id === activeCharacterId;
                return (
                  <div
                    key={char.id}
                    className={`p-4 rounded-xl border transition-colors flex flex-col justify-between ${
                      isActive
                        ? 'bg-rose-50/40 dark:bg-rose-950/15 border-rose-300 dark:border-rose-500/40'
                        : 'bg-white dark:bg-zinc-900/30 border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700'
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          {char.avatarUrl ? (
                            <img
                              src={char.avatarUrl}
                              alt={char.name || 'Character portrait'}
                              className="w-11 h-11 rounded-lg object-cover border border-zinc-200 dark:border-zinc-800 shrink-0"
                              referrerPolicy="no-referrer"
                            />
                          ) : (
                            <div className="w-11 h-11 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center font-display text-sm font-semibold text-zinc-600 dark:text-zinc-300 shrink-0">
                              {getInitials(char.name)}
                            </div>
                          )}

                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <h3 className="font-display text-sm font-semibold text-zinc-950 dark:text-zinc-50 truncate">
                                {char.name || 'Untitled Profile'}
                              </h3>
                              {isActive && (
                                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-rose-600 dark:text-rose-400 shrink-0">
                                  <Check className="w-3 h-3" />
                                  Active
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate mt-0.5">
                              {char.title || 'No subtitle'}
                            </p>
                          </div>
                        </div>

                        <span
                          className={`font-mono text-[10px] font-medium uppercase tracking-wider shrink-0 pt-0.5 ${getArchInk(
                            char.architectureType
                          )}`}
                        >
                          {char.architectureType}
                        </span>
                      </div>

                      <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-3 line-clamp-2 leading-relaxed">
                        {char.physicalDescription || 'No physical profile drafted yet.'}
                      </p>

                      {char.tags.length > 0 && (
                        <p className="mt-2.5 text-[11px] text-zinc-400 dark:text-zinc-500 truncate">
                          {char.tags.map((tag) => `#${tag}`).join(' · ')}
                        </p>
                      )}
                    </div>

                    {/* Footer Actions */}
                    <div className="mt-4 pt-3 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between gap-2">
                      <div className="font-mono text-[11px] text-zinc-400 dark:text-zinc-500 tabular-nums flex items-center gap-2">
                        <span>SES {char.sesExcitationScore}</span>
                        <span>·</span>
                        <span>SIS {char.sisInhibitionScore}</span>
                        <span>·</span>
                        <span>{new Date(char.updatedAt).toLocaleDateString()}</span>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onDuplicateCharacter(char.id)}
                          className="p-1.5 rounded-md text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                          title="Duplicate profile"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>

                        {characters.length > 1 && (
                          <button
                            type="button"
                            onClick={() => onDeleteCharacter(char.id)}
                            className="p-1.5 rounded-md text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
                            title="Delete profile"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => {
                            onSelectCharacter(char.id);
                            onClose();
                          }}
                          className={`ml-1 px-3 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                            isActive
                              ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400'
                              : 'bg-zinc-950 hover:bg-rose-600 dark:bg-zinc-100 dark:hover:bg-rose-500 text-white dark:text-zinc-950 dark:hover:text-white'
                          }`}
                        >
                          {isActive ? 'Loaded' : 'Open'}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="py-16 text-center">
              <FolderOpen className="w-8 h-8 mx-auto mb-3 text-zinc-300 dark:text-zinc-700" />
              <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                No character profiles match your filter.
              </p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                Try clearing your search or start a fresh profile.
              </p>
              <button
                type="button"
                onClick={() => {
                  onCreateNew();
                  onClose();
                }}
                className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-zinc-950 hover:bg-rose-600 dark:bg-zinc-100 dark:hover:bg-rose-500 text-white dark:text-zinc-950 dark:hover:text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Create New Profile
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
