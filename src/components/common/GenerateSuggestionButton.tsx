import React, { useState, useRef, useEffect } from 'react';
import { CharacterProfile } from '../../types';
import { Sparkles, Loader2, Check } from 'lucide-react';
import { filterCharacterForStep, getTargetStepForField } from '../../utils/aiContextFilter';

interface GenerateSuggestionButtonProps {
  fieldName: string;
  fieldLabel: string;
  currentValue?: string | number;
  character: CharacterProfile;
  step?: number;
  context?: string;
  prompt?: string;
  onApply: (suggestion: string) => void;
  className?: string;
  compact?: boolean;
}

export const GenerateSuggestionButton: React.FC<GenerateSuggestionButtonProps> = ({
  fieldName,
  fieldLabel,
  character,
  step,
  context,
  prompt,
  onApply,
  className = '',
}) => {
  const [loading, setLoading] = useState(false);
  const [justApplied, setJustApplied] = useState(false);

  const onApplyRef = useRef(onApply);
  const characterRef = useRef(character);

  useEffect(() => {
    onApplyRef.current = onApply;
    characterRef.current = character;
  }, [onApply, character]);

  const handleGenerate = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    setLoading(true);
    try {
      const targetStep = getTargetStepForField(fieldName, step);
      const filteredCharacter = filterCharacterForStep(characterRef.current, targetStep, fieldName);

      const bodyData = JSON.stringify({
        task: 'suggest-field',
        fieldName,
        fieldLabel,
        step: targetStep,
        character: filteredCharacter,
        context,
        prompt,
      });

      const res = await fetch('/api/gemini/assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: bodyData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate suggestion');
      }

      let suggestion = data.result ? String(data.result).trim() : '';
      suggestion = suggestion.replace(/^["'`]+|["'`]+$/g, '').trim();

      if (suggestion) {
        onApplyRef.current(suggestion);
        setJustApplied(true);
        setTimeout(() => setJustApplied(false), 2200);
      }
    } catch (err) {
      console.error(`Error generating suggestion for ${fieldLabel}:`, err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleGenerate}
      disabled={loading}
      title={
        loading
          ? `Generating suggestion for ${fieldLabel}...`
          : justApplied
          ? `Suggestion applied to ${fieldLabel}`
          : `Suggest ${fieldLabel} with AI`
      }
      aria-label={`Suggest ${fieldLabel} with AI`}
      className={`group inline-flex items-center justify-center w-7 h-7 rounded-md transition-colors cursor-pointer select-none disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/40 ${
        justApplied
          ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400'
          : 'text-zinc-400 hover:text-rose-600 hover:bg-rose-50 dark:text-zinc-500 dark:hover:text-rose-400 dark:hover:bg-rose-950/40'
      } ${className}`}
    >
      {loading ? (
        <Loader2 className="w-3.5 h-3.5 text-rose-500 animate-spin" />
      ) : justApplied ? (
        <Check className="w-3.5 h-3.5" />
      ) : (
        <Sparkles className="w-3.5 h-3.5 transition-transform duration-150 group-hover:scale-110" />
      )}
    </button>
  );
};
