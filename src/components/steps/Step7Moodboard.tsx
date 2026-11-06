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

  // Auto-clean any legacy corrupted raw-JSON quote cards from previous sessions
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
      const targetLabel = label.trim() || `${character.name || 'Character'} Sensory Visual`;
      const res = await fetch('/api/gemini/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'moodboard',
          label: targetLabel,
          character,
          prompt: `Atmospheric, moody sensory still-life or visual detail representing "${targetLabel}" for ${character.name}. Style: ${character.styleAesthetic || 'cinematic dark luxury'}.`,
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
              // Skip external unsplash URLs if any slipped through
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
          // Fallback if response wasn't a JSON array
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

  const getTypeBadgeMeta = (itemType: MoodboardItem['type']) => {
    switch (itemType) {
      case 'quote':
        return {
          icon: <Quote className="w-3.5 h-3.5 text-purple-400" />,
          badgeClass: 'text-purple-300 bg-purple-500/15 border-purple-500/30',
          label: 'QUOTE',
        };
      case 'texture':
        return {
          icon: <Layers className="w-3.5 h-3.5 text-amber-400" />,
          badgeClass: 'text-amber-300 bg-amber-500/15 border-amber-500/30',
          label: 'TEXTURE',
        };
      case 'scent':
        return {
          icon: <Wind className="w-3.5 h-3.5 text-emerald-400" />,
          badgeClass: 'text-emerald-300 bg-emerald-500/15 border-emerald-500/30',
          label: 'SCENT',
        };
      case 'color':
        return {
          icon: <Palette className="w-3.5 h-3.5 text-rose-400" />,
          badgeClass: 'text-rose-300 bg-rose-500/15 border-rose-500/30',
          label: 'COLOR',
        };
      case 'image':
      default:
        return {
          icon: <ImageIcon className="w-3.5 h-3.5 text-sky-400" />,
          badgeClass: 'text-sky-300 bg-sky-500/15 border-sky-500/30',
          label: 'IMAGE',
        };
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header */}
      <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-rose-400 text-xs font-bold uppercase tracking-wider mb-1">
            <ImageIcon className="w-4 h-4" /> Step 7 of 9
          </div>
          <h2 className="text-2xl font-black text-slate-100">Visual & Sensory Mood Boarding Canvas</h2>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Curate generated visual aesthetics, distinct color swatches, tactile textures, aromatic scent notes, and defining quotes into an intuitive sensory collage.
          </p>
        </div>

        <button
          onClick={suggestWithAI}
          disabled={isSuggesting}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-purple-600/20 hover:bg-purple-600/30 disabled:opacity-50 text-purple-300 text-xs font-bold border border-purple-500/40 cursor-pointer shadow-md self-start md:self-auto"
        >
          {isSuggesting ? (
            <Loader2 className="w-4 h-4 text-purple-300 animate-spin" />
          ) : (
            <Wand2 className="w-4 h-4 text-amber-300" />
          )}
          <span>{isSuggesting ? 'Generating Sensory Assets...' : 'AI Moodboard Suggestions'}</span>
        </button>
      </div>

      {/* Add Item Form */}
      <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-slate-200">Add Mood Board Asset</h3>
          <div className="flex items-center gap-2 text-[11px] text-slate-400">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-purple-500/10 text-purple-300 border border-purple-500/20">
              <Quote className="w-3 h-3" /> Quote
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-500/10 text-amber-300 border border-amber-500/20">
              <Layers className="w-3 h-3" /> Texture
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
              <Wind className="w-3 h-3" /> Scent
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-rose-500/10 text-rose-300 border border-rose-500/20">
              <Palette className="w-3 h-3" /> Color
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="text-xs font-semibold text-slate-400 block mb-1">Asset Type</label>
            <select
              value={type}
              onChange={(e) => {
                setType(e.target.value as MoodboardItem['type']);
                setValue('');
              }}
              className="w-full bg-slate-950 border border-slate-800 text-xs text-slate-200 rounded-lg px-3 py-2"
            >
              <option value="image">Visual Artwork (Upload or AI Generate)</option>
              <option value="color">Color Swatch (Hex Code)</option>
              <option value="texture">Tactile Texture (Physical Feel)</option>
              <option value="scent">Aromatic Scent Note (Olfactory)</option>
              <option value="quote">Erotic Quote / Character Motto</option>
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between gap-1 mb-1">
              <label className="text-xs font-semibold text-slate-400">Label / Title *</label>
              <GenerateSuggestionButton
                fieldName="moodboardLabel"
                fieldLabel="Asset Label"
                currentValue={label}
                character={character}
                step={7}
                context={`Moodboard item of type '${type}'. Existing items on moodboard (DO NOT REPEAT THESE): ${existingSummary}`}
                prompt={`Invent a fresh, evocative 2-4 word title for a '${type}' moodboard card that is completely different from existing labels (${existingSummary || 'none'}).`}
                onApply={(val) => setLabel(val.replace(/^["']+|["']+$/g, ''))}
              />
            </div>
            <input
              type="text"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="e.g. Oxidized Copper & Velvet"
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:ring-2 focus:ring-rose-500/50"
            />
          </div>

          <div>
            <div className="flex items-center justify-between gap-1 mb-1">
              <label className="text-xs font-semibold text-slate-400">
                {type === 'image'
                  ? 'Image Source (Upload, Generate, or URL) *'
                  : type === 'color'
                  ? 'Hex Color Swatch *'
                  : 'Sensory / Quote Text *'}
              </label>
              <GenerateSuggestionButton
                fieldName="moodboardValue"
                fieldLabel={`Value for ${type}`}
                currentValue={value}
                character={character}
                step={7}
                context={`Moodboard value for type: '${type}', label: '${label}'. Existing items (MUST BE DISTINCT FROM THESE): ${existingSummary}`}
                prompt={
                  type === 'image'
                    ? `Generate a bespoke visual artwork for "${label || character.name}".`
                    : type === 'color'
                    ? `Provide ONLY a 6-digit hex color code (e.g. #7f1d1d, #b45309, #064e3b, #4c1d95) matching "${label || 'this character'}". Do NOT use dark slate/grey (#1e293b, #292d3b, #2d323f) or repeat existing colors (${existingSummary}).`
                    : type === 'quote'
                    ? `Provide a memorable, provocative 1-sentence character quote or motto for "${label || character.name}" without wrapping quotation marks. Avoid repeating existing quotes.`
                    : type === 'scent'
                    ? `Provide a vivid 1-sentence olfactory scent blend for "${label || character.name}" that explores new notes not already used in (${existingSummary}).`
                    : `Provide a vivid 1-sentence tactile texture description for "${label || character.name}" that avoids repeating materials already in (${existingSummary}).`
                }
                onApply={(val) => setValue(val.replace(/^["']+|["']+$/g, ''))}
              />
            </div>

            {type === 'color' ? (
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={/^#[0-9a-fA-F]{6}$/.test(value.trim()) ? value.trim() : '#881337'}
                  onChange={(e) => setValue(e.target.value)}
                  className="w-9 h-9 rounded-lg bg-slate-950 border border-slate-800 cursor-pointer p-0.5 shrink-0"
                  title="Pick color swatch"
                />
                <input
                  type="text"
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  placeholder="#881337"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono text-slate-100 focus:outline-none focus:ring-2 focus:ring-rose-500/50"
                />
              </div>
            ) : (
              <input
                type="text"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder={type === 'image' ? 'Upload or generate an image below, or paste data/image URL' : 'Enter sensory description or quote...'}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:ring-2 focus:ring-rose-500/50"
              />
            )}
          </div>
        </div>

        {/* Image Upload & AI Generation Bar */}
        {type === 'image' && (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800/80">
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
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 cursor-pointer transition-colors"
              >
                <Upload className="w-3.5 h-3.5 text-sky-400" />
                <span>Upload Image File</span>
              </button>

              <button
                type="button"
                onClick={handleGenerateImageAsset}
                disabled={isGeneratingImage}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-purple-600/20 hover:bg-purple-600/30 disabled:opacity-50 text-purple-300 text-xs font-semibold border border-purple-500/40 cursor-pointer transition-colors"
              >
                {isGeneratingImage ? (
                  <Loader2 className="w-3.5 h-3.5 text-purple-300 animate-spin" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                )}
                <span>{isGeneratingImage ? 'Generating Artwork...' : 'Generate AI Visual'}</span>
              </button>

              {value && value.startsWith('data:image') && (
                <span className="text-[11px] text-emerald-400 font-medium">
                  ✓ Visual asset ready to add
                </span>
              )}
            </div>

            <button
              onClick={addItem}
              disabled={!value.trim() || !label.trim()}
              className="flex items-center gap-1.5 px-4 py-2 bg-rose-600 hover:bg-rose-500 disabled:opacity-40 text-white rounded-lg text-xs font-bold transition-all cursor-pointer shadow-md"
            >
              <Plus className="w-4 h-4" />
              <span>Add Asset to Moodboard</span>
            </button>
          </div>
        )}

        {type !== 'image' && (
          <div className="flex justify-end pt-2">
            <button
              onClick={addItem}
              disabled={!value.trim() || !label.trim()}
              className="flex items-center gap-1.5 px-4 py-2 bg-rose-600 hover:bg-rose-500 disabled:opacity-40 text-white rounded-lg text-xs font-bold transition-all cursor-pointer shadow-md"
            >
              <Plus className="w-4 h-4" />
              <span>Add Asset to Moodboard</span>
            </button>
          </div>
        )}
      </div>

      {/* Moodboard Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {character.moodboard.map((item) => {
          const badge = getTypeBadgeMeta(item.type);
          const cleanQuote = item.value.replace(/^["']+|["']+$/g, '');

          return (
            <div
              key={item.id}
              className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col justify-between shadow-xl relative group"
            >
              <button
                onClick={() => removeItem(item.id)}
                className="absolute top-3 right-3 p-1.5 rounded-lg bg-slate-950/80 hover:bg-rose-950 text-slate-400 hover:text-rose-400 border border-slate-800 transition-colors z-10 cursor-pointer"
                title="Remove asset"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>

              <div>
                {item.type === 'image' && (
                  <div className="rounded-xl overflow-hidden mb-3 h-48 bg-slate-950 border border-sky-500/30">
                    <img
                      src={item.value}
                      alt={item.label}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                )}

                {item.type === 'color' && (
                  <div
                    className="w-full h-32 rounded-xl mb-3 border border-slate-700 flex items-center justify-center shadow-inner relative overflow-hidden"
                    style={{ backgroundColor: item.value }}
                  >
                    <span className="px-2.5 py-1 rounded-md bg-slate-950/75 text-slate-100 font-mono text-xs font-bold border border-white/15 shadow">
                      {item.value}
                    </span>
                  </div>
                )}

                {item.type === 'quote' && (
                  <div className="p-4 rounded-xl mb-3 bg-purple-950/25 border border-purple-500/35 text-purple-200 italic text-xs leading-relaxed font-serif">
                    <div className="flex items-center gap-1.5 text-purple-400 not-italic font-sans text-[10px] font-bold uppercase tracking-wider mb-1.5">
                      <Quote className="w-3.5 h-3.5 text-purple-400" />
                      <span>Voice & Motto</span>
                    </div>
                    "{cleanQuote}"
                  </div>
                )}

                {item.type === 'texture' && (
                  <div className="p-4 rounded-xl mb-3 bg-amber-950/25 border border-amber-500/35 text-amber-200 text-xs font-medium leading-relaxed">
                    <div className="flex items-center gap-1.5 text-amber-400 text-[10px] font-bold uppercase tracking-wider mb-1.5">
                      <Layers className="w-3.5 h-3.5 text-amber-400" />
                      <span>Tactile Surface</span>
                    </div>
                    {item.value}
                  </div>
                )}

                {item.type === 'scent' && (
                  <div className="p-4 rounded-xl mb-3 bg-emerald-950/25 border border-emerald-500/35 text-emerald-200 text-xs font-medium leading-relaxed">
                    <div className="flex items-center gap-1.5 text-emerald-400 text-[10px] font-bold uppercase tracking-wider mb-1.5">
                      <Wind className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Olfactory Note</span>
                    </div>
                    {item.value}
                  </div>
                )}
              </div>

              <div className="pt-1 flex items-center justify-between gap-2">
                <h4 className="text-xs font-bold text-slate-100 truncate" title={item.label}>
                  {item.label}
                </h4>
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-mono font-bold uppercase border shrink-0 ${badge.badgeClass}`}
                >
                  {badge.icon}
                  {badge.label}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

