import React, { useState } from 'react';
import {
  CharacterProfile,
  AttachmentStyle,
  PowerPosition,
  EroticBlueprint,
} from '../../types';
import { Sparkles, Plus, X, Loader2 } from 'lucide-react';
import { GenerateSuggestionButton } from '../common/GenerateSuggestionButton';
import { filterCharacterForStep } from '../../utils/aiContextFilter';

interface Step3Props {
  character: CharacterProfile;
  onChange: (updated: Partial<CharacterProfile> | ((prev: CharacterProfile) => Partial<CharacterProfile>)) => void;
}

export const Step3Frameworks: React.FC<Step3Props> = ({ character, onChange }) => {
  const [newTurnOn, setNewTurnOn] = useState('');
  const [newBrake, setNewBrake] = useState('');
  const [loadingAI, setLoadingAI] = useState(false);
  const [aiMessage, setAiMessage] = useState<string | null>(null);

  const handleAISuggestFrameworks = async () => {
    setLoadingAI(true);
    setAiMessage(null);
    try {
      const res = await fetch('/api/gemini/assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          task: 'autofill-step-3',
          character: filterCharacterForStep(character, 3),
        }),
      });
      const data = await res.json();
      if (data.result) {
        const jsonText = data.result.replace(/```json/g, '').replace(/```/g, '').trim();
        const parsed = JSON.parse(jsonText);
        onChange((prev) => ({
          sesExcitationScore: parsed.sesExcitationScore ?? prev.sesExcitationScore,
          sisInhibitionScore: parsed.sisInhibitionScore ?? prev.sisInhibitionScore,
          excitationTriggers: parsed.excitationTriggers || prev.excitationTriggers,
          inhibitionBrakes: parsed.inhibitionBrakes || prev.inhibitionBrakes,
          attachmentStyle: parsed.attachmentStyle || prev.attachmentStyle,
          sexualProximityPattern: parsed.sexualProximityPattern || prev.sexualProximityPattern,
          powerPosition: parsed.powerPosition || prev.powerPosition,
          powerNotes: parsed.powerNotes || prev.powerNotes,
          primaryBlueprint: parsed.primaryBlueprint || prev.primaryBlueprint,
          secondaryBlueprint: parsed.secondaryBlueprint || prev.secondaryBlueprint,
          blueprintShameDistortion: parsed.blueprintShameDistortion || prev.blueprintShameDistortion,
          layer1Core: parsed.layer1Core ? { ...prev.layer1Core, ...parsed.layer1Core } : prev.layer1Core,
          layer2Shadow: parsed.layer2Shadow ? { ...prev.layer2Shadow, ...parsed.layer2Shadow } : prev.layer2Shadow,
        }));
        setAiMessage('Applied Dual Control and 5-Layer psychological frameworks.');
        setTimeout(() => setAiMessage(null), 3500);
      }
    } catch (err) {
      console.error('Failed to generate frameworks:', err);
      setAiMessage('Could not generate framework suggestions.');
      setTimeout(() => setAiMessage(null), 3500);
    } finally {
      setLoadingAI(false);
    }
  };

  const addTurnOn = () => {
    if (!newTurnOn.trim()) return;
    const item = newTurnOn.trim();
    onChange((prev) => ({ excitationTriggers: [...prev.excitationTriggers, item] }));
    setNewTurnOn('');
  };

  const removeTurnOn = (index: number) => {
    onChange((prev) => ({
      excitationTriggers: prev.excitationTriggers.filter((_, i) => i !== index),
    }));
  };

  const addBrake = () => {
    if (!newBrake.trim()) return;
    const item = newBrake.trim();
    onChange((prev) => ({ inhibitionBrakes: [...prev.inhibitionBrakes, item] }));
    setNewBrake('');
  };

  const removeBrake = (index: number) => {
    onChange((prev) => ({
      inhibitionBrakes: prev.inhibitionBrakes.filter((_, i) => i !== index),
    }));
  };

  const selectClass =
    'w-full bg-white dark:bg-zinc-900/70 border border-zinc-200 dark:border-zinc-800 rounded-lg px-3 py-2 text-xs font-medium text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-zinc-950 dark:focus:border-zinc-300 transition-colors';
  const textareaClass =
    'w-full bg-white dark:bg-zinc-900/70 border border-zinc-200 dark:border-zinc-800 rounded-lg p-3 text-xs sm:text-[13px] text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-600 focus:outline-none focus:border-zinc-950 dark:focus:border-zinc-300 leading-relaxed transition-colors';
  const inputClass =
    'flex-1 bg-white dark:bg-zinc-900/70 border border-zinc-200 dark:border-zinc-800 rounded-lg px-3 py-2 text-xs text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-600 focus:outline-none focus:border-zinc-950 dark:focus:border-zinc-300 transition-colors';

  return (
    <div className="space-y-10 animate-fadeIn">
      {/* Open Editorial Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-zinc-200 dark:border-zinc-800/90">
        <div>
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1.5">
            <span className="font-mono text-rose-600 dark:text-rose-400 mr-1.5 tabular-nums">03</span>
            Psychological Engine
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
            Core Frameworks &amp; Depth
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1.5 max-w-2xl leading-relaxed">
            Calibrate Dual Control acceleration versus brakes, relational attachment, power dynamics, erotic blueprint, and the Core–Shadow engine.
          </p>
        </div>

        <button
          type="button"
          onClick={handleAISuggestFrameworks}
          disabled={loadingAI}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-rose-500/60 text-zinc-800 dark:text-zinc-200 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap self-start sm:self-auto"
        >
          {loadingAI ? (
            <Loader2 className="w-3.5 h-3.5 text-rose-500 animate-spin" />
          ) : (
            <Sparkles className="w-3.5 h-3.5 text-rose-500" />
          )}
          <span>{loadingAI ? 'Generating...' : 'Auto-Fill Frameworks'}</span>
        </button>
      </div>

      {aiMessage && (
        <div className="px-4 py-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-emerald-800 dark:text-emerald-300 text-xs font-medium">
          {aiMessage}
        </div>
      )}

      {/* Dual Control Model */}
      <section className="space-y-6">
        <div className="flex items-baseline justify-between">
          <h2 className="font-display text-base font-semibold text-zinc-950 dark:text-zinc-100">
            Dual Control Model
          </h2>
          <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400 tabular-nums">
            SES {character.sesExcitationScore}/10 · SIS {character.sisInhibitionScore}/10
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* SES Column */}
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between items-baseline">
                <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                  Excitation Accelerator (SES)
                </span>
                <span className="font-mono text-sm font-semibold text-zinc-950 dark:text-zinc-50 tabular-nums">
                  {character.sesExcitationScore}/10
                </span>
              </div>
              <input
                type="range"
                min="1"
                max="10"
                value={character.sesExcitationScore}
                onChange={(e) => onChange({ sesExcitationScore: Number(e.target.value) })}
                className="w-full"
              />
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                How readily sensory, relational, or psychological cues ignite arousal.
              </p>
            </div>

            <div className="pt-2 space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Turn-On Triggers ({character.excitationTriggers.length})
                </label>
                <GenerateSuggestionButton
                  fieldName="excitationTrigger"
                  fieldLabel="Turn-On Trigger"
                  currentValue={newTurnOn}
                  character={character}
                  step={3}
                  context="SES Excitation Turn-On trigger"
                  onApply={(val) => setNewTurnOn(val)}
                />
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newTurnOn}
                  onChange={(e) => setNewTurnOn(e.target.value)}
                  placeholder="Add turn-on trigger..."
                  className={inputClass}
                  onKeyDown={(e) => e.key === 'Enter' && addTurnOn()}
                />
                <button
                  type="button"
                  onClick={addTurnOn}
                  className="px-3 py-2 rounded-lg bg-zinc-950 hover:bg-rose-600 dark:bg-zinc-100 dark:hover:bg-rose-500 text-white dark:text-zinc-950 dark:hover:text-white transition-colors cursor-pointer"
                  aria-label="Add turn-on trigger"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
              <ul className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
                {character.excitationTriggers.map((trig, i) => (
                  <li key={i} className="flex items-center justify-between gap-2 py-2 text-xs text-zinc-700 dark:text-zinc-300">
                    <span>{trig}</span>
                    <button
                      type="button"
                      onClick={() => removeTurnOn(i)}
                      className="text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer p-1"
                      aria-label="Remove trigger"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* SIS Column */}
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between items-baseline">
                <span className="text-xs font-semibold text-rose-700 dark:text-rose-400">
                  Inhibition Brakes (SIS)
                </span>
                <span className="font-mono text-sm font-semibold text-zinc-950 dark:text-zinc-50 tabular-nums">
                  {character.sisInhibitionScore}/10
                </span>
              </div>
              <input
                type="range"
                min="1"
                max="10"
                value={character.sisInhibitionScore}
                onChange={(e) => onChange({ sisInhibitionScore: Number(e.target.value) })}
                className="w-full"
              />
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Sensitivity to shutdown from shame, exposure, or perceived loss of control.
              </p>
            </div>

            <div className="pt-2 space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Shutdown Brakes ({character.inhibitionBrakes.length})
                </label>
                <GenerateSuggestionButton
                  fieldName="inhibitionBrake"
                  fieldLabel="Inhibition Brake"
                  currentValue={newBrake}
                  character={character}
                  step={3}
                  context="SIS Inhibition Brake shutdown trigger"
                  onApply={(val) => setNewBrake(val)}
                />
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newBrake}
                  onChange={(e) => setNewBrake(e.target.value)}
                  placeholder="Add shutdown brake..."
                  className={inputClass}
                  onKeyDown={(e) => e.key === 'Enter' && addBrake()}
                />
                <button
                  type="button"
                  onClick={addBrake}
                  className="px-3 py-2 rounded-lg bg-zinc-950 hover:bg-rose-600 dark:bg-zinc-100 dark:hover:bg-rose-500 text-white dark:text-zinc-950 dark:hover:text-white transition-colors cursor-pointer"
                  aria-label="Add shutdown brake"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
              <ul className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
                {character.inhibitionBrakes.map((brk, i) => (
                  <li key={i} className="flex items-center justify-between gap-2 py-2 text-xs text-zinc-700 dark:text-zinc-300">
                    <span>{brk}</span>
                    <button
                      type="button"
                      onClick={() => removeBrake(i)}
                      className="text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer p-1"
                      aria-label="Remove brake"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Attachment, Power, & Blueprint Matrix */}
      <section className="pt-8 border-t border-zinc-200 dark:border-zinc-800/90 space-y-5">
        <h2 className="font-display text-base font-semibold text-zinc-950 dark:text-zinc-100">
          Attachment, Power &amp; Blueprint
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Attachment */}
          <div className="flex flex-col space-y-3">
            <label className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
              Attachment Style
            </label>
            <select
              value={character.attachmentStyle}
              onChange={(e) => onChange({ attachmentStyle: e.target.value as AttachmentStyle })}
              className={selectClass}
            >
              <option value="dismissive_avoidant">Dismissive Avoidant</option>
              <option value="fearful_disorganized">Fearful Disorganized</option>
              <option value="anxious_preoccupied">Anxious Preoccupied</option>
              <option value="secure">Secure</option>
            </select>
            <div className="flex-1 flex flex-col">
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs text-zinc-500 dark:text-zinc-400">Proximity Pattern</label>
                <GenerateSuggestionButton
                  fieldName="sexualProximityPattern"
                  fieldLabel="Sexual Proximity Pattern"
                  currentValue={character.sexualProximityPattern}
                  character={character}
                  step={3}
                  onApply={(val) => onChange({ sexualProximityPattern: val })}
                />
              </div>
              <textarea
                rows={5}
                value={character.sexualProximityPattern}
                onChange={(e) => onChange({ sexualProximityPattern: e.target.value })}
                placeholder="How attachment manifests in physical and emotional closeness..."
                className={`${textareaClass} flex-1 min-h-[124px]`}
              />
            </div>
          </div>

          {/* Power */}
          <div className="flex flex-col space-y-3">
            <label className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
              Power × Desire Stance
            </label>
            <select
              value={character.powerPosition}
              onChange={(e) => onChange({ powerPosition: e.target.value as PowerPosition })}
              className={selectClass}
            >
              <option value="dominant_self">Dominant · Self-Focused</option>
              <option value="pleasure_dom">Pleasure Dom · Partner-Focused</option>
              <option value="greedy_bottom">Greedy Receptive · Self-Focused</option>
              <option value="service_surrender">Service Surrender · Partner-Focused</option>
              <option value="fluid_switch">Fluid Switch</option>
            </select>
            <div className="flex-1 flex flex-col">
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs text-zinc-500 dark:text-zinc-400">Power Notes</label>
                <GenerateSuggestionButton
                  fieldName="powerNotes"
                  fieldLabel="Power Notes"
                  currentValue={character.powerNotes}
                  character={character}
                  step={3}
                  onApply={(val) => onChange({ powerNotes: val })}
                />
              </div>
              <textarea
                rows={5}
                value={character.powerNotes}
                onChange={(e) => onChange({ powerNotes: e.target.value })}
                placeholder="Defensive authority versus mutual play and covert surrender..."
                className={`${textareaClass} flex-1 min-h-[124px]`}
              />
            </div>
          </div>

          {/* Blueprint */}
          <div className="flex flex-col space-y-3">
            <label className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
              Erotic Blueprint
            </label>
            <select
              value={character.primaryBlueprint}
              onChange={(e) => onChange({ primaryBlueprint: e.target.value as EroticBlueprint })}
              className={selectClass}
            >
              <option value="kinky">Kinky (Power, taboo, edge)</option>
              <option value="sensual">Sensual (Atmosphere, scent, touch)</option>
              <option value="sexual">Sexual (Direct physicality)</option>
              <option value="energetic">Energetic (Tease, anticipation)</option>
              <option value="shapeshifter">Shapeshifter (Fluid across all)</option>
            </select>
            <div className="flex-1 flex flex-col">
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs text-zinc-500 dark:text-zinc-400">
                  Blueprint Shame Distortion
                </label>
                <GenerateSuggestionButton
                  fieldName="blueprintShameDistortion"
                  fieldLabel="Blueprint Shame Distortion"
                  currentValue={character.blueprintShameDistortion}
                  character={character}
                  step={3}
                  onApply={(val) => onChange({ blueprintShameDistortion: val })}
                />
              </div>
              <textarea
                rows={5}
                value={character.blueprintShameDistortion}
                onChange={(e) => onChange({ blueprintShameDistortion: e.target.value })}
                placeholder="Where shame distorts or disguises their natural blueprint..."
                className={`${textareaClass} flex-1 min-h-[124px]`}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 5-Layer Psychological Depth Engine */}
      <section className="pt-8 border-t border-zinc-200 dark:border-zinc-800/90 space-y-6">
        <h2 className="font-display text-base font-semibold text-zinc-950 dark:text-zinc-100">
          5-Layer Depth Engine
        </h2>

        {/* Layer 1 */}
        <div className="space-y-3">
          <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
            Layer 1 · Core Motivational Engine
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="flex flex-col">
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Core Wound
                </label>
                <GenerateSuggestionButton
                  fieldName="coreWound"
                  fieldLabel="Core Wound"
                  currentValue={character.layer1Core.coreWound}
                  character={character}
                  step={3}
                  onApply={(val) =>
                    onChange((prev) => ({
                      layer1Core: { ...prev.layer1Core, coreWound: val },
                    }))
                  }
                />
              </div>
              <textarea
                rows={4}
                value={character.layer1Core.coreWound}
                onChange={(e) => {
                  const val = e.target.value;
                  onChange((prev) => ({
                    layer1Core: { ...prev.layer1Core, coreWound: val },
                  }));
                }}
                placeholder="Formative betrayal, abandonment, or loss of sovereignty..."
                className={`${textareaClass} flex-1 min-h-[104px]`}
              />
            </div>

            <div className="flex flex-col">
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Core Desire
                </label>
                <GenerateSuggestionButton
                  fieldName="coreDesire"
                  fieldLabel="Core Desire"
                  currentValue={character.layer1Core.coreDesire}
                  character={character}
                  step={3}
                  onApply={(val) =>
                    onChange((prev) => ({
                      layer1Core: { ...prev.layer1Core, coreDesire: val },
                    }))
                  }
                />
              </div>
              <textarea
                rows={4}
                value={character.layer1Core.coreDesire}
                onChange={(e) => {
                  const val = e.target.value;
                  onChange((prev) => ({
                    layer1Core: { ...prev.layer1Core, coreDesire: val },
                  }));
                }}
                placeholder="What they crave above all: safety, devotion, unmasked closeness..."
                className={`${textareaClass} flex-1 min-h-[104px]`}
              />
            </div>

            <div className="flex flex-col">
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Primary Defense
                </label>
                <GenerateSuggestionButton
                  fieldName="primaryDefense"
                  fieldLabel="Primary Defense Mechanism"
                  currentValue={character.layer1Core.primaryDefense}
                  character={character}
                  step={3}
                  onApply={(val) =>
                    onChange((prev) => ({
                      layer1Core: { ...prev.layer1Core, primaryDefense: val },
                    }))
                  }
                />
              </div>
              <textarea
                rows={4}
                value={character.layer1Core.primaryDefense}
                onChange={(e) => {
                  const val = e.target.value;
                  onChange((prev) => ({
                    layer1Core: { ...prev.layer1Core, primaryDefense: val },
                  }));
                }}
                placeholder="Compartmentalization, preemptive detachment, polished armor..."
                className={`${textareaClass} flex-1 min-h-[104px]`}
              />
            </div>
          </div>
        </div>

        {/* Layer 2 */}
        <div className="space-y-3 pt-2">
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            Layer 2 · Persona &amp; Shadow Tension
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="flex flex-col">
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Persona (Social Face)
                </label>
                <GenerateSuggestionButton
                  fieldName="persona"
                  fieldLabel="Persona"
                  currentValue={character.layer2Shadow.persona}
                  character={character}
                  step={3}
                  onApply={(val) =>
                    onChange((prev) => ({
                      layer2Shadow: { ...prev.layer2Shadow, persona: val },
                    }))
                  }
                />
              </div>
              <textarea
                rows={4}
                value={character.layer2Shadow.persona}
                onChange={(e) => {
                  const val = e.target.value;
                  onChange((prev) => ({
                    layer2Shadow: { ...prev.layer2Shadow, persona: val },
                  }));
                }}
                placeholder="Composed, stoic, charismatic, or effortlessly controlled exterior..."
                className={`${textareaClass} flex-1 min-h-[104px]`}
              />
            </div>

            <div className="flex flex-col">
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Shadow (Hidden Need)
                </label>
                <GenerateSuggestionButton
                  fieldName="shadow"
                  fieldLabel="Shadow"
                  currentValue={character.layer2Shadow.shadow}
                  character={character}
                  step={3}
                  onApply={(val) =>
                    onChange((prev) => ({
                      layer2Shadow: { ...prev.layer2Shadow, shadow: val },
                    }))
                  }
                />
              </div>
              <textarea
                rows={4}
                value={character.layer2Shadow.shadow}
                onChange={(e) => {
                  const val = e.target.value;
                  onChange((prev) => ({
                    layer2Shadow: { ...prev.layer2Shadow, shadow: val },
                  }));
                }}
                placeholder="Covert longing to surrender, be held, or drop the weight of control..."
                className={`${textareaClass} flex-1 min-h-[104px]`}
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
