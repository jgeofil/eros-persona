import React, { useState, useEffect } from 'react';
import { CharacterProfile, ArchitectureType, ArchetypeId } from '../../types';
import { Sparkles, SlidersHorizontal, Check, Loader2 } from 'lucide-react';
import { GenerateSuggestionButton } from '../common/GenerateSuggestionButton';
import { filterCharacterForStep } from '../../utils/aiContextFilter';

interface Step1Props {
  character: CharacterProfile;
  onChange: (updated: Partial<CharacterProfile> | ((prev: CharacterProfile) => Partial<CharacterProfile>)) => void;
}

const GENDER_OPTIONS = ['Female', 'Male', 'Non-Binary', 'Transgender', 'Agender', 'Genderfluid'];
const PRONOUN_OPTIONS = ['she/her', 'he/him', 'they/them', 'ze/zir'];

const ARCHITECTURE_CARDS: Array<{
  id: ArchitectureType;
  title: string;
  signature: string;
  description: string;
}> = [
  {
    id: 'conflicted',
    title: 'Conflicted',
    signature: 'High Excitation · High Brakes',
    description:
      'Heat emerges from internal tension, avoidance, shame, and power struggles. Desire functions as emotional regulation or control.',
  },
  {
    id: 'hybrid',
    title: 'Hybrid',
    signature: 'Dual-Mode Oscillation',
    description:
      'Holds authentic pleasure appetite alongside defensive walls. Shifts fluidly between Open and Defended states under triggers.',
  },
  {
    id: 'hedonic',
    title: 'Hedonic',
    signature: 'High Excitation · Low Brakes',
    description:
      'Pleasure-forward, curious, and low-shame. Frames novelty and taboo as shared sensory discovery rather than threat.',
  },
];

export const Step1Architecture: React.FC<Step1Props> = ({ character, onChange }) => {
  const [showDiagnostic, setShowDiagnostic] = useState(false);
  const [q1, setQ1] = useState<number>(5);
  const [q2, setQ2] = useState<number>(5);
  const [q3, setQ3] = useState<number>(5);
  const [loadingAI, setLoadingAI] = useState(false);
  const [aiMessage, setAiMessage] = useState<string | null>(null);

  const [isCustomGender, setIsCustomGender] = useState<boolean>(
    Boolean(character.gender && !GENDER_OPTIONS.includes(character.gender))
  );
  const [isCustomPronouns, setIsCustomPronouns] = useState<boolean>(
    Boolean(character.pronouns && !PRONOUN_OPTIONS.includes(character.pronouns))
  );

  useEffect(() => {
    setIsCustomGender(Boolean(character.gender && !GENDER_OPTIONS.includes(character.gender)));
    setIsCustomPronouns(Boolean(character.pronouns && !PRONOUN_OPTIONS.includes(character.pronouns)));
  }, [character.id]);

  const handleAIAutoSuggest = async () => {
    setLoadingAI(true);
    setAiMessage(null);
    try {
      const res = await fetch('/api/gemini/assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          task: 'autofill-step-1',
          character: filterCharacterForStep(character, 1),
          prompt: `Generate an intriguing identity for a ${character.gender || 'diverse'} character with ${character.architectureType || 'hybrid'} sexual affect.`,
        }),
      });
      const data = await res.json();
      if (data.result) {
        const jsonText = data.result.replace(/```json/g, '').replace(/```/g, '').trim();
        const parsed = JSON.parse(jsonText);
        const nextGender = parsed.gender || character.gender;
        const nextPronouns = parsed.pronouns || character.pronouns;
        onChange((prev) => ({
          name: parsed.name || prev.name,
          title: parsed.title || prev.title,
          age: parsed.age || prev.age,
          gender: nextGender,
          pronouns: nextPronouns,
          tags: parsed.tags || prev.tags,
          architectureType: parsed.architectureType || prev.architectureType,
          primaryArchetype: parsed.primaryArchetype || prev.primaryArchetype,
        }));
        setIsCustomGender(Boolean(nextGender && !GENDER_OPTIONS.includes(nextGender)));
        setIsCustomPronouns(Boolean(nextPronouns && !PRONOUN_OPTIONS.includes(nextPronouns)));
        setAiMessage('Applied identity and orientation suggestions.');
        setTimeout(() => setAiMessage(null), 3500);
      }
    } catch (err) {
      console.error('Failed to auto-suggest Step 1:', err);
      setAiMessage('Could not generate suggestions right now.');
      setTimeout(() => setAiMessage(null), 3500);
    } finally {
      setLoadingAI(false);
    }
  };

  const applyDiagnosticResult = () => {
    let recType: ArchitectureType = 'hybrid';
    if (q1 <= 4 && q3 <= 5) {
      recType = 'conflicted';
    } else if (q1 >= 7 && q3 >= 6) {
      recType = 'hedonic';
    } else {
      recType = 'hybrid';
    }
    onChange({ architectureType: recType });
    setShowDiagnostic(false);
  };

  const getArchetypesForType = (type: ArchitectureType): { id: ArchetypeId; name: string; desc: string }[] => {
    switch (type) {
      case 'conflicted':
        return [
          { id: 'avoidant_defender', name: 'Avoidant Defender', desc: 'Passionate during play, retreats cold when emotional vulnerability threatens.' },
          { id: 'power_struggler', name: 'Power Struggler', desc: 'Uses dominance defensively to guard against neediness and surrender.' },
          { id: 'regulatory_user', name: 'Regulatory User', desc: 'Uses sex as an emotional container and stress release valve.' },
          { id: 'shame_bound_submissive', name: 'Shame-Bound Submissive', desc: 'Craves surrender, yet wrestles with post-orgasm guilt.' },
        ];
      case 'hybrid':
        return [
          { id: 'oscillating_rebel', name: 'Oscillating Rebel', desc: 'Moves rapidly between intense intimacy and sudden creative or physical withdrawal.' },
          { id: 'relational_retreater', name: 'Relational Retreater', desc: 'Open and warm with casual partners; guarded with those who matter.' },
          { id: 'dual_nature', name: 'Dual Nature', desc: 'Holds authentic pleasure appetite alongside deep protective boundaries.' },
        ];
      case 'hedonic':
        return [
          { id: 'aesthetic_sensualist', name: 'Aesthetic Sensualist', desc: 'Elevates explicit acts into rich sensory and atmospheric craft.' },
          { id: 'sensation_seeker', name: 'Sensation Seeker', desc: 'Driven by high intensity, variety, and physical restlessness.' },
          { id: 'erotic_explorer', name: 'Erotic Explorer', desc: 'Curious mapper of pleasure; skilled at warming hesitant partners.' },
          { id: 'playful_transgressor', name: 'Playful Transgressor', desc: 'Mischievous rule-breaker making taboo feel conspiratorial and fun.' },
          { id: 'generous_hedonist', name: 'Generous Hedonist', desc: 'Turned on by partner pleasure; attentive, inventive, high stamina.' },
          { id: 'confident_guide', name: 'Confident Guide', desc: 'Experienced, reassuring guide who expands boundaries smoothly.' },
        ];
    }
  };

  const currentArchetypes = getArchetypesForType(character.architectureType);
  const inputClass =
    'w-full bg-white dark:bg-zinc-900/70 border border-zinc-200 dark:border-zinc-800 rounded-lg px-3.5 py-2.5 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-600 focus:outline-none focus:border-zinc-950 dark:focus:border-zinc-300 transition-colors';

  return (
    <div className="space-y-10 animate-fadeIn">
      {/* Open Editorial Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-zinc-200 dark:border-zinc-800/90">
        <div>
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1.5">
            <span className="font-mono text-rose-600 dark:text-rose-400 mr-1.5 tabular-nums">01</span>
            Identity &amp; Orientation
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
            Architecture &amp; Identity
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1.5 max-w-2xl leading-relaxed">
            Establish core identity details and define whether erotic charge stems from internal conflict, mode oscillation, or uninhibited curiosity.
          </p>
        </div>

        <button
          type="button"
          onClick={handleAIAutoSuggest}
          disabled={loadingAI}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-rose-500/60 dark:hover:border-rose-500/60 text-zinc-800 dark:text-zinc-200 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap self-start sm:self-auto"
        >
          {loadingAI ? (
            <Loader2 className="w-3.5 h-3.5 text-rose-500 animate-spin" />
          ) : (
            <Sparkles className="w-3.5 h-3.5 text-rose-500" />
          )}
          <span>{loadingAI ? 'Generating...' : 'Auto-Fill Identity'}</span>
        </button>
      </div>

      {aiMessage && (
        <div className="px-4 py-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-emerald-800 dark:text-emerald-300 text-xs font-medium">
          {aiMessage}
        </div>
      )}

      {/* Section 1: Basic Character Identity */}
      <section className="space-y-6">
        <div className="flex items-baseline justify-between">
          <h2 className="font-display text-base font-semibold text-zinc-950 dark:text-zinc-100">
            Basic Identity
          </h2>
          <span className="text-xs text-zinc-400 dark:text-zinc-500">Required fields marked *</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-5">
          <div className="sm:col-span-5">
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Character Name *
              </label>
              <GenerateSuggestionButton
                fieldName="name"
                fieldLabel="Character Name"
                currentValue={character.name}
                character={character}
                step={1}
                onApply={(val) => onChange({ name: val })}
              />
            </div>
            <input
              type="text"
              value={character.name}
              onChange={(e) => onChange({ name: e.target.value })}
              placeholder="e.g. Julian Vance, Nadia, Soren"
              className={inputClass}
            />
          </div>

          <div className="sm:col-span-5">
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Epithet / Nickname
              </label>
              <GenerateSuggestionButton
                fieldName="title"
                fieldLabel="Nickname"
                currentValue={character.title}
                character={character}
                step={1}
                onApply={(val) => onChange({ title: val })}
              />
            </div>
            <input
              type="text"
              value={character.title}
              onChange={(e) => onChange({ title: e.target.value })}
              placeholder="e.g. The Steel Executive, Siren, Fox"
              className={inputClass}
            />
          </div>

          <div className="sm:col-span-2">
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">Age</label>
              <GenerateSuggestionButton
                fieldName="age"
                fieldLabel="Age"
                currentValue={character.age}
                character={character}
                step={1}
                onApply={(val) => onChange({ age: parseInt(val, 10) || 30 })}
              />
            </div>
            <input
              type="text"
              value={character.age}
              onChange={(e) => onChange({ age: e.target.value })}
              placeholder="28"
              className={`${inputClass} font-mono tabular-nums`}
            />
          </div>
        </div>

        {/* Gender & Pronouns — Segmented Buttons with Other-Only Input */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-1">
          <div>
            <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-2">
              Gender *
            </label>
            <div className="flex flex-wrap gap-1.5">
              {GENDER_OPTIONS.map((g) => {
                const isSelected = !isCustomGender && character.gender === g;
                return (
                  <button
                    key={g}
                    type="button"
                    onClick={() => {
                      setIsCustomGender(false);
                      onChange({ gender: g });
                    }}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                      isSelected
                        ? 'bg-zinc-950 text-white border-zinc-950 dark:bg-zinc-100 dark:text-zinc-950 dark:border-zinc-100'
                        : 'bg-white dark:bg-zinc-900/70 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600 hover:text-zinc-950 dark:hover:text-zinc-100'
                    }`}
                  >
                    {g}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => {
                  setIsCustomGender(true);
                  if (GENDER_OPTIONS.includes(character.gender)) {
                    onChange({ gender: '' });
                  }
                }}
                className={`px-3 py-1.5 rounded-md text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                  isCustomGender
                    ? 'bg-zinc-950 text-white border-zinc-950 dark:bg-zinc-100 dark:text-zinc-950 dark:border-zinc-100'
                    : 'bg-white dark:bg-zinc-900/70 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600 hover:text-zinc-950 dark:hover:text-zinc-100'
                }`}
              >
                Other
              </button>
            </div>
            {isCustomGender && (
              <input
                type="text"
                value={character.gender}
                onChange={(e) => onChange({ gender: e.target.value })}
                placeholder="Specify custom gender..."
                autoFocus
                className={`${inputClass} mt-2.5 border-rose-500/60`}
              />
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-2">
              Pronouns *
            </label>
            <div className="flex flex-wrap gap-1.5">
              {PRONOUN_OPTIONS.map((p) => {
                const isSelected = !isCustomPronouns && character.pronouns === p;
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => {
                      setIsCustomPronouns(false);
                      onChange({ pronouns: p });
                    }}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                      isSelected
                        ? 'bg-zinc-950 text-white border-zinc-950 dark:bg-zinc-100 dark:text-zinc-950 dark:border-zinc-100'
                        : 'bg-white dark:bg-zinc-900/70 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600 hover:text-zinc-950 dark:hover:text-zinc-100'
                    }`}
                  >
                    {p}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => {
                  setIsCustomPronouns(true);
                  if (PRONOUN_OPTIONS.includes(character.pronouns)) {
                    onChange({ pronouns: '' });
                  }
                }}
                className={`px-3 py-1.5 rounded-md text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                  isCustomPronouns
                    ? 'bg-zinc-950 text-white border-zinc-950 dark:bg-zinc-100 dark:text-zinc-950 dark:border-zinc-100'
                    : 'bg-white dark:bg-zinc-900/70 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600 hover:text-zinc-950 dark:hover:text-zinc-100'
                }`}
              >
                Other
              </button>
            </div>
            {isCustomPronouns && (
              <input
                type="text"
                value={character.pronouns}
                onChange={(e) => onChange({ pronouns: e.target.value })}
                placeholder="Specify custom pronouns (e.g. xe/xem)..."
                autoFocus
                className={`${inputClass} mt-2.5 border-rose-500/60`}
              />
            )}
          </div>
        </div>

        {/* Tags */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Identity Descriptors &amp; Motifs (comma-separated)
            </label>
            <GenerateSuggestionButton
              fieldName="tags"
              fieldLabel="Character Tags"
              currentValue={character.tags.join(', ')}
              character={character}
              step={1}
              context="4 to 6 plainspoken, concrete 1–3 word behavioral or personality tags with obvious meaning (e.g. 'Boundary tester', 'Emotionally guarded', 'Slow to trust', 'Direct communicator'). Avoid dramatic, poetic, or buzzwordy phrases."
              onApply={(val) => {
                const items = val.split(',').map((t) => t.trim()).filter(Boolean);
                onChange({ tags: items });
              }}
            />
          </div>
          <input
            type="text"
            value={character.tags.join(', ')}
            onChange={(e) =>
              onChange({
                tags: e.target.value.split(',').map((t) => t.trim()).filter(Boolean),
              })
            }
            placeholder="Boundary tester, Emotionally guarded, Control-oriented, Slow to trust"
            className={inputClass}
          />
        </div>
      </section>

      {/* Section 2: Core Motivational Architecture + Co-Located Diagnostic Quiz */}
      <section className="pt-8 border-t border-zinc-200 dark:border-zinc-800/90 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-semibold text-zinc-950 dark:text-zinc-100">
              Core Motivational Architecture
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              Select the primary erotic engine directly, or calibrate it with the diagnostic quiz.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowDiagnostic(!showDiagnostic)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap self-start sm:self-auto ${
              showDiagnostic
                ? 'bg-zinc-950 text-white border-zinc-950 dark:bg-zinc-100 dark:text-zinc-950 dark:border-zinc-100'
                : 'bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>{showDiagnostic ? 'Hide Diagnostic Quiz' : 'Quick Diagnostic Quiz'}</span>
          </button>
        </div>

        {/* Co-located Diagnostic Panel */}
        {showDiagnostic && (
          <div className="p-5 rounded-xl bg-white dark:bg-zinc-900/70 border border-zinc-200 dark:border-zinc-800 space-y-5 animate-fadeIn">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <div className="flex justify-between text-xs mb-2">
                  <span className="font-medium text-zinc-700 dark:text-zinc-300">Primary Heat Source</span>
                  <span className="font-medium text-rose-600 dark:text-rose-400">
                    {q1 <= 4 ? 'Conflict & Shame' : q1 >= 7 ? 'Appetite & Curiosity' : 'Balanced'}
                  </span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={q1}
                  onChange={(e) => setQ1(Number(e.target.value))}
                  className="w-full"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-2">
                  <span className="font-medium text-zinc-700 dark:text-zinc-300">Mode Oscillation</span>
                  <span className="font-medium text-zinc-900 dark:text-zinc-100">
                    {q2 <= 4 ? 'Consistent' : 'Frequent Switch'}
                  </span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={q2}
                  onChange={(e) => setQ2(Number(e.target.value))}
                  className="w-full"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-2">
                  <span className="font-medium text-zinc-700 dark:text-zinc-300">Sexual Brakes (SIS)</span>
                  <span className="font-medium text-zinc-900 dark:text-zinc-100">
                    {q3 <= 4 ? 'High Inhibition' : 'Low Brakes'}
                  </span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={q3}
                  onChange={(e) => setQ3(Number(e.target.value))}
                  className="w-full"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-zinc-100 dark:border-zinc-800">
              <button
                type="button"
                onClick={() => setShowDiagnostic(false)}
                className="px-3 py-1.5 text-xs font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={applyDiagnosticResult}
                className="px-4 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                Apply Recommendation
              </button>
            </div>
          </div>
        )}

        {/* 3 Single-Elevation Architecture Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {ARCHITECTURE_CARDS.map((card) => {
            const isSelected = character.architectureType === card.id;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => onChange({ architectureType: card.id })}
                className={`p-5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? 'bg-white dark:bg-zinc-900 border-rose-600 dark:border-rose-500 ring-1 ring-rose-600/20 dark:ring-rose-500/30'
                    : 'bg-white dark:bg-zinc-900/50 border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <h3 className="font-display text-base font-semibold text-zinc-950 dark:text-zinc-50">
                      {card.title}
                    </h3>
                    {isSelected && <Check className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />}
                  </div>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                    {card.description}
                  </p>
                </div>
                <p className="mt-4 pt-3 border-t border-zinc-100 dark:border-zinc-800 text-[11px] font-medium text-zinc-600 dark:text-zinc-400">
                  {card.signature}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Section 3: Primary Archetype Grid */}
      <section className="pt-8 border-t border-zinc-200 dark:border-zinc-800/90 space-y-4">
        <div className="flex items-baseline justify-between">
          <h2 className="font-display text-base font-semibold text-zinc-950 dark:text-zinc-100">
            Primary Archetype
          </h2>
          <span className="text-xs text-zinc-500 dark:text-zinc-400 capitalize">
            {character.architectureType} repertoire · {currentArchetypes.length} options
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {currentArchetypes.map((arch) => {
            const isSelected = character.primaryArchetype === arch.id;
            return (
              <button
                key={arch.id}
                type="button"
                onClick={() => onChange({ primaryArchetype: arch.id })}
                className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-zinc-950 text-white border-zinc-950 dark:bg-zinc-100 dark:text-zinc-950 dark:border-zinc-100'
                    : 'bg-white dark:bg-zinc-900/50 border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold">{arch.name}</span>
                  {isSelected && <Check className="w-3.5 h-3.5 shrink-0 text-rose-400 dark:text-rose-600" />}
                </div>
                <p
                  className={`text-xs mt-1.5 leading-relaxed ${
                    isSelected
                      ? 'text-zinc-300 dark:text-zinc-700'
                      : 'text-zinc-500 dark:text-zinc-400'
                  }`}
                >
                  {arch.desc}
                </p>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
