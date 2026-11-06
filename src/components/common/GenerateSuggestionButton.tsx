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

  // Always keep latest onApply and character in refs so concurrent AI requests never use stale closures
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
      // Cleanly filter character so placeholders or fields from unreached steps are NEVER included in prompt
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
      // Strip leading and trailing quotes if any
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
          ? `Generating AI suggestion for ${fieldLabel}...`
          : justApplied
          ? `Suggestion applied to ${fieldLabel}`
          : `Generate AI suggestion for ${fieldLabel}`
      }
      aria-label={`Generate AI suggestion for ${fieldLabel}`}
      className={`group inline-flex items-center justify-center p-1.5 rounded-lg text-[11px] font-semibold transition-all cursor-pointer border select-none disabled:opacity-50 disabled:cursor-not-allowed ${
        justApplied
          ? 'bg-emerald-950/80 text-emerald-300 border-emerald-500/50 shadow-sm shadow-emerald-950/40'
          : 'bg-purple-950/40 hover:bg-purple-900/60 text-purple-300 hover:text-purple-100 border-purple-500/30 hover:border-purple-400/60 shadow-sm shadow-purple-950/30'
      } ${className}`}
    >
      {loading ? (
        <Loader2 className="w-3.5 h-3.5 text-amber-300 animate-spin" />
      ) : justApplied ? (
        <Check className="w-3.5 h-3.5 text-emerald-400" />
      ) : (
        <Sparkles className="w-3.5 h-3.5 text-amber-300 group-hover:scale-110 transition-transform" />
      )}
    </button>
  );
};

