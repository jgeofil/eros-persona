import React, { useState, useRef, useEffect } from 'react';
import { CharacterProfile, MoodboardItem } from '../../types';
import {
  Image as ImageIcon,
  Plus,
  Trash2,
  Wand2,
  Palette,
  Quote,
  Wind,
  Layers,
  Upload,
  Sparkles,
  Loader2,
} from 'lucide-react';
import { GenerateSuggestionButton } from '../common/GenerateSuggestionButton';

interface Step7Props {
  character: CharacterProfile;
  onChange: (updated: Partial<CharacterProfile> | ((prev: CharacterProfile) => Partial<CharacterProfile>)) => void;
}

export const Step7Moodboard: React.FC<Step7Props> = ({ character, onChange }) => {
  const [type, setType] = useState<MoodboardItem['type']>('image');
  const [value, setValue] = useState('');
  const [label, setLabel] = useState('');
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const hasCorruptedJsonQuote = character.moodboard.some(
      (item) =>
        item.type === 'quote' &&
        (item.value.trim().startsWith('[{') ||
          item.value.trim().startsWith('[ {') ||
          item.value.includes('"type": "image"') ||
          item.value.includes('images.unsplash.com'))
    );
    if (hasCorruptedJsonQuote) {
      onChange((prev) => ({
        moodboard: prev.moodboard.filter(
          (item) =>
            !(
              item.type === 'quote' &&
              (item.value.trim().startsWith('[{') ||
                item.value.trim().startsWith('[ {') ||
                item.value.includes('"type": "image"') ||
                item.value.includes('images.unsplash.com'))
            )
        ),
      }));
    }
  }, [character.id]);

  const addItem = () => {
    if (!value.trim() || !label.trim()) return;
    const newItem: MoodboardItem = {
      id: `mb_${Date.now()}`,
      type,
      value: value.trim(),
      label: label.trim(),
    };
    onChange((prev) => ({ moodboard: [...prev.moodboard, newItem] }));
    setValue('');
    setLabel('');
  };

  const removeItem = (id: string) => {
    onChange((prev) => ({
      moodboard: prev.moodboard.filter((item) => item.id !== id),
    }));
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setValue(reader.result);
        if (!label.trim()) {
          setLabel(file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' '));
        }
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleGenerateImageAsset = async () => {
    setIsGeneratingImage(true);
    try {
      const targetLabel = label.trim() || `${character.name || 'Character'} Sensory Study`;
      const res = await fetch('/api/gemini/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'moodboard',
          label: targetLabel,
          character,
          prompt: `Atmospheric, moody sensory still-life or visual detail representing "${targetLabel}" for ${character.name}. Style: ${character.styleAesthetic || 'cinematic editorial'}.`,
        }),
      });
      const data = await res.json();
      if (data.imageUrl) {
        setValue(data.imageUrl);
        if (!label.trim()) {
          setLabel(targetLabel);
        }
      }
    } catch (err) {
      console.error('Failed to generate moodboard image:', err);
    } finally {
      setIsGeneratingImage(false);
    }
  };

  const suggestWithAI = async () => {
    if (isSuggesting) return;
    setIsSuggesting(true);
    try {
      const [assistRes, imgRes] = await Promise.all([
        fetch('/api/gemini/assist', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            task: 'suggest-moodboard',
            character,
          }),
        }),
        fetch('/api/gemini/generate-image', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            mode: 'moodboard',
            label: `${character.name || 'Character'} Atmospheric Study`,
            character,
          }),
        }),
      ]);

      const data = await assistRes.json();
      const imgData = await imgRes.json().catch(() => ({}));
      const newItems: MoodboardItem[] = [];

      if (imgData?.imageUrl) {
        newItems.push({
          id: `mb_ai_img_${Date.now()}`,
          type: 'image',
          label: `${character.styleAesthetic ? character.styleAesthetic.split(',')[0].trim() : 'Atmospheric'} Visual Anchor`,
          value: imgData.imageUrl,
        });
      }

      if (data.result) {
        try {
          const cleanJson = String(data.result)
            .replace(/```json/gi, '')
            .replace(/```/g, '')
            .trim();
          const parsed = JSON.parse(cleanJson);
          if (Array.isArray(parsed)) {
            parsed.forEach((raw: any, idx: number) => {
              const itemType: MoodboardItem['type'] = ['color', 'texture', 'scent', 'quote', 'image'].includes(raw?.type)
                ? raw.type
                : 'quote';
              if (itemType === 'image' && String(raw?.value || '').includes('unsplash.com')) {
                return;
              }
              if (raw?.value && raw?.label) {
                newItems.push({
                  id: `mb_ai_${Date.now()}_${idx}`,
                  type: itemType,
                  value: String(raw.value).replace(/^["']+|["']+$/g, '').trim(),
                  label: String(raw.label).trim(),
                });
              }
            });
          }
        } catch {
          const cleanText = String(data.result).replace(/^["']+|["']+$/g, '').trim();
          if (cleanText && !cleanText.startsWith('[')) {
            newItems.push({
              id: `mb_ai_${Date.now()}`,
              type: 'quote',
              value: cleanText.slice(0, 220),
              label: 'Character Motto',
            });
          }
        }
      }

      if (newItems.length > 0) {
        onChange((prev) => ({
          moodboard: [...prev.moodboard, ...newItems],
        }));
      }
    } catch (err) {
      console.error('Failed to suggest moodboard items:', err);
    } finally {
      setIsSuggesting(false);
    }
  };

  const existingSummary = character.moodboard
    .map((m) => `[${m.type.toUpperCase()}] ${m.label}: ${m.type === 'image' ? '(visual)' : m.value}`)
    .join(' | ');

  const getTypeStyle = (itemType: MoodboardItem['type']) => {
    switch (itemType) {
      case 'quote':
        return {
          icon: <Quote className="w-3.5 h-3.5 text-violet-600 dark:text-violet-400" />,
          textClass: 'text-violet-700 dark:text-violet-400',
          surfaceClass: 'bg-violet-50/70 dark:bg-violet-950/25 border-violet-200/80 dark:border-violet-800/60',
          label: 'Quote',
        };
      case 'texture':
        return {
          icon: <Layers className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />,
          textClass: 'text-amber-700 dark:text-amber-400',
          surfaceClass: 'bg-amber-50/70 dark:bg-amber-950/25 border-amber-200/80 dark:border-amber-800/60',
          label: 'Texture',
        };
      case 'scent':
        return {
          icon: <Wind className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />,
          textClass: 'text-emerald-700 dark:text-emerald-400',
          surfaceClass: 'bg-emerald-50/70 dark:bg-emerald-950/25 border-emerald-200/80 dark:border-emerald-800/60',
          label: 'Scent',
        };
      case 'color':
        return {
          icon: <Palette className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />,
          textClass: 'text-rose-700 dark:text-rose-400',
          surfaceClass: '',
          label: 'Color',
        };
      case 'image':
      default:
        return {
          icon: <ImageIcon className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />,
          textClass: 'text-sky-700 dark:text-sky-400',
          surfaceClass: '',
          label: 'Visual',
        };
    }
  };

  const inputClass =
    'w-full bg-white dark:bg-zinc-900/70 border border-zinc-200 dark:border-zinc-800 rounded-lg px-3 py-2 text-xs sm:text-[13px] text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-600 focus:outline-none focus:border-zinc-950 dark:focus:border-zinc-300 transition-colors';

  return (
    <div className="space-y-10 animate-fadeIn">
      {/* Open Editorial Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-zinc-200 dark:border-zinc-800/90">
        <div>
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1.5">
            <span className="font-mono text-rose-600 dark:text-rose-400 mr-1.5 tabular-nums">07</span>
            World &amp; Prompt
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
            Visual &amp; Sensory Mood Board
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1.5 max-w-2xl leading-relaxed">
            Assemble generated visuals, color palettes, tactile textures, olfactory notes, and signature mottos into a cohesive sensory reference.
          </p>
        </div>

        <button
          type="button"
          onClick={suggestWithAI}
          disabled={isSuggesting}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-rose-500/60 text-zinc-800 dark:text-zinc-200 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap self-start sm:self-auto"
        >
          {isSuggesting ? (
            <Loader2 className="w-3.5 h-3.5 text-rose-500 animate-spin" />
          ) : (
            <Wand2 className="w-3.5 h-3.5 text-rose-500" />
          )}
          <span>{isSuggesting ? 'Curating Assets...' : 'Suggest Moodboard Set'}</span>
        </button>
      </div>

      {/* Add Asset Composer */}
      <section className="p-6 rounded-xl bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-sm font-semibold text-zinc-950 dark:text-zinc-100">
            Add Sensory Asset
          </h2>
          <div className="flex items-center gap-3 text-[11px] text-zinc-500 dark:text-zinc-400">
            <span className="inline-flex items-center gap-1 text-violet-600 dark:text-violet-400">
              <Quote className="w-3 h-3" /> Quote
            </span>
            <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400">
              <Layers className="w-3 h-3" /> Texture
            </span>
            <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
              <Wind className="w-3 h-3" /> Scent
            </span>
            <span className="inline-flex items-center gap-1 text-rose-600 dark:text-rose-400">
              <Palette className="w-3 h-3" /> Color
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1.5">
              Asset Type
            </label>
            <select
              value={type}
              onChange={(e) => {
                setType(e.target.value as MoodboardItem['type']);
                setValue('');
              }}
              className={inputClass}
            >
              <option value="image">Visual Artwork (Upload / AI)</option>
              <option value="color">Color Swatch (Hex)</option>
              <option value="texture">Tactile Texture</option>
              <option value="scent">Olfactory Scent Note</option>
              <option value="quote">Quote / Motto</option>
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Title *
              </label>
              <GenerateSuggestionButton
                fieldName="moodboardLabel"
                fieldLabel="Asset Label"
                currentValue={label}
                character={character}
                step={7}
                context={`Moodboard item of type '${type}'. Existing items (DO NOT REPEAT): ${existingSummary}`}
                prompt={`Invent a fresh, evocative 2-4 word title for a '${type}' moodboard card completely distinct from (${existingSummary || 'none'}).`}
                onApply={(val) => setLabel(val.replace(/^["']+|["']+$/g, ''))}
              />
            </div>
            <input
              type="text"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="e.g. Oxidized Copper & Velvet"
              className={inputClass}
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                {type === 'image' ? 'Image Source *' : type === 'color' ? 'Hex Swatch *' : 'Sensory Detail *'}
              </label>
              <GenerateSuggestionButton
                fieldName="moodboardValue"
                fieldLabel={`Value for ${type}`}
                currentValue={value}
                character={character}
                step={7}
                context={`Moodboard value for type: '${type}', label: '${label}'. Existing items (MUST BE DISTINCT): ${existingSummary}`}
                prompt={
                  type === 'image'
                    ? `Generate a bespoke visual artwork for "${label || character.name}".`
                    : type === 'color'
                    ? `Provide ONLY a 6-digit hex color code (e.g. #7f1d1d, #b45309, #064e3b, #4c1d95) matching "${label || 'this character'}". Do NOT use dark slate/grey or repeat existing colors (${existingSummary}).`
                    : type === 'quote'
                    ? `Provide a memorable 1-sentence quote or motto for "${label || character.name}" without wrapping quotes. Avoid repeating existing quotes.`
                    : type === 'scent'
                    ? `Provide a vivid 1-sentence scent blend for "${label || character.name}" distinct from (${existingSummary}).`
                    : `Provide a vivid 1-sentence tactile texture description for "${label || character.name}" distinct from (${existingSummary}).`
                }
                onApply={(val) => setValue(val.replace(/^["']+|["']+$/g, ''))}
              />
            </div>

            {type === 'color' ? (
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={/^#[0-9a-fA-F]{6}$/.test(value.trim()) ? value.trim() : '#9f1239'}
                  onChange={(e) => setValue(e.target.value)}
                  className="w-9 h-9 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 cursor-pointer p-0.5 shrink-0"
                  title="Choose hex color"
                />
                <input
                  type="text"
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  placeholder="#9f1239"
                  className={`${inputClass} font-mono`}
                />
              </div>
            ) : (
              <input
                type="text"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder={type === 'image' ? 'Upload or generate below, or paste image URL...' : 'Enter sensory description or quote...'}
                className={inputClass}
              />
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-zinc-100 dark:border-zinc-800">
          {type === 'image' ? (
            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 cursor-pointer transition-colors"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Upload File</span>
              </button>

              <button
                type="button"
                onClick={handleGenerateImageAsset}
                disabled={isGeneratingImage}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:border-rose-500/60 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer transition-colors disabled:opacity-50"
              >
                {isGeneratingImage ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-rose-500" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5 text-rose-500" />
                )}
                <span>{isGeneratingImage ? 'Generating...' : 'Generate Visual'}</span>
              </button>

              {value && value.startsWith('data:image') && (
                <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                  Visual ready
                </span>
              )}
            </div>
          ) : (
            <div />
          )}

          <button
            type="button"
            onClick={addItem}
            disabled={!value.trim() || !label.trim()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-zinc-950 hover:bg-rose-600 dark:bg-zinc-100 dark:hover:bg-rose-500 disabled:opacity-40 text-white dark:text-zinc-950 dark:hover:text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Asset</span>
          </button>
        </div>
      </section>

      {/* Gallery Grid */}
      {character.moodboard.length === 0 ? (
        <p className="py-10 text-sm text-zinc-400 dark:text-zinc-500 text-center">
          Your sensory mood board is empty. Add an asset above or curate a starter set with AI.
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {character.moodboard.map((item) => {
            const style = getTypeStyle(item.type);
            const cleanQuote = item.value.replace(/^["']+|["']+$/g, '');

            return (
              <div
                key={item.id}
                className="group relative rounded-xl bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 overflow-hidden flex flex-col justify-between"
              >
                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  className="absolute top-2.5 right-2.5 p-1.5 rounded-md bg-white/90 dark:bg-zinc-950/85 text-zinc-400 hover:text-rose-600 border border-zinc-200/80 dark:border-zinc-800 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity z-10 cursor-pointer"
                  aria-label="Remove asset"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>

                <div>
                  {item.type === 'image' && (
                    <div className="aspect-[4/3] bg-zinc-100 dark:bg-zinc-950 overflow-hidden">
                      <img
                        src={item.value}
                        alt={item.label}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                  )}

                  {item.type === 'color' && (
                    <div
                      className="h-36 flex items-end p-3.5"
                      style={{ backgroundColor: item.value }}
                    >
                      <span className="px-2 py-0.5 rounded bg-zinc-950/75 text-white font-mono text-xs font-medium">
                        {item.value}
                      </span>
                    </div>
                  )}

                  {item.type === 'quote' && (
                    <div className={`p-5 min-h-[144px] flex flex-col justify-between border-b ${style.surfaceClass}`}>
                      <Quote className="w-4 h-4 text-violet-500 dark:text-violet-400" />
                      <p className="mt-3 text-sm italic font-serif text-zinc-800 dark:text-zinc-200 leading-relaxed">
                        “{cleanQuote}”
                      </p>
                    </div>
                  )}

                  {item.type === 'texture' && (
                    <div className={`p-5 min-h-[144px] flex flex-col justify-between border-b ${style.surfaceClass}`}>
                      <Layers className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                      <p className="mt-3 text-sm text-zinc-800 dark:text-zinc-200 leading-relaxed">
                        {item.value}
                      </p>
                    </div>
                  )}

                  {item.type === 'scent' && (
                    <div className={`p-5 min-h-[144px] flex flex-col justify-between border-b ${style.surfaceClass}`}>
                      <Wind className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                      <p className="mt-3 text-sm text-zinc-800 dark:text-zinc-200 leading-relaxed">
                        {item.value}
                      </p>
                    </div>
                  )}
                </div>

                {/* Clean Unboxed Footer Metadata */}
                <div className="px-4 py-3 flex items-center justify-between gap-2">
                  <h3 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                    {item.label}
                  </h3>
                  <span className={`inline-flex items-center gap-1 text-[11px] font-medium shrink-0 ${style.textClass}`}>
                    {style.icon}
                    <span>{style.label}</span>
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
