import React, { useState, useRef } from 'react';
import { CharacterProfile } from '../../types';
import { Sparkles, Upload, Wand2, Loader2, Trash2 } from 'lucide-react';
import { GenerateSuggestionButton } from '../common/GenerateSuggestionButton';
import { filterCharacterForStep } from '../../utils/aiContextFilter';

interface Step2Props {
  character: CharacterProfile;
  onChange: (updated: Partial<CharacterProfile> | ((prev: CharacterProfile) => Partial<CharacterProfile>)) => void;
}

export const Step2Appearance: React.FC<Step2Props> = ({ character, onChange }) => {
  const [loadingAI, setLoadingAI] = useState(false);
  const [generatingAvatar, setGeneratingAvatar] = useState(false);
  const [avatarPrompt, setAvatarPrompt] = useState('');
  const [aiMessage, setAiMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAISuggestAppearance = async () => {
    setLoadingAI(true);
    setAiMessage(null);
    try {
      const res = await fetch('/api/gemini/assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          task: 'autofill-step-2',
          character: filterCharacterForStep(character, 2),
        }),
      });
      const data = await res.json();
      if (data.result) {
        const jsonText = data.result.replace(/```json/g, '').replace(/```/g, '').trim();
        const parsed = JSON.parse(jsonText);
        onChange((prev) => ({
          physicalDescription: parsed.physicalDescription || prev.physicalDescription,
          signatureScent: parsed.signatureScent || prev.signatureScent,
          voiceMannerisms: parsed.voiceMannerisms || prev.voiceMannerisms,
          shadowLeaksPhysical: parsed.shadowLeaksPhysical || prev.shadowLeaksPhysical,
          styleAesthetic: parsed.styleAesthetic || prev.styleAesthetic,
        }));
        setAiMessage('Applied sensory and somatic profile details.');
        setTimeout(() => setAiMessage(null), 3500);
      }
    } catch (err) {
      console.error('Failed to generate appearance:', err);
      setAiMessage('Could not generate appearance suggestions.');
      setTimeout(() => setAiMessage(null), 3500);
    } finally {
      setLoadingAI(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChange({ avatarUrl: reader.result });
        setAiMessage('Uploaded custom portrait.');
        setTimeout(() => setAiMessage(null), 3000);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleGenerateAvatar = async () => {
    setGeneratingAvatar(true);
    setAiMessage(null);
    try {
      const res = await fetch('/api/gemini/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'avatar',
          prompt:
            avatarPrompt.trim() ||
            character.physicalDescription ||
            `${character.name || 'Character'} portrait, ${character.styleAesthetic || 'dramatic lighting'}`,
          character: filterCharacterForStep(character, 2),
        }),
      });
      const data = await res.json();
      if (data.imageUrl) {
        onChange({ avatarUrl: data.imageUrl });
        setAiMessage('Generated new visual anchor.');
        setTimeout(() => setAiMessage(null), 3000);
      }
    } catch (err) {
      console.error('Failed to generate avatar:', err);
    } finally {
      setGeneratingAvatar(false);
    }
  };

  const initials = (character.name || 'C')
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const textareaClass =
    'w-full bg-white dark:bg-zinc-900/70 border border-zinc-200 dark:border-zinc-800 rounded-lg p-3.5 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-600 focus:outline-none focus:border-zinc-950 dark:focus:border-zinc-300 leading-relaxed transition-colors';

  const inputClass =
    'w-full bg-white dark:bg-zinc-900/70 border border-zinc-200 dark:border-zinc-800 rounded-lg px-3.5 py-2.5 text-xs leading-normal text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-600 focus:outline-none focus:border-zinc-950 dark:focus:border-zinc-300 transition-colors';

  return (
    <div className="space-y-10 animate-fadeIn">
      {/* Open Editorial Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-zinc-200 dark:border-zinc-800/90">
        <div>
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1.5">
            <span className="font-mono text-rose-600 dark:text-rose-400 mr-1.5 tabular-nums">02</span>
            Identity &amp; Presence
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
            Physical &amp; Sensory Presence
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1.5 max-w-2xl leading-relaxed">
            Ground the character in tangible detail: portrait anchor, silhouette, scent, vocal rhythm, and involuntary somatic leaks.
          </p>
        </div>

        <button
          type="button"
          onClick={handleAISuggestAppearance}
          disabled={loadingAI}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-rose-500/60 text-zinc-800 dark:text-zinc-200 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap self-start sm:self-auto"
        >
          {loadingAI ? (
            <Loader2 className="w-3.5 h-3.5 text-rose-500 animate-spin" />
          ) : (
            <Sparkles className="w-3.5 h-3.5 text-rose-500" />
          )}
          <span>{loadingAI ? 'Generating...' : 'Auto-Fill Presence'}</span>
        </button>
      </div>

      {aiMessage && (
        <div className="px-4 py-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-emerald-800 dark:text-emerald-300 text-xs font-medium">
          {aiMessage}
        </div>
      )}

      {/* Portrait & Visual Anchor */}
      <section className="flex flex-col sm:flex-row items-start sm:items-center gap-6 p-5 sm:p-6 rounded-xl bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800">
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          title="Upload portrait image"
          className="relative w-44 h-44 sm:w-48 sm:h-48 rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900 flex items-center justify-center shrink-0 cursor-pointer group"
        >
          {character.avatarUrl ? (
            <img
              src={character.avatarUrl}
              alt={character.name || 'Character portrait'}
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          ) : (
            <span className="font-display text-3xl font-semibold text-zinc-400 dark:text-zinc-600">
              {initials}
            </span>
          )}
          <div className="absolute inset-0 bg-zinc-950/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
            <Upload className="w-5 h-5 text-white" />
          </div>
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileUpload}
          className="hidden"
        />

        <div className="flex-1 w-full min-w-0 space-y-3.5">
          <div className="space-y-2.5">
            <div>
              <h2 className="font-display text-base font-semibold text-zinc-950 dark:text-zinc-100">
                Portrait &amp; Visual Anchor
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                Upload a reference portrait or generate one directly from your character description.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200 text-xs font-medium cursor-pointer transition-colors"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Upload</span>
              </button>

              <button
                type="button"
                onClick={handleGenerateAvatar}
                disabled={generatingAvatar}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-zinc-950 hover:bg-rose-600 dark:bg-zinc-100 dark:hover:bg-rose-500 text-white dark:text-zinc-950 dark:hover:text-white text-xs font-semibold cursor-pointer transition-colors disabled:opacity-50"
              >
                {generatingAvatar ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Wand2 className="w-3.5 h-3.5" />
                )}
                <span>{generatingAvatar ? 'Generating...' : 'Generate Portrait'}</span>
              </button>

              {character.avatarUrl && (
                <button
                  type="button"
                  onClick={() => onChange({ avatarUrl: '' })}
                  title="Remove portrait"
                  className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          <div className="space-y-2.5">
            <input
              type="text"
              value={avatarPrompt}
              onChange={(e) => setAvatarPrompt(e.target.value)}
              placeholder="Optional portrait prompt (defaults to Physical Description)..."
              className={inputClass}
              onKeyDown={(e) => e.key === 'Enter' && handleGenerateAvatar()}
            />
            <input
              type="text"
              value={character.avatarUrl.startsWith('data:') ? '' : character.avatarUrl}
              onChange={(e) => onChange({ avatarUrl: e.target.value })}
              placeholder={
                character.avatarUrl.startsWith('data:')
                  ? 'Custom / AI-generated portrait active (paste URL to override)'
                  : 'Or paste a direct image URL...'
              }
              className={inputClass}
            />
          </div>
        </div>
      </section>

      {/* Two-Column Open Editorial Fields */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                Detailed Physical Description
              </label>
              <GenerateSuggestionButton
                fieldName="physicalDescription"
                fieldLabel="Detailed Physical Description"
                currentValue={character.physicalDescription}
                character={character}
                step={2}
                onApply={(val) => onChange({ physicalDescription: val })}
              />
            </div>
            <textarea
              rows={6}
              value={character.physicalDescription}
              onChange={(e) => onChange({ physicalDescription: e.target.value })}
              placeholder="Height, build, facial structure, gaze, skin texture, scars, tattoos, posture..."
              className={`${textareaClass} min-h-[156px]`}
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                Signature Scent
              </label>
              <GenerateSuggestionButton
                fieldName="signatureScent"
                fieldLabel="Signature Scent"
                currentValue={character.signatureScent}
                character={character}
                step={2}
                onApply={(val) => onChange({ signatureScent: val })}
              />
            </div>
            <textarea
              rows={3}
              value={character.signatureScent}
              onChange={(e) => onChange({ signatureScent: e.target.value })}
              placeholder="Smoky cedarwood, black pepper, warm skin, rain-soaked linen..."
              className={`${textareaClass} min-h-[88px]`}
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                Wardrobe &amp; Style Aesthetic
              </label>
              <GenerateSuggestionButton
                fieldName="styleAesthetic"
                fieldLabel="Wardrobe & Style Aesthetic"
                currentValue={character.styleAesthetic}
                character={character}
                step={2}
                onApply={(val) => onChange({ styleAesthetic: val })}
              />
            </div>
            <textarea
              rows={3}
              value={character.styleAesthetic}
              onChange={(e) => onChange({ styleAesthetic: e.target.value })}
              placeholder="Tailored charcoal wool, heavy watch, unbuttoned linen, raw silk..."
              className={`${textareaClass} min-h-[88px]`}
            />
          </div>
        </div>

        <div className="space-y-6 flex flex-col">
          <div className="flex-1 flex flex-col">
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                Voice &amp; Speech Mannerisms
              </label>
              <GenerateSuggestionButton
                fieldName="voiceMannerisms"
                fieldLabel="Voice & Speech Mannerisms"
                currentValue={character.voiceMannerisms}
                character={character}
                step={2}
                onApply={(val) => onChange({ voiceMannerisms: val })}
              />
            </div>
            <textarea
              rows={6}
              value={character.voiceMannerisms}
              onChange={(e) => onChange({ voiceMannerisms: e.target.value })}
              placeholder="Register, pacing, pauses, nervous tics, verbal tells under pressure..."
              className={`${textareaClass} flex-1 min-h-[168px]`}
            />
          </div>

          <div className="flex-1 flex flex-col">
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-medium text-rose-700 dark:text-rose-400">
                Physical Shadow Leaks (Involuntary Tells)
              </label>
              <GenerateSuggestionButton
                fieldName="shadowLeaksPhysical"
                fieldLabel="Physical Shadow Leaks"
                currentValue={character.shadowLeaksPhysical}
                character={character}
                step={2}
                onApply={(val) => onChange({ shadowLeaksPhysical: val })}
              />
            </div>
            <textarea
              rows={6}
              value={character.shadowLeaksPhysical}
              onChange={(e) => onChange({ shadowLeaksPhysical: e.target.value })}
              placeholder="Involuntary somatic betrayals when they try to mask desire or tension..."
              className={`${textareaClass} flex-1 min-h-[168px]`}
            />
          </div>
        </div>
      </section>
    </div>
  );
};
