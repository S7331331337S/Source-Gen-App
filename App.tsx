import React, { useState } from 'react';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import NewListing from './pages/NewListing';
import Settings from './pages/Settings';
import LiveAssistant from './components/LiveAssistant';
import { ViewState } from './types';
import { useAuth } from './components/AuthContext';
import LoginPage from './pages/LoginPage';

function App() {
  const { user, loading } = useAuth();
  const [currentView, setCurrentView] = useState<ViewState>(ViewState.DASHBOARD);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!user) {
    return <LoginPage />;
  }

  const renderView = () => {
    switch (currentView) {
      case ViewState.NEW_LISTING:
        return <NewListing />;
      case ViewState.SETTINGS:
        return <Settings />;
      case ViewState.VOICE_ASSISTANT:
        return <div className="p-12 text-center font-serif text-2xl">Voice Assistant Active (See Widget)</div>;
      case ViewState.DASHBOARD:
      default:
        return <Dashboard onNavigate={setCurrentView} />;
    }
  };

  return (
    <Layout currentView={currentView} onNavigate={setCurrentView}>
      {renderView()}
      <LiveAssistant />
    </Layout>
  );
}

export default App;
