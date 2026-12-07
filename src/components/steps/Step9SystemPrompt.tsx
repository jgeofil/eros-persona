import React, { useState, useEffect, useMemo } from 'react';
import { CharacterProfile } from '../../types';
import { generateSystemPrompt } from '../../utils/promptGenerator';
import { Copy, Check, Download, Wand2, RefreshCw, Loader2 } from 'lucide-react';
import { GenerateSuggestionButton } from '../common/GenerateSuggestionButton';

interface Step9Props {
  character: CharacterProfile;
  onChange: (updated: Partial<CharacterProfile>) => void;
}

export const Step9SystemPrompt: React.FC<Step9Props> = ({ character, onChange }) => {
  const [copied, setCopied] = useState(false);
  const [loadingAI, setLoadingAI] = useState(false);

  useEffect(() => {
    if (!character.customSystemPrompt) {
      const generated = generateSystemPrompt(character);
      onChange({ customSystemPrompt: generated });
    }
  }, [character.id]);

  const handleRegenerate = () => {
    const fresh = generateSystemPrompt(character);
    onChange({ customSystemPrompt: fresh });
  };

  const handleAIRefine = async () => {
    setLoadingAI(true);
    try {
      const res = await fetch('/api/gemini/assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          task: 'generate-system-prompt',
          character,
        }),
      });
      const data = await res.json();
      if (data.result) {
        onChange({ customSystemPrompt: data.result });
      }
    } catch (err) {
      console.error('Failed to refine system prompt:', err);
    } finally {
      setLoadingAI(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(character.customSystemPrompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadMarkdown = () => {
    const blob = new Blob([character.customSystemPrompt], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(character.name || 'character').toLowerCase().replace(/\s+/g, '_')}_system_prompt.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadJSON = () => {
    const jsonStr = JSON.stringify(character, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(character.name || 'character').toLowerCase().replace(/\s+/g, '_')}_character_card.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const promptMetrics = useMemo(() => {
    const text = character.customSystemPrompt || '';
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    const chars = text.length;
    const estTokens = Math.ceil(chars / 4);
    return { words, chars, estTokens };
  }, [character.customSystemPrompt]);

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Open Editorial Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-zinc-200 dark:border-zinc-800/90">
        <div>
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1.5">
            <span className="font-mono text-rose-600 dark:text-rose-400 mr-1.5 tabular-nums">09</span>
            World &amp; Prompt
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
            System Prompt &amp; Export
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1.5 max-w-2xl leading-relaxed">
            Synthesized roleplay specification combining identity, Dual Control brakes, oscillation switches, backstory motifs, and the 15-dimension matrix.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
          <button
            type="button"
            onClick={handleRegenerate}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-zinc-400 dark:hover:border-zinc-600 text-zinc-700 dark:text-zinc-300 text-xs font-medium cursor-pointer transition-colors whitespace-nowrap"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Rebuild</span>
          </button>

          <button
            type="button"
            onClick={handleAIRefine}
            disabled={loadingAI}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-rose-500/60 text-zinc-800 dark:text-zinc-200 text-xs font-semibold cursor-pointer transition-colors disabled:opacity-50 whitespace-nowrap"
          >
            {loadingAI ? (
              <Loader2 className="w-3.5 h-3.5 text-rose-500 animate-spin" />
            ) : (
              <Wand2 className="w-3.5 h-3.5 text-rose-500" />
            )}
            <span>{loadingAI ? 'Refining...' : 'Refine with AI'}</span>
          </button>
        </div>
      </div>

      {/* Prompt Studio Editor */}
      <section className="rounded-xl bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 overflow-hidden">
        <div className="px-4 py-3 border-b border-zinc-200 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-3 bg-zinc-50/70 dark:bg-zinc-950/50">
          <div className="flex items-center gap-3 text-xs text-zinc-500 dark:text-zinc-400 font-mono tabular-nums">
            <span>{promptMetrics.words.toLocaleString()} words</span>
            <span className="text-zinc-300 dark:text-zinc-700" aria-hidden="true">·</span>
            <span>~{promptMetrics.estTokens.toLocaleString()} tokens</span>
            <GenerateSuggestionButton
              fieldName="customSystemPrompt"
              fieldLabel="System Prompt"
              currentValue={character.customSystemPrompt}
              character={character}
              step={9}
              context="Full System Prompt for AI Roleplay and Literature"
              onApply={(val) => onChange({ customSystemPrompt: val })}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadMarkdown}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 text-xs font-medium cursor-pointer transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>.md</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadJSON}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 text-xs font-medium cursor-pointer transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>.json</span>
            </button>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-zinc-950 hover:bg-rose-600 dark:bg-zinc-100 dark:hover:bg-rose-500 text-white dark:text-zinc-950 dark:hover:text-white text-xs font-semibold cursor-pointer transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy Prompt'}</span>
            </button>
          </div>
        </div>

        <textarea
          rows={24}
          value={character.customSystemPrompt}
          onChange={(e) => onChange({ customSystemPrompt: e.target.value })}
          className="w-full bg-transparent p-5 text-[13px] font-mono text-zinc-800 dark:text-zinc-200 focus:outline-none leading-relaxed resize-y"
        />
      </section>
    </div>
  );
};
