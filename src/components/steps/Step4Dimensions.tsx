import React, { useState } from 'react';
import { CharacterProfile, SexualityDimensionsMap, DimensionItem } from '../../types';
import { BarChart2, Wand2 } from 'lucide-react';
import { GenerateSuggestionButton } from '../common/GenerateSuggestionButton';
import { filterCharacterForStep } from '../../utils/aiContextFilter';

interface Step4Props {
  character: CharacterProfile;
  onChange: (updated: Partial<CharacterProfile> | ((prev: CharacterProfile) => Partial<CharacterProfile>)) => void;
}

export const DIMENSION_EXTREMES: Record<
  keyof SexualityDimensionsMap,
  { minLabel: string; maxLabel: string }
> = {
  coreMotivationalSignature: {
    minLabel: 'Pure Relational Comfort',
    maxLabel: 'Sovereignty & Tension Regulation',
  },
  affectiveDesirePatterns: {
    minLabel: 'Spontaneous & Lighthearted',
    maxLabel: 'Urgent, Charged & Pressure-Driven',
  },
  eroticIncentiveLandscape: {
    minLabel: 'Simple Physical Release',
    maxLabel: 'Complex Psychological & Power Stakes',
  },
  approachAvoidanceBalance: {
    minLabel: 'Guarded Retreat / Avoidance',
    maxLabel: 'Relentless Pursuit / Immersion',
  },
  pleasureSeekingTendencies: {
    minLabel: 'Restrained & Utilitarian',
    maxLabel: 'Hedonic & Sensory Maximalist',
  },
  intimacyAttachmentPull: {
    minLabel: 'Strictly Detached / Self-Contained',
    maxLabel: 'Deeply Fused / Possessive Craving',
  },
  noveltyVarietyDrive: {
    minLabel: 'Predictable Ritual & Familiarity',
    maxLabel: 'High Novelty, Edge & Transgression',
  },
  controlSurrenderThemes: {
    minLabel: 'Complete Yielding / Surrender',
    maxLabel: 'Absolute Command / Dominance',
  },
  sensitivityToRejection: {
    minLabel: 'Impervious / Unbothered',
    maxLabel: 'Hyper-Vigilant / Defensive Shutdown',
  },
  shameInhibitionSignals: {
    minLabel: 'Uninhibited / Zero Shame',
    maxLabel: 'Heavily Conflicted / Taboo-Charged',
  },
  stressRegulationLinks: {
    minLabel: 'Stress Suppresses Desire',
    maxLabel: 'Stress Ignites Compensatory Hunger',
  },
  fantasyImageryRole: {
    minLabel: 'Present-Moment / Literal',
    maxLabel: 'Elaborate Internal Fantasy & Scenarios',
  },
  contextualTriggersBarriers: {
    minLabel: 'Context-Independent Arousal',
    maxLabel: 'Requires Specific Atmosphere & Privacy',
  },
  relationalNeedsBoundaries: {
    minLabel: 'Fluid / Permeable Boundaries',
    maxLabel: 'Ironclad Rules & Compartmentalization',
  },
  valuesMeaningAlignment: {
    minLabel: 'Compartmentalized / Split from Values',
    maxLabel: 'Fully Integrated Core Identity',
  },
};

export const Step4Dimensions: React.FC<Step4Props> = ({ character, onChange }) => {
  const [activeTab, setActiveTab] = useState<'editor' | 'radar'>('editor');
  const [loadingAI, setLoadingAI] = useState(false);

  const updateDimension = (key: keyof SexualityDimensionsMap, field: 'score' | 'description', value: any) => {
    onChange((prev) => {
      const currentMap = { ...prev.sexualityDimensions };
      const currentItem = currentMap[key];
      if (!currentItem) return {};
      currentMap[key] = {
        ...currentItem,
        [field]: value,
      };
      return { sexualityDimensions: currentMap };
    });
  };

  const generateWithAI = async () => {
    setLoadingAI(true);
    try {
      const res = await fetch('/api/gemini/assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          task: 'generate-15-dimensions',
          character: filterCharacterForStep(character, 4),
        }),
      });
      const data = await res.json();
      if (data.result) {
        const jsonMatch = data.result.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]);
          if (parsed.dimensions) {
            onChange((prev) => {
              const updatedMap = { ...prev.sexualityDimensions };
              Object.keys(parsed.dimensions).forEach((k) => {
                const key = k as keyof SexualityDimensionsMap;
                if (updatedMap[key]) {
                  const item = parsed.dimensions[k];
                  updatedMap[key] = {
                    ...updatedMap[key],
                    score: typeof item.score === 'number' ? item.score : updatedMap[key].score,
                    description: item.description || updatedMap[key].description,
                  };
                }
              });
              return { sexualityDimensions: updatedMap };
            });
          }
        }
      }
    } catch (err) {
      console.error('Failed to generate 15 dimensions:', err);
    } finally {
      setLoadingAI(false);
    }
  };

  const dimensionsList = Object.values(character.sexualityDimensions || {});

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header */}
      <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-rose-400 text-xs font-bold uppercase tracking-wider mb-1">
            <BarChart2 className="w-4 h-4" /> Step 4 of 9
          </div>
          <h2 className="text-2xl font-black text-slate-100">15-Dimension Sexuality Profiling Matrix</h2>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            A tight, comprehensive profile spanning motivational signatures, desire patterns, approach/avoidance balance, control themes, and values alignment. Each dimension scales from 0 (Trait A) to 10 (Trait B).
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={generateWithAI}
            disabled={loadingAI}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-rose-600 hover:from-purple-500 hover:to-rose-500 text-white text-xs font-bold transition-all cursor-pointer shadow-md disabled:opacity-50"
          >
            <Wand2 className="w-4 h-4 text-amber-300" />
            <span>{loadingAI ? 'AI Generating...' : 'Auto-Fill with Gemini'}</span>
          </button>

          <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => setActiveTab('editor')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                activeTab === 'editor' ? 'bg-slate-800 text-slate-100' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Sliders & Editor
            </button>
            <button
              onClick={() => setActiveTab('radar')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                activeTab === 'radar' ? 'bg-slate-800 text-slate-100' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Visual Breakdown
            </button>
          </div>
        </div>
      </div>

      {activeTab === 'editor' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {dimensionsList.map((item: DimensionItem) => {
            const key = item.key as keyof SexualityDimensionsMap;
            const extremes = DIMENSION_EXTREMES[key] || {
              minLabel: item.minLabel || 'Low / Minimal',
              maxLabel: item.maxLabel || 'High / Dominant',
            };
            return (
              <div key={item.key} className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-slate-200">{item.label}</h3>
                  <span className="text-xs font-mono font-bold text-rose-400 bg-rose-500/10 border border-rose-500/30 px-2 py-0.5 rounded-md">
                    {item.score}/10
                  </span>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-[10px] font-medium">
                    <span className="text-sky-300/90 bg-sky-950/50 border border-sky-500/20 px-2 py-0.5 rounded">
                      0 = {extremes.minLabel}
                    </span>
                    <span className="text-rose-300/90 bg-rose-950/50 border border-rose-500/20 px-2 py-0.5 rounded text-right">
                      10 = {extremes.maxLabel}
                    </span>
                  </div>

                  <input
                    type="range"
                    min="0"
                    max="10"
                    value={item.score}
                    onChange={(e) => updateDimension(key, 'score', Number(e.target.value))}
                    className="w-full accent-rose-500 cursor-pointer"
                  />
                </div>

                <div className="flex items-center justify-between gap-1 pt-1">
                  <span className="text-[11px] font-medium text-slate-400">Behavioral Expression</span>
                  <GenerateSuggestionButton
                    fieldName={`dimension_${key}`}
                    fieldLabel={item.label}
                    currentValue={item.description}
                    character={character}
                    step={4}
                    context={`15-Dimension Sexuality Profile: ${item.label} (Score: ${item.score}/10 where 0 = "${extremes.minLabel}" and 10 = "${extremes.maxLabel}")`}
                    onApply={(val) => updateDimension(key, 'description', val)}
                  />
                </div>

                <textarea
                  rows={3}
                  value={item.description}
                  onChange={(e) => updateDimension(key, 'description', e.target.value)}
                  placeholder="Describe how this dimension manifests in the character's behavior..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none focus:ring-2 focus:ring-rose-500/50 leading-relaxed"
                />
              </div>
            );
          })}
        </div>
      )}

      {activeTab === 'radar' && (
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-6">
          <h3 className="text-sm font-bold text-slate-200 border-b border-slate-800 pb-3">
            15-Dimension Visual Intensity Bars
          </h3>
          <div className="space-y-4">
            {dimensionsList.map((item: DimensionItem) => {
              const key = item.key as keyof SexualityDimensionsMap;
              const extremes = DIMENSION_EXTREMES[key] || {
                minLabel: 'Low',
                maxLabel: 'High',
              };
              return (
                <div key={item.key} className="space-y-1.5">
                  <div className="flex justify-between text-xs font-medium text-slate-200">
                    <span>{item.label}</span>
                    <span className="font-mono text-rose-400 font-bold">{item.score}/10</span>
                  </div>
                  <div className="flex justify-between text-[10px] text-slate-500">
                    <span>0 = {extremes.minLabel}</span>
                    <span>10 = {extremes.maxLabel}</span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                    <div
                      className="h-full bg-gradient-to-r from-sky-500 via-purple-500 to-rose-500 rounded-full transition-all duration-500"
                      style={{ width: `${(item.score / 10) * 100}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-slate-400 line-clamp-2">{item.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

