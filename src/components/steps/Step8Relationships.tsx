import React, { useState } from 'react';
import { CharacterProfile, RelationshipNode } from '../../types';
import { Plus, Trash2, Sparkles, Loader2 } from 'lucide-react';
import { GenerateSuggestionButton } from '../common/GenerateSuggestionButton';
import { filterCharacterForStep } from '../../utils/aiContextFilter';

interface Step8Props {
  character: CharacterProfile;
  onChange: (updated: Partial<CharacterProfile> | ((prev: CharacterProfile) => Partial<CharacterProfile>)) => void;
}

export const Step8Relationships: React.FC<Step8Props> = ({ character, onChange }) => {
  const [targetName, setTargetName] = useState('');
  const [targetRole, setTargetRole] = useState('');
  const [dynamics, setDynamics] = useState('');
  const [tensionLevel, setTensionLevel] = useState<number>(8);
  const [intimacyPull, setIntimacyPull] = useState<number>(7);
  const [powerBalance, setPowerBalance] = useState('');
  const [roleplayNotes, setRoleplayNotes] = useState('');
  const [loadingAI, setLoadingAI] = useState(false);
  const [aiMessage, setAiMessage] = useState<string | null>(null);

  const handleAISuggestRelationship = async () => {
    setLoadingAI(true);
    setAiMessage(null);
    try {
      const res = await fetch('/api/gemini/assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          task: 'autofill-step-8',
          character: filterCharacterForStep(character, 8),
        }),
      });
      const data = await res.json();
      if (data.result) {
        const jsonText = data.result.replace(/```json/g, '').replace(/```/g, '').trim();
        const parsed = JSON.parse(jsonText);
        const newRel: RelationshipNode = {
          id: `rel_${Date.now()}`,
          targetName: parsed.targetName || '{{user}}',
          targetRole: parsed.targetRole || 'Primary Partner',
          dynamics: parsed.dynamics || 'High-tension approach-avoidance.',
          tensionLevel: parsed.tensionLevel || 8,
          intimacyPull: parsed.intimacyPull || 7,
          powerBalance: parsed.powerBalance || 'Dynamic Equilibrium',
          triggerPoints: parsed.triggerPoints || [],
          roleplayNotes: parsed.roleplayNotes || 'Maintain heavy subtext.',
        };

        onChange((prev) => ({
          relationships: [...prev.relationships, newRel],
        }));
        setAiMessage(`Added relationship profile for ${newRel.targetName}.`);
        setTimeout(() => setAiMessage(null), 3500);
      }
    } catch (err) {
      console.error('Failed to generate relationship:', err);
      setAiMessage('Could not generate relationship suggestions.');
      setTimeout(() => setAiMessage(null), 3500);
    } finally {
      setLoadingAI(false);
    }
  };

  const addRelationship = () => {
    if (!targetName.trim()) return;
    const newRel: RelationshipNode = {
      id: `rel_${Date.now()}`,
      targetName: targetName.trim(),
      targetRole: targetRole.trim() || 'Partner',
      dynamics: dynamics.trim() || 'Complex relational pull',
      tensionLevel,
      intimacyPull,
      powerBalance: powerBalance.trim() || 'Dynamic Equilibrium',
      triggerPoints: [],
      roleplayNotes: roleplayNotes.trim() || 'Maintain high psychological subtext during scenes.',
    };

    onChange((prev) => ({
      relationships: [...prev.relationships, newRel],
    }));

    setTargetName('');
    setTargetRole('');
    setDynamics('');
    setPowerBalance('');
    setRoleplayNotes('');
  };

  const removeRelationship = (id: string) => {
    onChange((prev) => ({
      relationships: prev.relationships.filter((r) => r.id !== id),
    }));
  };

  const inputClass =
    'w-full bg-white dark:bg-zinc-900/70 border border-zinc-200 dark:border-zinc-800 rounded-lg px-3.5 py-2 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-600 focus:outline-none focus:border-zinc-950 dark:focus:border-zinc-300 transition-colors';

  return (
    <div className="space-y-10 animate-fadeIn">
      {/* Open Editorial Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-zinc-200 dark:border-zinc-800/90">
        <div>
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1.5">
            <span className="font-mono text-rose-600 dark:text-rose-400 mr-1.5 tabular-nums">08</span>
            World &amp; Prompt
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
            Relationship Map
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1.5 max-w-2xl leading-relaxed">
            Map erotic tension, intimacy pull, power equilibrium, and scene directives for key counterparts including {'{{user}}'}.
          </p>
        </div>

        <button
          type="button"
          onClick={handleAISuggestRelationship}
          disabled={loadingAI}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-rose-500/60 text-zinc-800 dark:text-zinc-200 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap self-start sm:self-auto"
        >
          {loadingAI ? (
            <Loader2 className="w-3.5 h-3.5 text-rose-500 animate-spin" />
          ) : (
            <Sparkles className="w-3.5 h-3.5 text-rose-500" />
          )}
          <span>{loadingAI ? 'Generating...' : 'Suggest {{user}} Dynamics'}</span>
        </button>
      </div>

      {aiMessage && (
        <div className="px-4 py-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-emerald-800 dark:text-emerald-300 text-xs font-medium">
          {aiMessage}
        </div>
      )}

      {/* Composer */}
      <section className="p-6 rounded-xl bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 space-y-5">
        <h2 className="font-display text-sm font-semibold text-zinc-950 dark:text-zinc-100">
          Add Relational Link
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Partner Name / Identifier *
              </label>
              <GenerateSuggestionButton
                fieldName="relationshipTargetName"
                fieldLabel="Partner Name / Identifier"
                currentValue={targetName}
                character={character}
                step={8}
                context="Partner or counterpart name"
                prompt="Suggest a partner name (e.g. '{{user}}' or a provocative NPC name)"
                onApply={(val) => setTargetName(val)}
              />
            </div>
            <input
              type="text"
              value={targetName}
              onChange={(e) => setTargetName(e.target.value)}
              placeholder="e.g. {{user}} or Soren Brandt"
              className={inputClass}
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Relational Role
              </label>
              <GenerateSuggestionButton
                fieldName="relationshipTargetRole"
                fieldLabel="Relational Role"
                currentValue={targetRole}
                character={character}
                step={8}
                context={`Partner: ${targetName || 'counterpart'}`}
                onApply={(val) => setTargetRole(val)}
              />
            </div>
            <input
              type="text"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              placeholder="e.g. Intriguing New Partner, Rival, Muse"
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-2">
          <div className="space-y-2">
            <div className="flex justify-between items-baseline">
              <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                Erotic Tension
              </label>
              <span className="font-mono text-xs font-semibold text-rose-600 dark:text-rose-400 tabular-nums">
                {tensionLevel}/10
              </span>
            </div>
            <input
              type="range"
              min="1"
              max="10"
              value={tensionLevel}
              onChange={(e) => setTensionLevel(Number(e.target.value))}
              className="w-full"
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-baseline">
              <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                Intimacy Pull
              </label>
              <span className="font-mono text-xs font-semibold text-zinc-900 dark:text-zinc-100 tabular-nums">
                {intimacyPull}/10
              </span>
            </div>
            <input
              type="range"
              min="1"
              max="10"
              value={intimacyPull}
              onChange={(e) => setIntimacyPull(Number(e.target.value))}
              className="w-full"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Dynamics Summary
              </label>
              <GenerateSuggestionButton
                fieldName="relationshipDynamics"
                fieldLabel="Dynamics Summary"
                currentValue={dynamics}
                character={character}
                step={8}
                context={`Partner: ${targetName || 'counterpart'} (${targetRole || 'Role'}), Tension: ${tensionLevel}/10, Intimacy: ${intimacyPull}/10`}
                onApply={(val) => setDynamics(val)}
              />
            </div>
            <input
              type="text"
              value={dynamics}
              onChange={(e) => setDynamics(e.target.value)}
              placeholder="High-tension approach-avoidance masked by dry wit..."
              className={inputClass}
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Power Balance
              </label>
              <GenerateSuggestionButton
                fieldName="relationshipPowerBalance"
                fieldLabel="Power Balance Description"
                currentValue={powerBalance}
                character={character}
                step={8}
                context={`Partner: ${targetName || 'counterpart'}, Dynamics: ${dynamics || 'Tension'}`}
                onApply={(val) => setPowerBalance(val)}
              />
            </div>
            <input
              type="text"
              value={powerBalance}
              onChange={(e) => setPowerBalance(e.target.value)}
              placeholder="Dynamic equilibrium — formal control vs emotional leverage"
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Roleplay Directives &amp; Subtext Notes
            </label>
            <GenerateSuggestionButton
              fieldName="relationshipRoleplayNotes"
              fieldLabel="Roleplay Directives"
              currentValue={roleplayNotes}
              character={character}
              step={8}
              context={`Directives for scenes with ${targetName || 'counterpart'}`}
              onApply={(val) => setRoleplayNotes(val)}
            />
          </div>
          <textarea
            rows={3}
            value={roleplayNotes}
            onChange={(e) => setRoleplayNotes(e.target.value)}
            placeholder="Specific directives for tone, pacing, and subtext with this counterpart..."
            className={`${inputClass} leading-relaxed`}
          />
        </div>

        <div className="flex justify-end pt-1">
          <button
            type="button"
            onClick={addRelationship}
            disabled={!targetName.trim()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-zinc-950 hover:bg-rose-600 dark:bg-zinc-100 dark:hover:bg-rose-500 disabled:opacity-40 text-white dark:text-zinc-950 dark:hover:text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Save Relationship</span>
          </button>
        </div>
      </section>

      {/* Tracked Relationships Grid */}
      {character.relationships.length === 0 ? (
        <p className="py-8 text-sm text-zinc-400 dark:text-zinc-500 text-center">
          No relationships tracked yet. Add a link for {'{{user}}'} or a recurring counterpart above.
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {character.relationships.map((rel) => (
            <article
              key={rel.id}
              className="p-5 rounded-xl bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 space-y-4"
            >
              <div className="flex items-start justify-between gap-3 pb-3 border-b border-zinc-100 dark:border-zinc-800">
                <div>
                  <h3 className="font-display text-base font-semibold text-zinc-950 dark:text-zinc-50">
                    {rel.targetName}
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">{rel.targetRole}</p>
                </div>
                <button
                  type="button"
                  onClick={() => removeRelationship(rel.id)}
                  className="p-1.5 rounded-md text-zinc-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                  aria-label="Remove relationship"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                {rel.dynamics}
              </p>

              <div className="grid grid-cols-2 gap-4 py-2 border-y border-zinc-100 dark:border-zinc-800/80">
                <div>
                  <div className="flex justify-between text-[11px] mb-1">
                    <span className="text-zinc-500 dark:text-zinc-400">Tension</span>
                    <span className="font-mono font-semibold text-rose-600 dark:text-rose-400 tabular-nums">
                      {rel.tensionLevel}/10
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
                    <div
                      className="h-full bg-rose-600 dark:bg-rose-500 rounded-full"
                      style={{ width: `${(rel.tensionLevel / 10) * 100}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-[11px] mb-1">
                    <span className="text-zinc-500 dark:text-zinc-400">Intimacy Pull</span>
                    <span className="font-mono font-semibold text-zinc-900 dark:text-zinc-100 tabular-nums">
                      {rel.intimacyPull}/10
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
                    <div
                      className="h-full bg-zinc-900 dark:bg-zinc-300 rounded-full"
                      style={{ width: `${(rel.intimacyPull / 10) * 100}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2 text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                <p>
                  <strong className="font-medium text-zinc-900 dark:text-zinc-200">Power Balance:</strong>{' '}
                  {rel.powerBalance}
                </p>
                <p>
                  <strong className="font-medium text-zinc-900 dark:text-zinc-200">Directive:</strong>{' '}
                  {rel.roleplayNotes}
                </p>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
