import React, { useState, useEffect } from 'react';
import { CharacterProfile } from '../types';
import {
  X,
  Sparkles,
  Loader2,
  Copy,
  Check,
  Brain,
  BookOpen,
  FileText,
  Sliders,
  ArrowUpRight,
} from 'lucide-react';

interface AICoArchitectModalProps {
  isOpen: boolean;
  onClose: () => void;
  character: CharacterProfile;
  onUpdateCharacter: (
    updated: Partial<CharacterProfile> | ((prev: CharacterProfile) => Partial<CharacterProfile>)
  ) => void;
}

type AITaskId =
  | 'generate-15-dimensions'
  | 'deepen-contradictions'
  | 'expand-backstory'
  | 'generate-system-prompt';

const AI_TASKS: {
  id: AITaskId;
  label: string;
  description: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  {
    id: 'generate-15-dimensions',
    label: '15 Dimensions',
    description: 'Synthesize scored polarity JSON across all 15 behavioral axes.',
    icon: Sliders,
  },
  {
    id: 'deepen-contradictions',
    label: 'Contradictions',
    description: 'Draft three high-yield psychological tensions for Step 05.',
    icon: Brain,
  },
  {
    id: 'expand-backstory',
    label: 'Memory Chapter',
    description: 'Write a formative scene and append it to Step 06 Story.',
    icon: BookOpen,
  },
  {
    id: 'generate-system-prompt',
    label: 'System Prompt',
    description: 'Compile a literary, roleplay-ready behavioral specification.',
    icon: FileText,
  },
];

export const AICoArchitectModal: React.FC<AICoArchitectModalProps> = ({
  isOpen,
  onClose,
  character,
  onUpdateCharacter,
}) => {
  const [selectedTask, setSelectedTask] = useState<AITaskId>('generate-15-dimensions');
  const [customPrompt, setCustomPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [resultText, setResultText] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [copied, setCopied] = useState(false);
  const [applied, setApplied] = useState(false);
  const [appliedMsg, setAppliedMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const activeTaskMeta = AI_TASKS.find((t) => t.id === selectedTask) || AI_TASKS[0];

  const handleRunTask = async (taskName: AITaskId) => {
    setSelectedTask(taskName);
    setLoading(true);
    setErrorMsg('');
    setResultText('');
    setApplied(false);
    setAppliedMsg(null);

    try {
      const res = await fetch('/api/gemini/assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          task: taskName,
          character,
          prompt: customPrompt,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'AI generation failed');
      }

      setResultText(data.result || 'No response returned.');
    } catch (err: unknown) {
      console.error(err);
      const message =
        err instanceof Error ? err.message : 'Error connecting to the AI assistant.';
      setErrorMsg(message);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!resultText) return;
    navigator.clipboard.writeText(resultText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleApplyToCharacter = () => {
    if (!resultText) return;

    if (selectedTask === 'generate-15-dimensions') {
      try {
        const jsonText = resultText.replace(/```json/gi, '').replace(/```/g, '').trim();
        const parsed = JSON.parse(jsonText);
        const dimsPayload =
          parsed && typeof parsed === 'object' && parsed.dimensions && typeof parsed.dimensions === 'object'
            ? parsed.dimensions
            : parsed;

        onUpdateCharacter((prev) => ({
          sexualityDimensions: {
            ...prev.sexualityDimensions,
            ...dimsPayload,
          },
        }));
        setAppliedMsg('Updated 15 Dimensions in Step 04.');
      } catch (err) {
        console.error('Failed to parse 15 dimensions JSON:', err);
        setAppliedMsg('Could not parse JSON automatically. Copy and inspect manually.');
      }
    } else if (selectedTask === 'generate-system-prompt') {
      onUpdateCharacter({ customSystemPrompt: resultText });
      setAppliedMsg('Applied system prompt to Step 09.');
    } else if (selectedTask === 'expand-backstory') {
      const newChapter = {
        id: `bs_ai_${Date.now()}`,
        title: 'Generated Memory Chapter',
        period: 'Key Moment',
        content: resultText,
        emotionalImpact: 'Deepened psychological tension.',
        tags: ['Story'],
      };
      onUpdateCharacter((prev) => ({
        backstoryChapters: [...prev.backstoryChapters, newChapter],
      }));
      setAppliedMsg('Appended memory chapter to Step 06 Story.');
    } else if (selectedTask === 'deepen-contradictions') {
      const lines = resultText
        .split('\n')
        .map((l) => l.trim().replace(/^[-*•0-9.)]+\s*/, ''))
        .filter((l) => l.length > 10)
        .slice(0, 3);

      onUpdateCharacter((prev) => ({
        highYieldContradictions: [...prev.highYieldContradictions, ...lines],
      }));
      setAppliedMsg(`Added ${lines.length} contradictions to Step 05 Behavior.`);
    }

    setApplied(true);
    setTimeout(() => {
      setApplied(false);
    }, 3500);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-zinc-950/50 dark:bg-black/75 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl w-full max-w-3xl max-h-[88vh] flex flex-col shadow-2xl overflow-hidden animate-fadeIn">
        {/* Header */}
        <div className="px-6 py-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-4">
          <div>
            <div className="flex items-baseline gap-2.5">
              <h2 className="font-display text-lg font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
                AI Studio
              </h2>
              <span className="text-xs text-zinc-400 dark:text-zinc-500">
                for {character.name || 'Untitled Profile'}
              </span>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              Synthesize scored dimensions, contradictions, formative scenes, or full system prompts.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close AI Studio"
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Task Selector */}
        <div className="px-6 py-4 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/40 space-y-3">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {AI_TASKS.map((task) => {
              const Icon = task.icon;
              const isSelected = selectedTask === task.id;
              return (
                <button
                  key={task.id}
                  type="button"
                  onClick={() => setSelectedTask(task.id)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer text-left ${
                    isSelected
                      ? 'bg-zinc-950 dark:bg-zinc-100 text-white dark:text-zinc-950 border-zinc-950 dark:border-zinc-100'
                      : 'bg-white dark:bg-zinc-950 text-zinc-600 dark:text-zinc-300 border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700'
                  }`}
                >
                  <Icon
                    className={`w-3.5 h-3.5 shrink-0 ${
                      isSelected
                        ? 'text-rose-400 dark:text-rose-600'
                        : 'text-zinc-400 dark:text-zinc-500'
                    }`}
                  />
                  <span className="truncate">{task.label}</span>
                </button>
              );
            })}
          </div>

          {/* Direction Input & Run CTA */}
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              placeholder={`Optional direction for ${activeTaskMeta.label.toLowerCase()}...`}
              value={customPrompt}
              onChange={(e) => setCustomPrompt(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !loading) {
                  handleRunTask(selectedTask);
                }
              }}
              className="flex-1 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg px-3 py-2 text-xs text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:border-zinc-900 dark:focus:border-zinc-400 transition-colors"
            />
            <button
              type="button"
              onClick={() => handleRunTask(selectedTask)}
              disabled={loading}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              {loading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Sparkles className="w-3.5 h-3.5" />
              )}
              <span>{loading ? 'Synthesizing...' : `Run ${activeTaskMeta.label}`}</span>
            </button>
          </div>
        </div>

        {/* Output Surface */}
        <div className="p-6 overflow-y-auto flex-1 bg-white dark:bg-zinc-950">
          {loading && (
            <div className="py-16 flex flex-col items-center justify-center gap-3 text-center">
              <Loader2 className="w-6 h-6 animate-spin text-rose-600 dark:text-rose-400" />
              <div>
                <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
                  Synthesizing {activeTaskMeta.label.toLowerCase()}
                </p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                  Reading psychological layers, Dual Control scores, and active motifs...
                </p>
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="p-4 rounded-lg bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs leading-relaxed">
              <span className="font-semibold">Generation failed:</span> {errorMsg}
            </div>
          )}

          {!loading && !errorMsg && resultText && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    Output · {activeTaskMeta.label}
                  </span>
                  {appliedMsg && (
                    <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                      — {appliedMsg}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-200 text-xs font-medium border border-zinc-200 dark:border-zinc-800 transition-colors cursor-pointer"
                  >
                    {copied ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{copied ? 'Copied' : 'Copy'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleApplyToCharacter}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-950 hover:bg-rose-600 dark:bg-zinc-100 dark:hover:bg-rose-500 text-white dark:text-zinc-950 dark:hover:text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    {applied ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : (
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    )}
                    <span>{applied ? 'Applied' : 'Apply to Profile'}</span>
                  </button>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 text-xs font-mono whitespace-pre-wrap leading-relaxed max-h-[380px] overflow-y-auto">
                {resultText}
              </div>
            </div>
          )}

          {!loading && !errorMsg && !resultText && (
            <div className="py-14 text-center max-w-md mx-auto">
              <Sparkles className="w-7 h-7 mx-auto mb-3 text-zinc-300 dark:text-zinc-700" />
              <p className="font-display text-sm font-medium text-zinc-800 dark:text-zinc-200">
                {activeTaskMeta.label}
              </p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 leading-relaxed">
                {activeTaskMeta.description} Add optional guidance above or run immediately.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
