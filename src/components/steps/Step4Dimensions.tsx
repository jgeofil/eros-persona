import React, { useState } from 'react';
import { CharacterProfile, SexualityDimensionsMap, DimensionItem } from '../../types';
import { Sparkles, Loader2 } from 'lucide-react';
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

  const dimensionsList: DimensionItem[] = Object.values(
    character.sexualityDimensions || {}
  ) as DimensionItem[];

  // Compute SVG 15-axis polar chart geometry
  const cx = 190;
  const cy = 190;
  const maxR = 132;
  const count = dimensionsList.length || 15;
  const polygonPoints = dimensionsList
    .map((dim, idx) => {
      const angle = (Math.PI * 2 * idx) / count - Math.PI / 2;
      const r = (Math.max(0, Math.min(10, dim.score)) / 10) * maxR;
      const x = cx + r * Math.cos(angle);
      const y = cy + r * Math.sin(angle);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <div className="space-y-10 animate-fadeIn">
      {/* Open Editorial Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-zinc-200 dark:border-zinc-800/90">
        <div>
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1.5">
            <span className="font-mono text-rose-600 dark:text-rose-400 mr-1.5 tabular-nums">04</span>
            Psychological Engine
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
            15-Dimension Sexuality Matrix
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1.5 max-w-2xl leading-relaxed">
            Calibrate fifteen bipolar axes from 0 to 10 across motivation, desire rhythm, control themes, shame signals, and boundary alignment.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
          <div className="inline-flex items-center p-1 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800">
            <button
              type="button"
              onClick={() => setActiveTab('editor')}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'editor'
                  ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-zinc-50 shadow-xs'
                  : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
            >
              Editor
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('radar')}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'radar'
                  ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-zinc-50 shadow-xs'
                  : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
            >
              Visual Profile
            </button>
          </div>

          <button
            type="button"
            onClick={generateWithAI}
            disabled={loadingAI}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-rose-500/60 text-zinc-800 dark:text-zinc-200 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
          >
            {loadingAI ? (
              <Loader2 className="w-3.5 h-3.5 text-rose-500 animate-spin" />
            ) : (
              <Sparkles className="w-3.5 h-3.5 text-rose-500" />
            )}
            <span>{loadingAI ? 'Generating...' : 'Auto-Fill Matrix'}</span>
          </button>
        </div>
      </div>

      {activeTab === 'editor' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-8">
          {dimensionsList.map((item: DimensionItem) => {
            const key = item.key as keyof SexualityDimensionsMap;
            const extremes = DIMENSION_EXTREMES[key] || {
              minLabel: item.minLabel || 'Low / Minimal',
              maxLabel: item.maxLabel || 'High / Dominant',
            };
            return (
              <div
                key={item.key}
                className="pb-7 border-b border-zinc-200/80 dark:border-zinc-800/80 space-y-3"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="font-display text-sm font-semibold text-zinc-950 dark:text-zinc-100">
                    {item.label}
                  </h2>
                  <span className="font-mono text-sm font-semibold text-rose-600 dark:text-rose-400 tabular-nums shrink-0">
                    {item.score}/10
                  </span>
                </div>

                {/* Unboxed Bipolar Pole Definitions + Sleek Slider */}
                <div className="space-y-2">
                  <div className="flex items-baseline justify-between gap-4 text-[11px] leading-snug">
                    <span className="text-zinc-500 dark:text-zinc-400">
                      <span className="font-mono font-semibold text-zinc-800 dark:text-zinc-200 mr-1">0</span>
                      {extremes.minLabel}
                    </span>
                    <span className="text-zinc-500 dark:text-zinc-400 text-right">
                      {extremes.maxLabel}
                      <span className="font-mono font-semibold text-rose-600 dark:text-rose-400 ml-1">10</span>
                    </span>
                  </div>

                  <input
                    type="range"
                    min="0"
                    max="10"
                    value={item.score}
                    onChange={(e) => updateDimension(key, 'score', Number(e.target.value))}
                    className="w-full"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[11px] font-medium text-zinc-400 dark:text-zinc-500">
                      Behavioral Expression
                    </label>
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
                    placeholder="How this dimension expresses itself in behavior..."
                    className="w-full bg-white dark:bg-zinc-900/70 border border-zinc-200 dark:border-zinc-800 rounded-lg p-3 text-xs sm:text-[13px] text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-600 focus:outline-none focus:border-zinc-950 dark:focus:border-zinc-300 leading-relaxed transition-colors"
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {activeTab === 'radar' && (
        <div className="space-y-10">
          {/* Polar Radar Overview */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center p-6 rounded-xl bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800">
            <div className="lg:col-span-6 flex items-center justify-center">
              <svg
                viewBox="0 0 380 380"
                className="w-full max-w-[340px] h-auto text-zinc-300 dark:text-zinc-700"
                role="img"
                aria-label="15-Dimension Sexuality Polar Chart"
              >
                {[2, 4, 6, 8, 10].map((ring) => (
                  <circle
                    key={ring}
                    cx={cx}
                    cy={cy}
                    r={(ring / 10) * maxR}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={ring === 10 ? 1 : 0.75}
                    strokeDasharray={ring === 10 ? undefined : '2 3'}
                    opacity={ring === 10 ? 0.65 : 0.45}
                  />
                ))}

                {dimensionsList.map((dim, idx) => {
                  const angle = (Math.PI * 2 * idx) / count - Math.PI / 2;
                  const x2 = cx + maxR * Math.cos(angle);
                  const y2 = cy + maxR * Math.sin(angle);
                  const lx = cx + (maxR + 18) * Math.cos(angle);
                  const ly = cy + (maxR + 18) * Math.sin(angle);
                  return (
                    <g key={dim.key}>
                      <line
                        x1={cx}
                        y1={cy}
                        x2={x2}
                        y2={y2}
                        stroke="currentColor"
                        strokeWidth={0.75}
                        opacity={0.4}
                      />
                      <text
                        x={lx}
                        y={ly}
                        textAnchor="middle"
                        dominantBaseline="central"
                        className="fill-zinc-500 dark:fill-zinc-400 font-mono text-[10px] font-medium"
                      >
                        {String(idx + 1).padStart(2, '0')}
                      </text>
                    </g>
                  );
                })}

                <polygon
                  points={polygonPoints}
                  fill="rgba(225, 29, 72, 0.14)"
                  stroke="#e11d48"
                  strokeWidth="2"
                />

                {dimensionsList.map((dim, idx) => {
                  const angle = (Math.PI * 2 * idx) / count - Math.PI / 2;
                  const r = (Math.max(0, Math.min(10, dim.score)) / 10) * maxR;
                  const x = cx + r * Math.cos(angle);
                  const y = cy + r * Math.sin(angle);
                  return <circle key={dim.key} cx={x} cy={y} r={3} fill="#e11d48" />;
                })}
              </svg>
            </div>

            <div className="lg:col-span-6 space-y-3">
              <h2 className="font-display text-lg font-semibold text-zinc-950 dark:text-zinc-50">
                Polar Signature
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                Each spoke corresponds to its numbered axis below (01–15), mapping the character's balance between restraint and intensity at a glance.
              </p>
              <div className="grid grid-cols-2 gap-x-4 gap-y-2 pt-2 border-t border-zinc-100 dark:border-zinc-800">
                {dimensionsList
                  .slice()
                  .sort((a, b) => b.score - a.score)
                  .slice(0, 6)
                  .map((dim) => (
                    <div key={dim.key} className="flex items-baseline justify-between gap-2 text-xs">
                      <span className="text-zinc-600 dark:text-zinc-400 truncate">
                        {dim.label.replace(/^\d+\.\s*/, '')}
                      </span>
                      <span className="font-mono font-semibold text-rose-600 dark:text-rose-400 tabular-nums shrink-0">
                        {dim.score}
                      </span>
                    </div>
                  ))}
              </div>
            </div>
          </div>

          {/* Clean Horizontal Breakdown Table */}
          <div className="divide-y divide-zinc-200 dark:divide-zinc-800/90">
            {dimensionsList.map((item: DimensionItem) => {
              const key = item.key as keyof SexualityDimensionsMap;
              const extremes = DIMENSION_EXTREMES[key] || { minLabel: 'Low', maxLabel: 'High' };
              return (
                <div key={item.key} className="py-4 space-y-2">
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                      {item.label}
                    </span>
                    <span className="font-mono text-xs font-semibold text-rose-600 dark:text-rose-400 tabular-nums">
                      {item.score}/10
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-[11px] text-zinc-400 dark:text-zinc-500 w-40 truncate hidden sm:inline">
                      0 · {extremes.minLabel}
                    </span>
                    <div className="flex-1 h-1.5 bg-zinc-200 dark:bg-zinc-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-rose-600 dark:bg-rose-500 rounded-full transition-all duration-300"
                        style={{ width: `${(item.score / 10) * 100}%` }}
                      />
                    </div>
                    <span className="text-[11px] text-zinc-400 dark:text-zinc-500 w-40 truncate text-right hidden sm:inline">
                      {extremes.maxLabel} · 10
                    </span>
                  </div>
                  {item.description && (
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                      {item.description}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
