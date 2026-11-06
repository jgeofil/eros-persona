import React, { useState, useMemo } from 'react';
import { CharacterProfile, BackstoryChapter } from '../../types';
import { BookOpen, Plus, Trash2, Wand2, Tag, Link2, Check, Filter, X } from 'lucide-react';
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

  // Aggregate & count all tags across backstory chapters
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
    setSyncMessage('Synced backstory motifs to Step 1 Character Profile Tags & Step 9 System Prompt!');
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

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header */}
      <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800">
        <div className="flex items-center gap-2 text-rose-400 text-xs font-bold uppercase tracking-wider mb-1">
          <BookOpen className="w-4 h-4" /> Step 6 of 9
        </div>
        <h2 className="text-2xl font-black text-slate-100">Dynamic Backstory Chapter Database</h2>
        <p className="text-xs text-slate-400 mt-1 max-w-2xl">
          Store, tag, and organize complex character histories, pivotal formative memories, and erotic turning points that explain their present defenses.
        </p>
      </div>

      {/* Add New Chapter Card */}
      <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
        <h3 className="text-sm font-bold text-slate-200">Add Backstory Memory Chapter</h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <div className="flex items-center justify-between gap-1 mb-1">
              <label className="text-xs font-semibold text-slate-400">Chapter Title *</label>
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
              placeholder="e.g. The Turning Point, Midnight in Berlin, The Awakening"
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:ring-2 focus:ring-rose-500/50"
            />
          </div>

          <div>
            <div className="flex items-center justify-between gap-1 mb-1">
              <label className="text-xs font-semibold text-slate-400">Time Period / Era</label>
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
              placeholder="e.g. Age 17, College Era, 3 Years Ago"
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:ring-2 focus:ring-rose-500/50"
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between gap-1 mb-1">
            <label className="text-xs font-semibold text-slate-400">Memory Narrative & Event Details *</label>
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
            placeholder="Write the narrative details of this pivotal chapter..."
            className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs text-slate-100 focus:outline-none focus:ring-2 focus:ring-rose-500/50 leading-relaxed"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <div className="flex items-center justify-between gap-1 mb-1">
              <label className="text-xs font-semibold text-slate-400">Psychological & Erotic Impact</label>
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
              placeholder="e.g. Forged their impenetrable emotional shield and obsession with control."
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:ring-2 focus:ring-rose-500/50"
            />
          </div>

          <div>
            <div className="flex items-center justify-between gap-1 mb-1">
              <label className="text-xs font-semibold text-slate-400">Psychological Motif Tags (Comma-separated)</label>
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
              placeholder="Origin, Trust, Kink, Betrayal"
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:ring-2 focus:ring-rose-500/50"
            />
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            onClick={addChapter}
            className="flex items-center gap-1.5 px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-lg text-xs font-bold transition-all cursor-pointer shadow-md"
          >
            <Plus className="w-4 h-4" />
            <span>Save Chapter to Database</span>
          </button>
        </div>
      </div>

      {/* Psychological Motif & Tag Index */}
      {tagStats.length > 0 && (
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
            <div>
              <h3 className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-amber-400" />
                <span>Psychological Motif & Tag Index ({tagStats.length} unique motifs)</span>
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Tags count recurring psychological themes across chapters, filter memories below, link to Step 1 Identity Tags, and feed directly into the Step 9 System Prompt.
              </p>
            </div>

            <div className="flex items-center gap-2 self-start sm:self-auto">
              {selectedTagFilter && (
                <button
                  type="button"
                  onClick={() => setSelectedTagFilter(null)}
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5 text-rose-400" />
                  <span>Clear Filter</span>
                </button>
              )}
              <button
                type="button"
                onClick={syncAllMotifsToProfile}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-purple-950/60 hover:bg-purple-900/70 text-purple-200 text-xs font-semibold border border-purple-500/40 cursor-pointer transition-colors whitespace-nowrap"
                title="Promote all backstory motif tags into Step 1 Character Profile Tags"
              >
                <Link2 className="w-3.5 h-3.5 text-amber-300" />
                <span>Sync Motifs to Profile Tags</span>
              </button>
            </div>
          </div>

          {syncMessage && (
            <div className="p-2.5 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 text-xs font-semibold">
              ✓ {syncMessage}
            </div>
          )}

          <div className="flex flex-wrap gap-2 pt-1">
            {tagStats.map((stat) => {
              const isSelected = selectedTagFilter?.toLowerCase() === stat.label.toLowerCase();
              return (
                <div
                  key={stat.label}
                  className={`inline-flex items-center rounded-lg border text-xs transition-all overflow-hidden ${
                    isSelected
                      ? 'bg-rose-950/80 border-rose-500/60 text-rose-200'
                      : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedTagFilter(isSelected ? null : stat.label)
                    }
                    title={`Filter chapters by #${stat.label}`}
                    className="flex items-center gap-1.5 px-2.5 py-1 cursor-pointer hover:text-white"
                  >
                    <Filter className="w-3 h-3 text-slate-500" />
                    <span>#{stat.label}</span>
                    <span className="px-1.5 py-0.2 rounded bg-slate-800 text-amber-300 font-mono text-[10px] font-bold">
                      ×{stat.count}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleLinkTagToProfile(stat.label)}
                    title={
                      stat.inProfile
                        ? 'Linked to Step 1 Character Profile Tags (click to unlink)'
                        : 'Click to link this motif to Step 1 Character Profile Tags'
                    }
                    className={`px-2 py-1 border-l text-[10px] font-bold cursor-pointer transition-colors flex items-center gap-0.5 ${
                      stat.inProfile
                        ? 'border-emerald-500/30 bg-emerald-950/50 text-emerald-300 hover:bg-emerald-900/50'
                        : 'border-slate-800 bg-slate-900/60 text-slate-500 hover:text-purple-300'
                    }`}
                  >
                    {stat.inProfile ? (
                      <>
                        <Check className="w-3 h-3" /> Profile
                      </>
                    ) : (
                      <>
                        <Link2 className="w-3 h-3" /> Link
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Chapters Database View */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-200">
            Stored Backstory Chapters ({filteredChapters.length}
            {selectedTagFilter ? ` matching #${selectedTagFilter}` : ''})
          </h3>
        </div>

        {filteredChapters.map((ch) => {
          const realIndex = character.backstoryChapters.findIndex((c) => c.id === ch.id);
          return (
            <div key={ch.id} className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono text-rose-400 font-bold bg-rose-500/10 border border-rose-500/30 px-2 py-0.5 rounded">
                    {ch.period}
                  </span>
                  <h4 className="text-sm font-bold text-slate-100">{ch.title}</h4>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => expandWithAI(ch, realIndex)}
                    disabled={expandingIndex === realIndex}
                    className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 text-xs font-medium border border-purple-500/40 cursor-pointer disabled:opacity-50"
                  >
                    <Wand2 className="w-3.5 h-3.5 text-amber-300" />
                    <span>{expandingIndex === realIndex ? 'Expanding...' : 'AI Expand'}</span>
                  </button>

                  <button
                    onClick={() => removeChapter(ch.id)}
                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-950 text-slate-400 hover:text-rose-400 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-wrap">{ch.content}</p>

              <div className="pt-2 flex flex-col sm:flex-row sm:items-start justify-between gap-3 text-[11px] text-slate-400">
                <span className="flex-1">
                  <strong className="text-amber-400">Emotional Impact:</strong> {ch.emotionalImpact}
                </span>

                <div className="flex flex-wrap gap-1.5 shrink-0 max-w-md justify-end">
                  {ch.tags.map((t, i) => {
                    const cleanTag = t.trim().replace(/^#+/, '');
                    const count = getTagCount(cleanTag);
                    const linked = isTagInProfile(cleanTag);
                    const isActiveFilter = selectedTagFilter?.toLowerCase() === cleanTag.toLowerCase();
                    return (
                      <button
                        key={i}
                        type="button"
                        onClick={() =>
                          setSelectedTagFilter(isActiveFilter ? null : cleanTag)
                        }
                        title={`Click to filter chapters by #${cleanTag} (appears in ${count} chapter${count > 1 ? 's' : ''}${linked ? ', linked to Step 1 Profile' : ''})`}
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border cursor-pointer transition-colors ${
                          isActiveFilter
                            ? 'bg-rose-950/80 text-rose-200 border-rose-500/50'
                            : linked
                            ? 'bg-emerald-950/30 text-emerald-300 border-emerald-500/30 hover:bg-emerald-950/50'
                            : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        <span>#{cleanTag}</span>
                        {count > 1 && (
                          <span className="text-[10px] font-mono text-amber-400 font-bold">
                            ×{count}
                          </span>
                        )}
                        {linked && <Link2 className="w-2.5 h-2.5 text-emerald-400" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

