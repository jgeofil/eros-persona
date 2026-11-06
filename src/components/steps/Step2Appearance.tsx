import React, { useState, useRef } from 'react';
import { CharacterProfile } from '../../types';
import { User, Eye, Sparkles, Upload, Wand2, Loader2, Trash2 } from 'lucide-react';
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
        setAiMessage('Applied AI Physical & Sensory details to profile!');
        setTimeout(() => setAiMessage(null), 4000);
      }
    } catch (err) {
      console.error('Failed to generate appearance:', err);
      setAiMessage('Failed to generate AI suggestion.');
      setTimeout(() => setAiMessage(null), 4000);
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
        setAiMessage('Uploaded custom portrait image!');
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
        setAiMessage('Generated new character portrait!');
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

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Compact Combined Header & Avatar Bar */}
      <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
          <div>
            <div className="flex items-center gap-2 text-rose-400 text-xs font-bold uppercase tracking-wider mb-0.5">
              <User className="w-4 h-4" /> Step 2 of 9
            </div>
            <h2 className="text-xl font-black text-slate-100">Appearance & Physical Traits</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Erotic charge begins with somatic presence: physical features, signature scent, vocal cadence, and involuntary physical shadow leaks.
            </p>
          </div>

          <button
            onClick={handleAISuggestAppearance}
            disabled={loadingAI}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-rose-600 hover:from-purple-500 hover:to-rose-500 text-white text-xs font-bold transition-all cursor-pointer shadow disabled:opacity-50 whitespace-nowrap self-start md:self-auto"
          >
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>{loadingAI ? 'Generating Profile...' : 'AI Auto-Suggest Sensory Profile'}</span>
          </button>
        </div>

        {/* Streamlined Avatar Upload & AI Generation */}
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <div
            onClick={() => fileInputRef.current?.click()}
            title="Click to upload portrait image"
            className="relative w-20 h-20 rounded-2xl overflow-hidden border-2 border-slate-700 hover:border-rose-500/60 bg-slate-950 flex items-center justify-center shadow-lg shrink-0 cursor-pointer group"
          >
            {character.avatarUrl ? (
              <img
                src={character.avatarUrl}
                alt={character.name || 'Character Avatar'}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            ) : (
              <span className="text-lg font-black text-slate-500">{initials}</span>
            )}
            <div className="absolute inset-0 bg-slate-950/70 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <Upload className="w-5 h-5 text-rose-300" />
            </div>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileUpload}
            className="hidden"
          />

          <div className="flex-1 w-full space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-bold text-slate-200">
                Avatar Image & Visual Anchor
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 cursor-pointer transition-colors"
                >
                  <Upload className="w-3.5 h-3.5 text-sky-400" />
                  <span>Upload Image</span>
                </button>

                <button
                  type="button"
                  onClick={handleGenerateAvatar}
                  disabled={generatingAvatar}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-purple-950/60 hover:bg-purple-900/70 text-purple-200 text-xs font-semibold border border-purple-500/40 cursor-pointer transition-colors disabled:opacity-50"
                >
                  {generatingAvatar ? (
                    <Loader2 className="w-3.5 h-3.5 text-amber-300 animate-spin" />
                  ) : (
                    <Wand2 className="w-3.5 h-3.5 text-amber-300" />
                  )}
                  <span>{generatingAvatar ? 'Generating...' : 'Generate AI Portrait'}</span>
                </button>

                {character.avatarUrl && (
                  <button
                    type="button"
                    onClick={() => onChange({ avatarUrl: '' })}
                    title="Clear avatar image"
                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-950 text-slate-400 hover:text-rose-400 border border-slate-700 cursor-pointer transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              <input
                type="text"
                value={avatarPrompt}
                onChange={(e) => setAvatarPrompt(e.target.value)}
                placeholder="Optional visual prompt for AI portrait generation (or uses Physical Description)..."
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-100 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                onKeyDown={(e) => e.key === 'Enter' && handleGenerateAvatar()}
              />
              <input
                type="text"
                value={character.avatarUrl.startsWith('data:') ? '' : character.avatarUrl}
                onChange={(e) => onChange({ avatarUrl: e.target.value })}
                placeholder={
                  character.avatarUrl.startsWith('data:')
                    ? 'Custom uploaded / AI-generated image active (paste URL to override)'
                    : 'Or paste direct image URL (https://...)'
                }
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-100 focus:outline-none focus:ring-2 focus:ring-rose-500/50"
              />
            </div>
          </div>
        </div>
      </div>

      {aiMessage && (
        <div className="p-3 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 text-xs font-semibold animate-fadeIn">
          ✓ {aiMessage}
        </div>
      )}

      {/* Trait Textfields */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 flex flex-col">
          <h3 className="text-sm font-bold text-slate-200">Physical & Sensory Profile</h3>

          <div className="flex-1 flex flex-col">
            <div className="flex items-center justify-between gap-1 mb-1.5">
              <label className="text-xs font-semibold text-slate-400">Detailed Physical Description</label>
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
              placeholder="Describe height, build, jawline, eye color, skin texture, tattoos, or distinctive physical markers..."
              className="w-full flex-1 min-h-[148px] bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs text-slate-100 focus:outline-none focus:ring-2 focus:ring-rose-500/50 leading-relaxed"
            />
          </div>

          <div>
            <div className="flex items-center justify-between gap-1 mb-1.5">
              <label className="text-xs font-semibold text-slate-400">Signature Scent</label>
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
              placeholder="e.g. Smoky cedarwood, jasmine, warm amber, sea salt, or aged bourbon"
              className="w-full min-h-[80px] bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs text-slate-100 focus:outline-none focus:ring-2 focus:ring-rose-500/50 leading-relaxed"
            />
          </div>

          <div>
            <div className="flex items-center justify-between gap-1 mb-1.5">
              <label className="text-xs font-semibold text-slate-400">Wardrobe & Style Aesthetic</label>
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
              placeholder="e.g. Dark luxury, tailored wool, silk slips, or distressed leather"
              className="w-full min-h-[80px] bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs text-slate-100 focus:outline-none focus:ring-2 focus:ring-rose-500/50 leading-relaxed"
            />
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 flex flex-col">
          <h3 className="text-sm font-bold text-slate-200">Voice & Somatic Leaks</h3>

          <div className="flex-1 flex flex-col">
            <div className="flex items-center justify-between gap-1 mb-1.5">
              <label className="text-xs font-semibold text-slate-400">Voice & Speech Mannerisms</label>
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
              placeholder="e.g. Low gravelly baritone; deliberate pauses; adjusts cufflinks when under tension..."
              className="w-full flex-1 min-h-[155px] bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs text-slate-100 focus:outline-none focus:ring-2 focus:ring-rose-500/50 leading-relaxed"
            />
          </div>

          <div className="flex-1 flex flex-col">
            <div className="flex items-center justify-between gap-1 mb-1.5">
              <label className="text-xs font-semibold text-amber-400 flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5" />
                <span>Physical Shadow Leaks (Involuntary Micro-Behaviors)</span>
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
              placeholder="What reveals their true hidden emotional/sexual state when they try to mask it? (e.g. Jaw clenches when touched on the nape; dilated pupils when helpless; biting lower lip when suppressing intense desire)"
              className="w-full flex-1 min-h-[155px] bg-slate-950 border border-amber-500/30 rounded-lg p-3 text-xs text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500/50 leading-relaxed"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

