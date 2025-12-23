
import React, { useState, useEffect } from 'react';
import { GameState, Story, StoryNode } from './types';
import MainMenu from './components/MainMenu';
import StoryEditor from './components/StoryEditor';
import StoryPlayer from './components/StoryPlayer';
import Library from './components/Library';
import Settings from './components/Settings';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(GameState.MENU);
  const [currentStory, setCurrentStory] = useState<Story | null>(null);
  const [history, setHistory] = useState<Story[]>([]);
  const [activeStory, setActiveStory] = useState<Story | null>(null);

  // Load history and active story from localStorage
  useEffect(() => {
    const savedHistory = localStorage.getItem('story_history');
    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory));
      } catch (e) {
        console.error("Failed to parse history", e);
      }
    }

    const savedActive = localStorage.getItem('active_story');
    if (savedActive) {
      try {
        setActiveStory(JSON.parse(savedActive));
      } catch (e) {
        console.error("Failed to parse active story", e);
      }
    }
  }, []);

  const saveToLibrary = (story: Story) => {
    // Save to history list
    const newHistory = [story, ...history.filter(h => h.title !== story.title)].slice(0, 10);
    setHistory(newHistory);
    localStorage.setItem('story_history', JSON.stringify(newHistory));
    
    // Save as active story for "Continue" feature
    setActiveStory(story);
    localStorage.setItem('active_story', JSON.stringify(story));
  };

  const startNewStory = (storyData: { 
    title: string, 
    genre: string, 
    description: string, 
    requirements: string[],
    originalContent: string
  }) => {
    const newStory: Story = {
      ...storyData,
      currentNodes: []
    };
    setCurrentStory(newStory);
    setActiveStory(newStory);
    localStorage.setItem('active_story', JSON.stringify(newStory));
    setGameState(GameState.PLAYING);
  };

  const handleContinue = () => {
    if (activeStory) {
      setCurrentStory(activeStory);
      setGameState(GameState.PLAYING);
    }
  };

  const renderContent = () => {
    switch (gameState) {
      case GameState.MENU:
        return (
          <MainMenu 
            onStartNew={() => setGameState(GameState.CREATING)}
            onOpenLibrary={() => setGameState(GameState.LIBRARY)}
            onOpenSettings={() => setGameState(GameState.SETTINGS)}
            onContinue={activeStory ? handleContinue : undefined}
          />
        );
      case GameState.CREATING:
        return (
          <StoryEditor 
            onBack={() => setGameState(GameState.MENU)}
            onConfirm={startNewStory}
          />
        );
      case GameState.PLAYING:
        return currentStory ? (
          <StoryPlayer 
            story={currentStory} 
            onExit={() => setGameState(GameState.MENU)}
            onSave={saveToLibrary}
          />
        ) : <MainMenu onStartNew={() => setGameState(GameState.CREATING)} onOpenLibrary={() => setGameState(GameState.LIBRARY)} onOpenSettings={() => setGameState(GameState.SETTINGS)} onContinue={activeStory ? handleContinue : undefined} />;
      case GameState.LIBRARY:
        return <Library stories={history} onSelect={(s) => { setCurrentStory(s); setActiveStory(s); localStorage.setItem('active_story', JSON.stringify(s)); setGameState(GameState.PLAYING); }} onBack={() => setGameState(GameState.MENU)} />;
      case GameState.SETTINGS:
        return <Settings onBack={() => setGameState(GameState.MENU)} />;
      default:
        return <MainMenu onStartNew={() => setGameState(GameState.CREATING)} onOpenLibrary={() => setGameState(GameState.LIBRARY)} onOpenSettings={() => setGameState(GameState.SETTINGS)} onContinue={activeStory ? handleContinue : undefined} />;
    }
  };

  return (
    <div className="min-h-screen bg-dark-bg text-lavender-white selection:bg-accent-pink selection:text-white transition-colors duration-500">
      {renderContent()}
    </div>
  );
};

export default App;
