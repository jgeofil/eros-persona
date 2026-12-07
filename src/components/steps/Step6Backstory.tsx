import React, { useState, useMemo } from 'react';
import { CharacterProfile, BackstoryChapter } from '../../types';
import { Plus, Trash2, Wand2, Link2, Check, X, Loader2 } from 'lucide-react';
import { GenerateSuggestionButton } from '../common/GenerateSuggestionButton';

interface Step6Props {
  character: CharacterProfile;
  onChange: (updated: Partial<CharacterProfile> | ((prev: CharacterProfile) => Partial<CharacterProfile>)) => void;
}

export const Step6Backstory: React.FC<Step6Props> = ({ character, onChange }) => {
  const [title, setTitle] = useState('');
  const [period, setPeriod] = useState('');
  const [content, setContent] = useState('');
  const [impact, setImpact] = useState('');
  const [tagsStr, setTagsStr] = useState('');
  const [expandingIndex, setExpandingIndex] = useState<number | null>(null);
  const [selectedTagFilter, setSelectedTagFilter] = useState<string | null>(null);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);

  const tagStats = useMemo(() => {
    const counts = new Map<string, { label: string; count: number }>();
    for (const ch of character.backstoryChapters || []) {
      for (const rawTag of ch.tags || []) {
        const clean = rawTag.trim().replace(/^#+/, '');
        if (!clean) continue;
        const key = clean.toLowerCase();
        const existing = counts.get(key);
        if (existing) {
          existing.count += 1;
        } else {
          counts.set(key, { label: clean, count: 1 });
        }
      }
    }
    const profileTagsLower = new Set((character.tags || []).map((t) => t.toLowerCase().trim()));
    return Array.from(counts.values())
      .map((item) => ({
        ...item,
        inProfile: profileTagsLower.has(item.label.toLowerCase()),
      }))
      .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
  }, [character.backstoryChapters, character.tags]);

  const getTagCount = (tagLabel: string) => {
    const clean = tagLabel.trim().replace(/^#+/, '').toLowerCase();
    return tagStats.find((s) => s.label.toLowerCase() === clean)?.count || 1;
  };

  const isTagInProfile = (tagLabel: string) => {
    const clean = tagLabel.trim().replace(/^#+/, '').toLowerCase();
    return (character.tags || []).some((t) => t.toLowerCase().trim() === clean);
  };

  const toggleLinkTagToProfile = (tagLabel: string) => {
    const clean = tagLabel.trim().replace(/^#+/, '');
    if (!clean) return;
    onChange((prev) => {
      const exists = (prev.tags || []).some((t) => t.toLowerCase().trim() === clean.toLowerCase());
      const nextTags = exists
        ? prev.tags.filter((t) => t.toLowerCase().trim() !== clean.toLowerCase())
        : [...(prev.tags || []), clean];
      return { tags: nextTags };
    });
  };

  const syncAllMotifsToProfile = () => {
    onChange((prev) => {
      const existingLower = new Set((prev.tags || []).map((t) => t.toLowerCase().trim()));
      const additions: string[] = [];
      for (const stat of tagStats) {
        if (!existingLower.has(stat.label.toLowerCase())) {
          additions.push(stat.label);
          existingLower.add(stat.label.toLowerCase());
        }
      }
      if (additions.length === 0) return {};
      return { tags: [...(prev.tags || []), ...additions] };
    });
    setSyncMessage('Synced backstory motifs to Identity Tags and System Prompt.');
    setTimeout(() => setSyncMessage(null), 3500);
  };

  const addChapter = () => {
    if (!title.trim() || !content.trim()) return;
    const newChapter: BackstoryChapter = {
      id: `bs_${Date.now()}`,
      title: title.trim(),
      period: period.trim() || 'Key Memory',
      content: content.trim(),
      emotionalImpact: impact.trim() || 'Forms core psychological structure.',
      tags: tagsStr
        .split(',')
        .map((t) => t.trim().replace(/^#+/, ''))
        .filter(Boolean),
    };

    onChange((prev) => ({
      backstoryChapters: [...prev.backstoryChapters, newChapter],
    }));

    setTitle('');
    setPeriod('');
    setContent('');
    setImpact('');
    setTagsStr('');
  };

  const removeChapter = (id: string) => {
    onChange((prev) => ({
      backstoryChapters: prev.backstoryChapters.filter((ch) => ch.id !== id),
    }));
  };

  const expandWithAI = async (chapter: BackstoryChapter, index: number) => {
    setExpandingIndex(index);
    try {
      const res = await fetch('/api/gemini/assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          task: 'expand-backstory',
          character,
          prompt: `Expand the backstory memory chapter '${chapter.title}' (${chapter.period}): ${chapter.content}`,
        }),
      });
      const data = await res.json();
      if (data.result) {
        onChange((prev) => {
          const updatedChapters = [...prev.backstoryChapters];
          if (updatedChapters[index]) {
            updatedChapters[index] = {
              ...updatedChapters[index],
              content: data.result,
            };
          }
          return { backstoryChapters: updatedChapters };
        });
      }
    } catch (err) {
      console.error('Failed to expand backstory with AI:', err);
    } finally {
      setExpandingIndex(null);
    }
  };

  const filteredChapters = useMemo(() => {
    if (!selectedTagFilter) return character.backstoryChapters;
    const target = selectedTagFilter.toLowerCase();
    return character.backstoryChapters.filter((ch) =>
      (ch.tags || []).some((t) => t.trim().replace(/^#+/, '').toLowerCase() === target)
    );
  }, [character.backstoryChapters, selectedTagFilter]);

  const inputClass =
    'w-full bg-white dark:bg-zinc-900/70 border border-zinc-200 dark:border-zinc-800 rounded-lg px-3.5 py-2 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-600 focus:outline-none focus:border-zinc-950 dark:focus:border-zinc-300 transition-colors';

  return (
    <div className="space-y-10 animate-fadeIn">
      {/* Open Editorial Header */}
      <div className="pb-6 border-b border-zinc-200 dark:border-zinc-800/90">
        <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1.5">
          <span className="font-mono text-rose-600 dark:text-rose-400 mr-1.5 tabular-nums">06</span>
          World &amp; Prompt
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
          Backstory Memory Archive
        </h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1.5 max-w-2xl leading-relaxed">
          Log pivotal formative scenes, track recurring psychological motifs, and link them directly to the character's identity profile.
        </p>
      </div>

      {/* Add Chapter Composer */}
      <section className="p-6 rounded-xl bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 space-y-5">
        <h2 className="font-display text-sm font-semibold text-zinc-950 dark:text-zinc-100">
          Log New Memory Chapter
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
          <div className="sm:col-span-8">
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Chapter Title *
              </label>
              <GenerateSuggestionButton
                fieldName="backstoryTitle"
                fieldLabel="Chapter Title"
                currentValue={title}
                character={character}
                step={6}
                context="Formative erotic or psychological memory title"
                onApply={(val) => setTitle(val)}
              />
            </div>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. The Fall of the House of Vance, Midnight in Berlin"
              className={inputClass}
            />
          </div>

          <div className="sm:col-span-4">
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Time Period / Era
              </label>
              <GenerateSuggestionButton
                fieldName="backstoryPeriod"
                fieldLabel="Time Period / Era"
                currentValue={period}
                character={character}
                step={6}
                context="Memory Era or Age"
                onApply={(val) => setPeriod(val)}
              />
            </div>
            <input
              type="text"
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              placeholder="e.g. Age 17, 3 Years Ago"
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Memory Narrative *
            </label>
            <GenerateSuggestionButton
              fieldName="backstoryContent"
              fieldLabel="Memory Narrative"
              currentValue={content}
              character={character}
              step={6}
              context={`Chapter: ${title || 'Formative Memory'}, Period: ${period || 'Past'}`}
              onApply={(val) => setContent(val)}
            />
          </div>
          <textarea
            rows={4}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write the formative turning point and what happened..."
            className={`${inputClass} leading-relaxed`}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Psychological &amp; Erotic Impact
              </label>
              <GenerateSuggestionButton
                fieldName="backstoryImpact"
                fieldLabel="Psychological & Erotic Impact"
                currentValue={impact}
                character={character}
                step={6}
                context={`Narrative: ${content ? content.slice(0, 100) : 'Pivotal scene'}`}
                onApply={(val) => setImpact(val)}
              />
            </div>
            <input
              type="text"
              value={impact}
              onChange={(e) => setImpact(e.target.value)}
              placeholder="How this event shaped their defenses or desires..."
              className={inputClass}
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Motif Tags (comma-separated)
              </label>
              <GenerateSuggestionButton
                fieldName="backstoryTags"
                fieldLabel="Backstory Tags"
                currentValue={tagsStr}
                character={character}
                step={6}
                context="Memory thematic tags"
                onApply={(val) => setTagsStr(val)}
              />
            </div>
            <input
              type="text"
              value={tagsStr}
              onChange={(e) => setTagsStr(e.target.value)}
              placeholder="Origin, Trust, Control, Kink"
              className={inputClass}
            />
          </div>
        </div>

        <div className="flex justify-end pt-1">
          <button
            type="button"
            onClick={addChapter}
            disabled={!title.trim() || !content.trim()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-zinc-950 hover:bg-rose-600 dark:bg-zinc-100 dark:hover:bg-rose-500 disabled:opacity-40 text-white dark:text-zinc-950 dark:hover:text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Save Chapter</span>
          </button>
        </div>
      </section>

      {/* Interactive Psychological Motif Index */}
      {tagStats.length > 0 && (
        <section className="pt-2 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-base font-semibold text-zinc-950 dark:text-zinc-100">
                Motif Index · {tagStats.length} unique
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                Click a motif to filter chapters, or link motifs directly into Step 1 Identity Tags and Step 9 System Prompt.
              </p>
            </div>

            <div className="flex items-center gap-2 self-start sm:self-auto">
              {selectedTagFilter && (
                <button
                  type="button"
                  onClick={() => setSelectedTagFilter(null)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Clear Filter</span>
                </button>
              )}
              <button
                type="button"
                onClick={syncAllMotifsToProfile}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-rose-500/60 text-xs font-medium text-zinc-800 dark:text-zinc-200 cursor-pointer transition-colors whitespace-nowrap"
              >
                <Link2 className="w-3.5 h-3.5 text-rose-500" />
                <span>Sync All to Profile</span>
              </button>
            </div>
          </div>

          {syncMessage && (
            <div className="px-4 py-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-emerald-800 dark:text-emerald-300 text-xs font-medium">
              {syncMessage}
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            {tagStats.map((stat) => {
              const isSelected = selectedTagFilter?.toLowerCase() === stat.label.toLowerCase();
              return (
                <div
                  key={stat.label}
                  className={`inline-flex items-center rounded-lg border text-xs overflow-hidden transition-colors ${
                    isSelected
                      ? 'border-zinc-950 bg-zinc-950 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
                      : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 text-zinc-700 dark:text-zinc-300'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedTagFilter(isSelected ? null : stat.label)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 cursor-pointer hover:opacity-80"
                  >
                    <span className="font-medium">{stat.label}</span>
                    <span className="font-mono text-[11px] opacity-65 tabular-nums">
                      ×{stat.count}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleLinkTagToProfile(stat.label)}
                    title={stat.inProfile ? 'Linked to Profile Tags (click to unlink)' : 'Link to Step 1 Profile Tags'}
                    className={`px-2 py-1.5 border-l text-[11px] font-medium cursor-pointer transition-colors inline-flex items-center gap-1 ${
                      isSelected
                        ? 'border-white/20 dark:border-zinc-900/20'
                        : stat.inProfile
                        ? 'border-zinc-200 dark:border-zinc-800 text-emerald-700 dark:text-emerald-400 bg-emerald-50/70 dark:bg-emerald-950/30'
                        : 'border-zinc-200 dark:border-zinc-800 text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
                    }`}
                  >
                    {stat.inProfile ? <Check className="w-3 h-3" /> : <Link2 className="w-3 h-3" />}
                    <span>{stat.inProfile ? 'Linked' : 'Link'}</span>
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Chapters Manuscript List */}
      <section className="pt-8 border-t border-zinc-200 dark:border-zinc-800/90 space-y-2">
        <div className="flex items-baseline justify-between pb-2">
          <h2 className="font-display text-base font-semibold text-zinc-950 dark:text-zinc-100">
            Stored Chapters ({filteredChapters.length}
            {selectedTagFilter ? ` · filtered by ${selectedTagFilter}` : ''})
          </h2>
        </div>

        {filteredChapters.length === 0 ? (
          <p className="py-8 text-sm text-zinc-400 dark:text-zinc-500">
            No backstory chapters recorded yet. Add a formative memory above to anchor the character's psychology.
          </p>
        ) : (
          <div className="divide-y divide-zinc-200 dark:divide-zinc-800/90">
            {filteredChapters.map((ch) => {
              const realIndex = character.backstoryChapters.findIndex((c) => c.id === ch.id);
              return (
                <article key={ch.id} className="py-6 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex flex-wrap items-baseline gap-2.5">
                      <span className="font-mono text-xs font-medium text-rose-600 dark:text-rose-400">
                        {ch.period}
                      </span>
                      <span className="text-zinc-300 dark:text-zinc-700" aria-hidden="true">·</span>
                      <h3 className="font-display text-base font-semibold text-zinc-950 dark:text-zinc-50">
                        {ch.title}
                      </h3>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => expandWithAI(ch, realIndex)}
                        disabled={expandingIndex === realIndex}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-zinc-200 dark:border-zinc-800 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:border-rose-500/60 hover:text-rose-600 dark:hover:text-rose-400 transition-colors cursor-pointer disabled:opacity-50"
                      >
                        {expandingIndex === realIndex ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-rose-500" />
                        ) : (
                          <Wand2 className="w-3.5 h-3.5 text-rose-500" />
                        )}
                        <span>{expandingIndex === realIndex ? 'Expanding...' : 'Expand'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => removeChapter(ch.id)}
                        className="p-1.5 rounded-md text-zinc-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                        aria-label="Delete chapter"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed whitespace-pre-wrap max-w-3xl">
                    {ch.content}
                  </p>

                  <div className="pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                    <span>
                      <strong className="font-medium text-zinc-800 dark:text-zinc-200">Impact:</strong>{' '}
                      {ch.emotionalImpact}
                    </span>

                    {ch.tags && ch.tags.length > 0 && (
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {ch.tags.map((t, i) => {
                          const cleanTag = t.trim().replace(/^#+/, '');
                          const count = getTagCount(cleanTag);
                          const linked = isTagInProfile(cleanTag);
                          const isActiveFilter = selectedTagFilter?.toLowerCase() === cleanTag.toLowerCase();
                          return (
                            <React.Fragment key={i}>
                              {i > 0 && <span className="text-zinc-300 dark:text-zinc-700" aria-hidden="true">·</span>}
                              <button
                                type="button"
                                onClick={() => setSelectedTagFilter(isActiveFilter ? null : cleanTag)}
                                className={`inline-flex items-center gap-1 cursor-pointer transition-colors ${
                                  isActiveFilter
                                    ? 'text-rose-600 dark:text-rose-400 font-semibold'
                                    : linked
                                    ? 'text-emerald-700 dark:text-emerald-400 hover:underline'
                                    : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-100'
                                }`}
                              >
                                <span>{cleanTag}</span>
                                {count > 1 && (
                                  <span className="font-mono text-[11px] tabular-nums opacity-70">
                                    ×{count}
                                  </span>
                                )}
                              </button>
                            </React.Fragment>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
