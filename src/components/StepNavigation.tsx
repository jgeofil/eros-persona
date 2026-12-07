import React from 'react';
import { CharacterProfile } from '../types';
import { Check, Plus, FolderOpen } from 'lucide-react';

export interface StepInfo {
  id: number;
  index: string;
  label: string;
  phase: 'Identity' | 'Psychology' | 'World & Prompt';
}

export const STEPS: StepInfo[] = [
  { id: 1, index: '01', label: 'Architecture', phase: 'Identity' },
  { id: 2, index: '02', label: 'Appearance', phase: 'Identity' },
  { id: 3, index: '03', label: 'Frameworks', phase: 'Psychology' },
  { id: 4, index: '04', label: '15 Dimensions', phase: 'Psychology' },
  { id: 5, index: '05', label: 'Behavior', phase: 'Psychology' },
  { id: 6, index: '06', label: 'Backstory', phase: 'World & Prompt' },
  { id: 7, index: '07', label: 'Mood Board', phase: 'World & Prompt' },
  { id: 8, index: '08', label: 'Relationships', phase: 'World & Prompt' },
  { id: 9, index: '09', label: 'System Prompt', phase: 'World & Prompt' },
];

const PHASES: Array<StepInfo['phase']> = ['Identity', 'Psychology', 'World & Prompt'];

interface StepNavigationProps {
  currentStep: number;
  onSelectStep: (stepId: number) => void;
  character: CharacterProfile;
  onOpenLibrary: () => void;
  onNewCharacter: () => void;
}

function getStepCompletion(stepId: number, char: CharacterProfile): { done: boolean; meta?: string } {
  switch (stepId) {
    case 1:
      return { done: Boolean(char.name.trim() && char.gender.trim()) };
    case 2:
      return { done: Boolean(char.physicalDescription.trim() && char.signatureScent.trim()) };
    case 3:
      return { done: Boolean(char.layer1Core.coreWound.trim() || char.excitationTriggers.length > 0) };
    case 4: {
      const filled = Object.values(char.sexualityDimensions || {}).filter(
        (d) => d.description && d.description.trim().length > 0
      ).length;
      return { done: filled >= 10, meta: `${filled}/15` };
    }
    case 5:
      return {
        done: char.highYieldContradictions.length > 0 || char.oscillationTriggers.length > 0,
        meta:
          char.oscillationTriggers.length > 0
            ? `${char.oscillationTriggers.length}`
            : undefined,
      };
    case 6:
      return {
        done: char.backstoryChapters.length > 0,
        meta: char.backstoryChapters.length > 0 ? `${char.backstoryChapters.length}` : undefined,
      };
    case 7:
      return {
        done: char.moodboard.length > 0,
        meta: char.moodboard.length > 0 ? `${char.moodboard.length}` : undefined,
      };
    case 8:
      return {
        done: char.relationships.length > 0,
        meta: char.relationships.length > 0 ? `${char.relationships.length}` : undefined,
      };
    case 9:
      return { done: Boolean(char.customSystemPrompt && char.customSystemPrompt.trim().length > 40) };
    default:
      return { done: false };
  }
}

export const StepNavigation: React.FC<StepNavigationProps> = ({
  currentStep,
  onSelectStep,
  character,
  onOpenLibrary,
  onNewCharacter,
}) => {
  const initials = (character.name || 'U')
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const completedCount = STEPS.filter((s) => getStepCompletion(s.id, character).done).length;
  const archetypeLabel = character.primaryArchetype.replace(/_/g, ' ');

  return (
    <>
      {/* Mobile / Tablet Compact Single-Line Strip */}
      <nav
        aria-label="Character sections"
        className="lg:hidden sticky top-14 z-20 bg-white/95 dark:bg-zinc-950/95 backdrop-blur-md border-b border-zinc-200 dark:border-zinc-800 px-3 py-2 overflow-x-auto"
      >
        <div className="flex items-center gap-1 min-w-max">
          {STEPS.map((step) => {
            const isActive = currentStep === step.id;
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => onSelectStep(step.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-zinc-950 text-white dark:bg-zinc-100 dark:text-zinc-950'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900'
                }`}
              >
                <span className="font-mono text-[11px] opacity-65 mr-1.5 tabular-nums">
                  {step.index}
                </span>
                {step.label}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Desktop Left Studio Rail */}
      <aside className="hidden lg:flex lg:flex-col lg:w-[268px] shrink-0 sticky top-14 h-[calc(100vh-3.5rem)] border-r border-zinc-200 dark:border-zinc-800/90 bg-white dark:bg-zinc-950">
        {/* Active Character Dossier Header */}
        <div className="p-5 border-b border-zinc-200 dark:border-zinc-800/90">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl overflow-hidden bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center shrink-0">
              {character.avatarUrl ? (
                <img
                  src={character.avatarUrl}
                  alt={character.name || 'Character portrait'}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <span className="font-display text-sm font-semibold text-zinc-500 dark:text-zinc-400">
                  {initials}
                </span>
              )}
            </div>
            <div className="min-w-0">
              <p className="font-display text-sm font-semibold text-zinc-950 dark:text-zinc-50 truncate">
                {character.name || 'Untitled Profile'}
              </p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate capitalize">
                {character.architectureType} · {archetypeLabel}
              </p>
            </div>
          </div>

          {/* High-Density Tabular Metrics */}
          <div className="mt-4 pt-3 border-t border-zinc-100 dark:border-zinc-900 grid grid-cols-3 gap-2 text-left">
            <div>
              <span className="block text-[11px] text-zinc-400 dark:text-zinc-500">SES</span>
              <span className="font-mono text-xs font-semibold text-zinc-900 dark:text-zinc-100 tabular-nums">
                {character.sesExcitationScore}/10
              </span>
            </div>
            <div>
              <span className="block text-[11px] text-zinc-400 dark:text-zinc-500">SIS</span>
              <span className="font-mono text-xs font-semibold text-zinc-900 dark:text-zinc-100 tabular-nums">
                {character.sisInhibitionScore}/10
              </span>
            </div>
            <div>
              <span className="block text-[11px] text-zinc-400 dark:text-zinc-500">Progress</span>
              <span className="font-mono text-xs font-semibold text-rose-600 dark:text-rose-400 tabular-nums">
                {completedCount}/9
              </span>
            </div>
          </div>
        </div>

        {/* Grouped Phase Navigation */}
        <nav aria-label="Character sections" className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
          {PHASES.map((phase) => {
            const phaseSteps = STEPS.filter((s) => s.phase === phase);
            return (
              <div key={phase} className="space-y-1">
                <p className="px-2.5 pb-1 text-[11px] font-medium text-zinc-400 dark:text-zinc-500">
                  {phase}
                </p>
                {phaseSteps.map((step) => {
                  const isActive = currentStep === step.id;
                  const { done, meta } = getStepCompletion(step.id, character);
                  return (
                    <button
                      key={step.id}
                      type="button"
                      onClick={() => onSelectStep(step.id)}
                      className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-[13px] transition-colors cursor-pointer text-left ${
                        isActive
                          ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-950 dark:text-zinc-50 font-semibold'
                          : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-100 hover:bg-zinc-50 dark:hover:bg-zinc-900/50 font-medium'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`font-mono text-[11px] tabular-nums ${
                            isActive
                              ? 'text-rose-600 dark:text-rose-400 font-semibold'
                              : 'text-zinc-400 dark:text-zinc-600'
                          }`}
                        >
                          {step.index}
                        </span>
                        <span className="truncate">{step.label}</span>
                      </span>

                      <span className="flex items-center gap-1.5 shrink-0">
                        {meta && (
                          <span className="font-mono text-[11px] text-zinc-400 dark:text-zinc-500 tabular-nums">
                            {meta}
                          </span>
                        )}
                        {done && (
                          <Check
                            className={`w-3.5 h-3.5 ${
                              isActive
                                ? 'text-rose-600 dark:text-rose-400'
                                : 'text-zinc-400 dark:text-zinc-600'
                            }`}
                          />
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            );
          })}
        </nav>

        {/* Quiet Rail Footer Actions */}
        <div className="p-3 border-t border-zinc-200 dark:border-zinc-800/90 flex items-center gap-1.5">
          <button
            type="button"
            onClick={onOpenLibrary}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors cursor-pointer"
          >
            <FolderOpen className="w-3.5 h-3.5" />
            <span>Library</span>
          </button>
          <button
            type="button"
            onClick={onNewCharacter}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New</span>
          </button>
        </div>
      </aside>
    </>
  );
};
