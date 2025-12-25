import React, { useState } from 'react';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import NewListing from './pages/NewListing';
import Settings from './pages/Settings';
import LiveAssistant from './components/LiveAssistant';
import { ViewState } from './types';

function App() {
  const [currentView, setCurrentView] = useState<ViewState>(ViewState.DASHBOARD);

  const renderView = () => {
    switch (currentView) {
      case ViewState.NEW_LISTING:
        return <NewListing />;
      case ViewState.SETTINGS:
        return <Settings />;
      case ViewState.VOICE_ASSISTANT:
        // In this architecture, Voice Assistant is an overlay, but we show a placeholder page or just the dashboard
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
