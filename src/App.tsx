import React, { useState, useEffect } from 'react';
import { CharacterProfile } from './types';
import {
  getStoredCharacters,
  saveCharacters,
  getActiveCharacterId,
  setActiveCharacterId as saveActiveCharacterId,
} from './utils/storage';
import { createDefault15Dimensions, createEmpty15Dimensions, sampleCharacters } from './data/sampleCharacters';
import { Header } from './components/Header';
import { StepNavigation, STEPS } from './components/StepNavigation';
import { CharacterListModal } from './components/CharacterListModal';
import { AICoArchitectModal } from './components/AICoArchitectModal';

import { Step1Architecture } from './components/steps/Step1Architecture';
import { Step2Appearance } from './components/steps/Step2Appearance';
import { Step3Frameworks } from './components/steps/Step3Frameworks';
import { Step4Dimensions } from './components/steps/Step4Dimensions';
import { Step5Behavior } from './components/steps/Step5Behavior';
import { Step6Backstory } from './components/steps/Step6Backstory';
import { Step7Moodboard } from './components/steps/Step7Moodboard';
import { Step8Relationships } from './components/steps/Step8Relationships';
import { Step9SystemPrompt } from './components/steps/Step9SystemPrompt';

import { ArrowLeft, ArrowRight } from 'lucide-react';

export default function App() {
  const [characters, setCharacters] = useState<CharacterProfile[]>([]);
  const [activeId, setActiveId] = useState<string>('');
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      return localStorage.getItem('eca_theme') === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  // Modals
  const [isLibraryOpen, setIsLibraryOpen] = useState(false);
  const [isAIOpen, setIsAIOpen] = useState(false);

  // Sync theme to <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('eca_theme', theme);
    } catch {
      // ignore storage failure
    }
  }, [theme]);

  // Load initial data
  useEffect(() => {
    const list = getStoredCharacters();
    setCharacters(list);

    const initialActiveId = getActiveCharacterId();
    if (list.some((c) => c.id === initialActiveId)) {
      setActiveId(initialActiveId);
    } else if (list.length > 0) {
      setActiveId(list[0].id);
    }
  }, []);

  // Scroll to top smoothly when switching steps
  const handleSelectStep = (step: number) => {
    setCurrentStep(step);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const updateCharactersState = (newList: CharacterProfile[]) => {
    setCharacters(newList);
    saveCharacters(newList);
  };

  const handleSelectCharacter = (id: string) => {
    setActiveId(id);
    saveActiveCharacterId(id);
  };

  const activeCharacter =
    characters.find((c) => c.id === activeId) || characters[0] || sampleCharacters[0];

  const handleUpdateActiveCharacter = (
    updater: Partial<CharacterProfile> | ((prev: CharacterProfile) => Partial<CharacterProfile>)
  ) => {
    setCharacters((prevChars) => {
      const targetChar =
        prevChars.find((c) => c.id === activeId) || prevChars[0] || sampleCharacters[0];
      if (!targetChar) return prevChars;

      const updatedFields = typeof updater === 'function' ? updater(targetChar) : updater;

      const updatedChar: CharacterProfile = {
        ...targetChar,
        ...updatedFields,
        layer1Core: updatedFields.layer1Core
          ? { ...targetChar.layer1Core, ...updatedFields.layer1Core }
          : targetChar.layer1Core,
        layer2Shadow: updatedFields.layer2Shadow
          ? { ...targetChar.layer2Shadow, ...updatedFields.layer2Shadow }
          : targetChar.layer2Shadow,
        layer3Arc: updatedFields.layer3Arc
          ? { ...targetChar.layer3Arc, ...updatedFields.layer3Arc }
          : targetChar.layer3Arc,
        layer5Rules: updatedFields.layer5Rules
          ? { ...targetChar.layer5Rules, ...updatedFields.layer5Rules }
          : targetChar.layer5Rules,
        sexualityDimensions: updatedFields.sexualityDimensions
          ? { ...targetChar.sexualityDimensions, ...updatedFields.sexualityDimensions }
          : targetChar.sexualityDimensions,
        updatedAt: new Date().toISOString(),
      };

      const nextList = prevChars.some((c) => c.id === targetChar.id)
        ? prevChars.map((c) => (c.id === targetChar.id ? updatedChar : c))
        : [updatedChar, ...prevChars];

      saveCharacters(nextList);
      return nextList;
    });
  };

  const handleNewCharacter = () => {
    const newChar: CharacterProfile = {
      id: `char_${Date.now()}`,
      name: '',
      title: '',
      age: 18,
      gender: '',
      pronouns: '',
      avatarUrl: '',
      tags: [],
      updatedAt: new Date().toISOString(),

      architectureType: 'conflicted',
      primaryArchetype: 'avoidant_defender',

      physicalDescription: '',
      signatureScent: '',
      voiceMannerisms: '',
      shadowLeaksPhysical: '',
      styleAesthetic: '',

      sesExcitationScore: 5,
      sisInhibitionScore: 5,
      excitationTriggers: [],
      inhibitionBrakes: [],

      attachmentStyle: 'dismissive_avoidant',
      sexualProximityPattern: '',
      powerPosition: 'dominant_self',
      powerNotes: '',
      primaryBlueprint: 'kinky',
      secondaryBlueprint: 'sensual',
      blueprintShameDistortion: '',

      layer1Core: {
        coreWound: '',
        coreDesire: '',
        primaryDefense: '',
        sexDefenseFunction: '',
        integrationPath: '',
        secondaryGains: '',
      },
      layer2Shadow: {
        persona: '',
        shadow: '',
        selfPressure: '',
        livingTensions: '',
      },
      layer3Arc: {
        trajectory: '',
        currentStage: '',
      },
      highYieldContradictions: [],
      layer5Rules: {
        postSexBehavior: '',
        exitStrategies: '',
        verbalLimits: '',
        nonNegotiableRules: [],
      },

      sexualityDimensions: createEmpty15Dimensions(),

      openModeDescription: '',
      defendedModeDescription: '',
      oscillationTriggers: [],
      backstoryChapters: [],
      moodboard: [],
      relationships: [],
      customSystemPrompt: '',
    };

    const newList = [newChar, ...characters];
    updateCharactersState(newList);
    setActiveId(newChar.id);
    saveActiveCharacterId(newChar.id);
    handleSelectStep(1);
  };

  const handleDuplicateCharacter = (id: string) => {
    const source = characters.find((c) => c.id === id);
    if (!source) return;

    const clone: CharacterProfile = {
      ...JSON.parse(JSON.stringify(source)),
      id: `char_${Date.now()}`,
      name: `${source.name || 'Untitled'} (Copy)`,
      updatedAt: new Date().toISOString(),
    };

    const newList = [clone, ...characters];
    updateCharactersState(newList);
    setActiveId(clone.id);
    saveActiveCharacterId(clone.id);
  };

  const handleDeleteCharacter = (id: string) => {
    if (characters.length <= 1) return;
    const newList = characters.filter((c) => c.id !== id);
    updateCharactersState(newList);
    if (activeId === id && newList.length > 0) {
      setActiveId(newList[0].id);
      saveActiveCharacterId(newList[0].id);
    }
  };

  const handleImportJSON = (jsonString: string) => {
    try {
      const parsed = JSON.parse(jsonString);
      if (parsed && typeof parsed === 'object' && parsed.name) {
        const importedChar: CharacterProfile = {
          ...parsed,
          id: `char_imp_${Date.now()}`,
          updatedAt: new Date().toISOString(),
          sexualityDimensions: parsed.sexualityDimensions || createDefault15Dimensions(),
          backstoryChapters: parsed.backstoryChapters || [],
          moodboard: parsed.moodboard || [],
          relationships: parsed.relationships || [],
          oscillationTriggers: parsed.oscillationTriggers || [],
          highYieldContradictions: parsed.highYieldContradictions || [],
        };

        const newList = [importedChar, ...characters];
        updateCharactersState(newList);
        setActiveId(importedChar.id);
        saveActiveCharacterId(importedChar.id);
        setIsLibraryOpen(false);
      }
    } catch (err) {
      console.error('Invalid JSON import:', err);
    }
  };

  const handleExportJSON = () => {
    if (!activeCharacter) return;
    const jsonStr = JSON.stringify(activeCharacter, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(activeCharacter.name || 'character').toLowerCase().replace(/\s+/g, '_')}_profile.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const prevStepInfo = STEPS.find((s) => s.id === currentStep - 1);
  const nextStepInfo = STEPS.find((s) => s.id === currentStep + 1);

  return (
    <div className="min-h-screen bg-[#FAFAFA] dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 flex flex-col selection:bg-rose-500/20 selection:text-rose-900 dark:selection:text-rose-100">
      <Header
        activeCharacter={activeCharacter}
        charactersList={characters}
        onSelectCharacter={handleSelectCharacter}
        onOpenLibrary={() => setIsLibraryOpen(true)}
        onNewCharacter={handleNewCharacter}
        onOpenAIModal={() => setIsAIOpen(true)}
        onExportJSON={handleExportJSON}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
      />

      {/* Full-width Studio Canvas with Left Navigation Rail */}
      <div className="flex-1 max-w-[1440px] w-full mx-auto flex flex-col lg:flex-row">
        <StepNavigation
          currentStep={currentStep}
          onSelectStep={handleSelectStep}
          character={activeCharacter}
          onOpenLibrary={() => setIsLibraryOpen(true)}
          onNewCharacter={handleNewCharacter}
        />

        <main className="flex-1 min-w-0 px-5 sm:px-8 lg:px-14 py-8 lg:py-10">
          <div className="max-w-4xl mx-auto">
            {currentStep === 1 && (
              <Step1Architecture
                character={activeCharacter}
                onChange={handleUpdateActiveCharacter}
              />
            )}

            {currentStep === 2 && (
              <Step2Appearance
                character={activeCharacter}
                onChange={handleUpdateActiveCharacter}
              />
            )}

            {currentStep === 3 && (
              <Step3Frameworks
                character={activeCharacter}
                onChange={handleUpdateActiveCharacter}
              />
            )}

            {currentStep === 4 && (
              <Step4Dimensions
                character={activeCharacter}
                onChange={handleUpdateActiveCharacter}
              />
            )}

            {currentStep === 5 && (
              <Step5Behavior
                character={activeCharacter}
                onChange={handleUpdateActiveCharacter}
              />
            )}

            {currentStep === 6 && (
              <Step6Backstory
                character={activeCharacter}
                onChange={handleUpdateActiveCharacter}
              />
            )}

            {currentStep === 7 && (
              <Step7Moodboard
                character={activeCharacter}
                onChange={handleUpdateActiveCharacter}
              />
            )}

            {currentStep === 8 && (
              <Step8Relationships
                character={activeCharacter}
                onChange={handleUpdateActiveCharacter}
              />
            )}

            {currentStep === 9 && (
              <Step9SystemPrompt
                character={activeCharacter}
                onChange={handleUpdateActiveCharacter}
              />
            )}

            {/* Minimal Editorial Pagination Bar */}
            <footer className="mt-14 pt-6 border-t border-zinc-200 dark:border-zinc-800/90 flex items-center justify-between gap-4">
              {prevStepInfo ? (
                <button
                  type="button"
                  onClick={() => handleSelectStep(prevStepInfo.id)}
                  className="group inline-flex items-center gap-2 text-xs font-medium text-zinc-500 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-100 transition-colors cursor-pointer py-2"
                >
                  <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5" />
                  <span className="font-mono text-[11px] opacity-60 tabular-nums">
                    {prevStepInfo.index}
                  </span>
                  <span>{prevStepInfo.label}</span>
                </button>
              ) : (
                <div />
              )}

              <span className="font-mono text-[11px] text-zinc-400 dark:text-zinc-500 tabular-nums">
                {String(currentStep).padStart(2, '0')} / 09
              </span>

              {nextStepInfo ? (
                <button
                  type="button"
                  onClick={() => handleSelectStep(nextStepInfo.id)}
                  className="group inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-zinc-950 hover:bg-rose-600 dark:bg-zinc-100 dark:hover:bg-rose-500 text-white dark:text-zinc-950 dark:hover:text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Next: {nextStepInfo.label}</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                </button>
              ) : (
                <div />
              )}
            </footer>
          </div>
        </main>
      </div>

      {/* Character Library Modal */}
      <CharacterListModal
        isOpen={isLibraryOpen}
        onClose={() => setIsLibraryOpen(false)}
        characters={characters}
        activeCharacterId={activeCharacter.id}
        onSelectCharacter={handleSelectCharacter}
        onCreateNew={handleNewCharacter}
        onDuplicateCharacter={handleDuplicateCharacter}
        onDeleteCharacter={handleDeleteCharacter}
        onImportJSON={handleImportJSON}
      />

      {/* AI Studio Modal */}
      <AICoArchitectModal
        isOpen={isAIOpen}
        onClose={() => setIsAIOpen(false)}
        character={activeCharacter}
        onUpdateCharacter={handleUpdateActiveCharacter}
      />
    </div>
  );
}
