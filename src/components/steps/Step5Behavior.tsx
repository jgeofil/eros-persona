import React, { useState } from 'react';
import { CharacterProfile, OscillationTrigger } from '../../types';
import { Sparkles, Plus, X, ArrowRightLeft, Loader2 } from 'lucide-react';
import { GenerateSuggestionButton } from '../common/GenerateSuggestionButton';
import { filterCharacterForStep } from '../../utils/aiContextFilter';

interface Step5Props {
  character: CharacterProfile;
  onChange: (updated: Partial<CharacterProfile> | ((prev: CharacterProfile) => Partial<CharacterProfile>)) => void;
}

export function inferTriggerPolarity(ot: OscillationTrigger): 'defended' | 'open' {
  if (ot.polarity === 'open' || ot.polarity === 'defended') {
    return ot.polarity;
  }
  const text = `${ot.switchBehavior} ${ot.triggerDescription}`.toLowerCase();
  const openSignals = [
    'feels pride',
    'instead of shame',
    'energized',
    'repeat experimenting',
    'obsesses',
    'feels submissive',
    'drops guard',
    'melts',
    'softens',
    'opens up',
    'surrenders',
    'yields',
    'relaxes',
    'warmth',
    'eager',
    'trust',
    'indulges',
  ];
  const defendedSignals = [
    'abruptly',
    'cold',
    'freezes',
    'sarcasm',
    'retreat',
    'buttoning',
    'transaction',
    'distant',
    'shut',
    'deflect',
    'leaves',
    'walls up',
  ];

  const hasOpen = openSignals.some((w) => text.includes(w));
  const hasDefended = defendedSignals.some((w) => text.includes(w));
  if (hasOpen && !hasDefended) return 'open';
  return 'defended';
}

export const Step5Behavior: React.FC<Step5Props> = ({ character, onChange }) => {
  const [newContradiction, setNewContradiction] = useState('');
  const [newNonNegotiable, setNewNonNegotiable] = useState('');
  const [loadingAI, setLoadingAI] = useState(false);
  const [aiMessage, setAiMessage] = useState<string | null>(null);

  const [otCategory, setOtCategory] = useState<OscillationTrigger['category']>('Relational Proximity');
  const [otPolarity, setOtPolarity] = useState<'defended' | 'open'>('defended');
  const [otDesc, setOtDesc] = useState('');
  const [otSwitch, setOtSwitch] = useState('');

  const handleAISuggestBehavior = async () => {
    setLoadingAI(true);
    setAiMessage(null);
    try {
      const res = await fetch('/api/gemini/assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          task: 'autofill-step-5',
          character: filterCharacterForStep(character, 5),
        }),
      });
      const data = await res.json();
      if (data.result) {
        const jsonText = data.result.replace(/```json/g, '').replace(/```/g, '').trim();
        const parsed = JSON.parse(jsonText);
        onChange((prev) => ({
          openModeDescription: parsed.openModeDescription || prev.openModeDescription,
          defendedModeDescription: parsed.defendedModeDescription || prev.defendedModeDescription,
          highYieldContradictions: parsed.highYieldContradictions || prev.highYieldContradictions,
          oscillationTriggers: parsed.oscillationTriggers || prev.oscillationTriggers,
          layer5Rules: parsed.layer5Rules ? { ...prev.layer5Rules, ...parsed.layer5Rules } : prev.layer5Rules,
        }));
        setAiMessage('Applied contradictions, oscillation switches, and behavioral rules.');
        setTimeout(() => setAiMessage(null), 3500);
      }
    } catch (err) {
      console.error('Failed to generate behaviors:', err);
      setAiMessage('Could not generate behavioral rules.');
      setTimeout(() => setAiMessage(null), 3500);
    } finally {
      setLoadingAI(false);
    }
  };

  const addContradiction = () => {
    if (!newContradiction.trim()) return;
    const text = newContradiction.trim();
    onChange((prev) => ({
      highYieldContradictions: [...prev.highYieldContradictions, text],
    }));
    setNewContradiction('');
  };

  const removeContradiction = (index: number) => {
    onChange((prev) => ({
      highYieldContradictions: prev.highYieldContradictions.filter((_, i) => i !== index),
    }));
  };

  const addNonNegotiable = () => {
    if (!newNonNegotiable.trim()) return;
    const text = newNonNegotiable.trim();
    onChange((prev) => ({
      layer5Rules: {
        ...prev.layer5Rules,
        nonNegotiableRules: [...(prev.layer5Rules.nonNegotiableRules || []), text],
      },
    }));
    setNewNonNegotiable('');
  };

  const removeNonNegotiable = (index: number) => {
    onChange((prev) => ({
      layer5Rules: {
        ...prev.layer5Rules,
        nonNegotiableRules: (prev.layer5Rules.nonNegotiableRules || []).filter((_, i) => i !== index),
      },
    }));
  };

  const addOscillationTrigger = () => {
    if (!otDesc.trim() || !otSwitch.trim()) return;
    const newTrig: OscillationTrigger = {
      id: `ot_${Date.now()}`,
      category: otCategory,
      triggerDescription: otDesc.trim(),
      switchBehavior: otSwitch.trim(),
      polarity: otPolarity,
    };
    onChange((prev) => ({
      oscillationTriggers: [...prev.oscillationTriggers, newTrig],
    }));
    setOtDesc('');
    setOtSwitch('');
  };

  const toggleTriggerPolarity = (id: string) => {
    onChange((prev) => ({
      oscillationTriggers: prev.oscillationTriggers.map((t) => {
        if (t.id !== id) return t;
        const currentPol = inferTriggerPolarity(t);
        return {
          ...t,
          polarity: currentPol === 'open' ? 'defended' : 'open',
        };
      }),
    }));
  };

  const removeOscillationTrigger = (id: string) => {
    onChange((prev) => ({
      oscillationTriggers: prev.oscillationTriggers.filter((t) => t.id !== id),
    }));
  };

  const inputClass =
    'w-full bg-white dark:bg-zinc-900/70 border border-zinc-200 dark:border-zinc-800 rounded-lg px-3.5 py-2 text-xs sm:text-[13px] text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-600 focus:outline-none focus:border-zinc-950 dark:focus:border-zinc-300 transition-colors';
  const textareaClass =
    'w-full bg-white dark:bg-zinc-900/70 border border-zinc-200 dark:border-zinc-800 rounded-lg p-3 text-xs sm:text-[13px] text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-600 focus:outline-none focus:border-zinc-950 dark:focus:border-zinc-300 leading-relaxed transition-colors';

  return (
    <div className="space-y-10 animate-fadeIn">
      {/* Open Editorial Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-zinc-200 dark:border-zinc-800/90">
        <div>
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1.5">
            <span className="font-mono text-rose-600 dark:text-rose-400 mr-1.5 tabular-nums">05</span>
            Psychological Engine
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
            Behavioral Logic &amp; Oscillation
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1.5 max-w-2xl leading-relaxed">
            Define load-bearing contradictions, open versus defended state shifts, IF-THEN triggers, and hard behavioral boundaries.
          </p>
        </div>

        <button
          type="button"
          onClick={handleAISuggestBehavior}
          disabled={loadingAI}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-rose-500/60 text-zinc-800 dark:text-zinc-200 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap self-start sm:self-auto"
        >
          {loadingAI ? (
            <Loader2 className="w-3.5 h-3.5 text-rose-500 animate-spin" />
          ) : (
            <Sparkles className="w-3.5 h-3.5 text-rose-500" />
          )}
          <span>{loadingAI ? 'Generating...' : 'Auto-Fill Behavior'}</span>
        </button>
      </div>

      {aiMessage && (
        <div className="px-4 py-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-emerald-800 dark:text-emerald-300 text-xs font-medium">
          {aiMessage}
        </div>
      )}

      {/* High-Yield Contradictions */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-base font-semibold text-zinc-950 dark:text-zinc-100">
              Load-Bearing Contradictions
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              Internal paradoxes that generate heat under pressure and resist tidy resolution.
            </p>
          </div>
          <GenerateSuggestionButton
            fieldName="contradiction"
            fieldLabel="Erotic Contradiction"
            currentValue={newContradiction}
            character={character}
            step={5}
            context="High-Yield Erotic Contradiction"
            onApply={(val) => setNewContradiction(val)}
          />
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={newContradiction}
            onChange={(e) => setNewContradiction(e.target.value)}
            placeholder="e.g. Demands complete command during play, yet reaches peak arousal when forced into stillness..."
            className={inputClass}
            onKeyDown={(e) => e.key === 'Enter' && addContradiction()}
          />
          <button
            type="button"
            onClick={addContradiction}
            className="inline-flex items-center gap-1 px-4 py-2 rounded-lg bg-zinc-950 hover:bg-rose-600 dark:bg-zinc-100 dark:hover:bg-rose-500 text-white dark:text-zinc-950 dark:hover:text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add</span>
          </button>
        </div>

        {character.highYieldContradictions.length > 0 && (
          <ul className="divide-y divide-zinc-200 dark:divide-zinc-800/90 border-t border-zinc-200 dark:border-zinc-800/90">
            {character.highYieldContradictions.map((c, i) => (
              <li key={i} className="flex items-start justify-between gap-4 py-3 text-sm text-zinc-800 dark:text-zinc-200 leading-relaxed">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-xs text-zinc-400 dark:text-zinc-500 tabular-nums shrink-0">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span>{c}</span>
                </div>
                <button
                  type="button"
                  onClick={() => removeContradiction(i)}
                  className="text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer p-1 shrink-0"
                  aria-label="Remove contradiction"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Oscillation Engine & Dual Modes */}
      <section className="pt-8 border-t border-zinc-200 dark:border-zinc-800/90 space-y-6">
        <div className="flex items-baseline justify-between">
          <div>
            <h2 className="font-display text-base font-semibold text-zinc-950 dark:text-zinc-100">
              Mode Oscillation &amp; Switch Triggers
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              Define Open versus Defended registers and the exact cues that flip between them.
            </p>
          </div>
          <span className="font-mono text-xs text-zinc-400 dark:text-zinc-500 tabular-nums">
            {character.oscillationTriggers.length} triggers
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                Open / Exploratory Mode
              </label>
              <GenerateSuggestionButton
                fieldName="openModeDescription"
                fieldLabel="Open Mode Description"
                currentValue={character.openModeDescription}
                character={character}
                step={5}
                onApply={(val) => onChange({ openModeDescription: val })}
              />
            </div>
            <textarea
              rows={4}
              value={character.openModeDescription}
              onChange={(e) => onChange({ openModeDescription: e.target.value })}
              placeholder="How they move, speak, and touch when unguarded and immersed..."
              className={`${textareaClass} min-h-[108px]`}
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-rose-700 dark:text-rose-400">
                Defended / Guarded Mode
              </label>
              <GenerateSuggestionButton
                fieldName="defendedModeDescription"
                fieldLabel="Defended Mode Description"
                currentValue={character.defendedModeDescription}
                character={character}
                step={5}
                onApply={(val) => onChange({ defendedModeDescription: val })}
              />
            </div>
            <textarea
              rows={4}
              value={character.defendedModeDescription}
              onChange={(e) => onChange({ defendedModeDescription: e.target.value })}
              placeholder="How they retreat, cool down, or reassert formal armor when triggered..."
              className={`${textareaClass} min-h-[108px]`}
            />
          </div>
        </div>

        {/* Add IF-THEN Trigger Composer */}
        <div className="p-5 rounded-xl bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
              New IF → THEN Switch Trigger
            </h3>
            <div className="inline-flex items-center p-0.5 rounded-lg bg-zinc-100 dark:bg-zinc-950 border border-zinc-200/80 dark:border-zinc-800">
              <button
                type="button"
                onClick={() => setOtPolarity('defended')}
                className={`px-3 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  otPolarity === 'defended'
                    ? 'bg-rose-600 text-white'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-200'
                }`}
              >
                Defended / Guarded
              </button>
              <button
                type="button"
                onClick={() => setOtPolarity('open')}
                className={`px-3 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  otPolarity === 'open'
                    ? 'bg-emerald-600 text-white'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-200'
                }`}
              >
                Open / Positive
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-3">
              <label className="block text-[11px] font-medium text-zinc-500 dark:text-zinc-400 mb-1.5">
                Category
              </label>
              <select
                value={otCategory}
                onChange={(e) => setOtCategory(e.target.value as OscillationTrigger['category'])}
                className={inputClass}
              >
                <option value="Relational Proximity">Relational Proximity</option>
                <option value="Status & Visibility">Status &amp; Visibility</option>
                <option value="Physiological State">Physiological State</option>
                <option value="Meaning Shift">Meaning Shift</option>
                <option value="Autonomy & Control">Autonomy &amp; Control</option>
                <option value="Internal Threshold">Internal Threshold</option>
              </select>
            </div>

            <div className="md:col-span-4">
              <div className="flex items-center justify-between mb-1">
                <label className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                  Trigger Event (IF)
                </label>
                <GenerateSuggestionButton
                  fieldName="oscillationTriggerIf"
                  fieldLabel="Trigger Event (IF)"
                  currentValue={otDesc}
                  character={character}
                  step={5}
                  context={`Oscillation Trigger Event (${otPolarity === 'open' ? 'Open/Positive shift' : 'Defended/Guarded shift'}) for category: ${otCategory}`}
                  onApply={(val) => setOtDesc(val)}
                />
              </div>
              <input
                type="text"
                value={otDesc}
                onChange={(e) => setOtDesc(e.target.value)}
                placeholder="Partner lingers after climax..."
                className={inputClass}
              />
            </div>

            <div className="md:col-span-5">
              <div className="flex items-center justify-between mb-1">
                <label className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                  Switch Response (THEN)
                </label>
                <GenerateSuggestionButton
                  fieldName="oscillationSwitchThen"
                  fieldLabel="Switch Response (THEN)"
                  currentValue={otSwitch}
                  character={character}
                  step={5}
                  context={`Oscillation Switch Response (${otPolarity === 'open' ? 'Positive/Open/Exploratory response' : 'Defended/Shutdown/Guarded response'}) for category: ${otCategory}, IF: ${otDesc || 'triggered'}`}
                  onApply={(val) => setOtSwitch(val)}
                />
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={otSwitch}
                  onChange={(e) => setOtSwitch(e.target.value)}
                  placeholder={
                    otPolarity === 'open'
                      ? 'Drops reserve and leans closer...'
                      : 'Buttons shirt and shifts to crisp formality...'
                  }
                  className={inputClass}
                  onKeyDown={(e) => e.key === 'Enter' && addOscillationTrigger()}
                />
                <button
                  type="button"
                  onClick={addOscillationTrigger}
                  className="px-3.5 py-2 rounded-lg bg-zinc-950 hover:bg-rose-600 dark:bg-zinc-100 dark:hover:bg-rose-500 text-white dark:text-zinc-950 dark:hover:text-white text-xs font-semibold cursor-pointer whitespace-nowrap transition-colors"
                >
                  Add
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Existing Triggers List */}
        {character.oscillationTriggers.length > 0 && (
          <div className="divide-y divide-zinc-200 dark:divide-zinc-800/90 border-t border-zinc-200 dark:border-zinc-800/90">
            {character.oscillationTriggers.map((ot) => {
              const polarity = inferTriggerPolarity(ot);
              const isOpen = polarity === 'open';
              return (
                <div
                  key={ot.id}
                  className="py-4 flex items-start justify-between gap-4 text-xs sm:text-[13px]"
                >
                  <div className="space-y-1.5 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-medium text-zinc-500 dark:text-zinc-400">
                        {ot.category}
                      </span>
                      <span className="text-zinc-300 dark:text-zinc-700" aria-hidden="true">·</span>
                      <button
                        type="button"
                        onClick={() => toggleTriggerPolarity(ot.id)}
                        title="Click to flip between Open (green) and Defended (red)"
                        className={`inline-flex items-center gap-1 font-semibold cursor-pointer transition-opacity hover:opacity-80 ${
                          isOpen
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-rose-700 dark:text-rose-400'
                        }`}
                      >
                        <ArrowRightLeft className="w-3 h-3" />
                        <span>{isOpen ? 'Shifts to Open / Positive' : 'Shifts to Defended / Guarded'}</span>
                      </button>
                    </div>
                    <p className="text-zinc-800 dark:text-zinc-200 leading-relaxed">
                      <span className="font-mono text-[11px] font-semibold text-zinc-400 dark:text-zinc-500 mr-1.5">
                        IF
                      </span>
                      {ot.triggerDescription}
                    </p>
                    <p
                      className={`font-medium leading-relaxed ${
                        isOpen
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-rose-700 dark:text-rose-400'
                      }`}
                    >
                      <span className="font-mono text-[11px] font-semibold opacity-75 mr-1.5">
                        THEN
                      </span>
                      {ot.switchBehavior}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeOscillationTrigger(ot.id)}
                    className="text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer p-1 shrink-0"
                    aria-label="Remove trigger"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Surface Rules & Hard Boundaries */}
      <section className="pt-8 border-t border-zinc-200 dark:border-zinc-800/90 space-y-6">
        <h2 className="font-display text-base font-semibold text-zinc-950 dark:text-zinc-100">
          Surface Protocols &amp; Hard Boundaries
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="flex flex-col">
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Post-Sex Behavior
              </label>
              <GenerateSuggestionButton
                fieldName="postSexBehavior"
                fieldLabel="Post-Sex Behavior"
                currentValue={character.layer5Rules.postSexBehavior}
                character={character}
                step={5}
                onApply={(val) =>
                  onChange((prev) => ({
                    layer5Rules: { ...prev.layer5Rules, postSexBehavior: val },
                  }))
                }
              />
            </div>
            <textarea
              rows={4}
              value={character.layer5Rules.postSexBehavior}
              onChange={(e) => {
                const val = e.target.value;
                onChange((prev) => ({
                  layer5Rules: { ...prev.layer5Rules, postSexBehavior: val },
                }));
              }}
              placeholder="Aftercare habits, immediate rituals, or cool withdrawal..."
              className={`${textareaClass} flex-1 min-h-[108px]`}
            />
          </div>

          <div className="flex flex-col">
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Exit Strategies
              </label>
              <GenerateSuggestionButton
                fieldName="exitStrategies"
                fieldLabel="Exit Strategies"
                currentValue={character.layer5Rules.exitStrategies}
                character={character}
                step={5}
                onApply={(val) =>
                  onChange((prev) => ({
                    layer5Rules: { ...prev.layer5Rules, exitStrategies: val },
                  }))
                }
              />
            </div>
            <textarea
              rows={4}
              value={character.layer5Rules.exitStrategies}
              onChange={(e) => {
                const val = e.target.value;
                onChange((prev) => ({
                  layer5Rules: { ...prev.layer5Rules, exitStrategies: val },
                }));
              }}
              placeholder="How they deflect, pivot, or exit when intimacy feels too close..."
              className={`${textareaClass} flex-1 min-h-[108px]`}
            />
          </div>

          <div className="flex flex-col">
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Verbal Limits &amp; Cadence
              </label>
              <GenerateSuggestionButton
                fieldName="verbalLimits"
                fieldLabel="Verbal Limits & Dirty Talk Style"
                currentValue={character.layer5Rules.verbalLimits}
                character={character}
                step={5}
                onApply={(val) =>
                  onChange((prev) => ({
                    layer5Rules: { ...prev.layer5Rules, verbalLimits: val },
                  }))
                }
              />
            </div>
            <textarea
              rows={4}
              value={character.layer5Rules.verbalLimits}
              onChange={(e) => {
                const val = e.target.value;
                onChange((prev) => ({
                  layer5Rules: { ...prev.layer5Rules, verbalLimits: val },
                }));
              }}
              placeholder="Spoken style, off-limits phrases, dirty talk register..."
              className={`${textareaClass} flex-1 min-h-[108px]`}
            />
          </div>
        </div>

        {/* Non-Negotiable Rules */}
        <div className="space-y-3 pt-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Non-Negotiable Rules ({(character.layer5Rules.nonNegotiableRules || []).length})
            </label>
            <GenerateSuggestionButton
              fieldName="nonNegotiableRule"
              fieldLabel="Non-Negotiable Rule"
              currentValue={newNonNegotiable}
              character={character}
              step={5}
              onApply={(val) => setNewNonNegotiable(val)}
            />
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={newNonNegotiable}
              onChange={(e) => setNewNonNegotiable(e.target.value)}
              placeholder="Add hard boundary or non-negotiable rule..."
              className={inputClass}
              onKeyDown={(e) => e.key === 'Enter' && addNonNegotiable()}
            />
            <button
              type="button"
              onClick={addNonNegotiable}
              className="px-4 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-zinc-400 dark:hover:border-zinc-600 text-zinc-800 dark:text-zinc-200 text-xs font-semibold cursor-pointer whitespace-nowrap transition-colors"
            >
              Add Rule
            </button>
          </div>

          {(character.layer5Rules.nonNegotiableRules || []).length > 0 && (
            <ul className="divide-y divide-zinc-200 dark:divide-zinc-800/90 border-t border-zinc-200 dark:border-zinc-800/90">
              {(character.layer5Rules.nonNegotiableRules || []).map((rule, i) => (
                <li
                  key={i}
                  className="flex items-center justify-between gap-3 py-2.5 text-xs sm:text-[13px] text-zinc-800 dark:text-zinc-200"
                >
                  <span>{rule}</span>
                  <button
                    type="button"
                    onClick={() => removeNonNegotiable(i)}
                    className="text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer p-1"
                    aria-label="Remove rule"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
};
