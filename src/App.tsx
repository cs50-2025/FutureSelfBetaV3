import React, { useState, useEffect } from 'react';
import AuthOverlay from './components/AuthOverlay';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import TrainingMode from './pages/TrainingMode';
import MeditationMode from './pages/MeditationMode';
import StudyMode from './pages/StudyMode';
import AnalyticsMode from './pages/AnalyticsMode';
import PersonalAssistant from './components/PersonalAssistant';
import { UserProfile, UserHabits } from './types';

export default function App() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [activeTab, setActiveTab] = useState('dashboard');

  useEffect(() => {
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  const handleLogin = (loggedInUser: UserProfile) => {
    setUser(loggedInUser);
  };

  const handleUpdateHabits = (newHabits: UserHabits) => {
    if (!user) return;
    const updatedUser = { ...user, habits: newHabits };
    setUser(updatedUser);
    localStorage.setItem('currentUser', JSON.stringify(updatedUser));
  };

  const handleAddXp = (amount: number) => {
    if (!user) return;
    const newXp = user.stats.xp + amount;
    const newLevel = Math.floor(newXp / 1000) + 1;
    
    const updatedUser = {
      ...user,
      stats: {
        ...user.stats,
        xp: newXp,
        level: newLevel,
        // Simple stat increases for demo
        intelligence: user.stats.intelligence + (amount > 0 ? 1 : 0),
        vitality: user.stats.vitality + (amount > 0 ? 1 : 0),
      }
    };
    setUser(updatedUser);
    localStorage.setItem('currentUser', JSON.stringify(updatedUser));
  };

  if (!user) {
    return <AuthOverlay onLogin={handleLogin} />;
  }

  return (
    <Layout 
      activeTab={activeTab} 
      onTabChange={setActiveTab}
      userLevel={user.stats.level}
      userXp={user.stats.xp}
    >
      {activeTab === 'dashboard' && (
        <Dashboard user={user} onUpdateHabits={handleUpdateHabits} />
      )}
      {activeTab === 'training' && (
        <TrainingMode onComplete={handleAddXp} />
      )}
      {activeTab === 'meditation' && (
        <MeditationMode onComplete={handleAddXp} />
      )}
      {activeTab === 'study' && (
        <StudyMode onComplete={handleAddXp} />
      )}
      {activeTab === 'analytics' && (
        <AnalyticsMode stats={user.stats} />
      )}
      {activeTab === 'assistant' && (
        <PersonalAssistant />
      )}
    </Layout>
  );
}
