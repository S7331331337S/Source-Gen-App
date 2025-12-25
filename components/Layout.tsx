import React from 'react';
import { Menu, Plus, Mic, Settings, ShoppingBag, X } from 'lucide-react';
import { ViewState } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  currentView: ViewState;
  onNavigate: (view: ViewState) => void;
}

const Layout: React.FC<LayoutProps> = ({ children, currentView, onNavigate }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

  const NavItem = ({ view, icon: Icon, label }: { view: ViewState; icon: any; label: string }) => (
    <button
      onClick={() => {
        onNavigate(view);
        setIsMobileMenuOpen(false);
      }}
      className={`w-full flex items-center gap-4 px-6 py-4 transition-colors font-sans text-xs uppercase tracking-[0.2em]
        ${currentView === view 
          ? 'bg-charcoal text-white' 
          : 'text-text hover:bg-borderGray'
        }`}
    >
      <Icon size={18} strokeWidth={1.5} />
      <span>{label}</span>
    </button>
  );

  return (
    <div className="flex min-h-screen bg-body">
      {/* Sidebar Desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-white border-r border-borderGray fixed h-full z-20">
        <div className="p-8 text-center border-b border-borderGray">
          <h1 className="font-serif text-2xl tracking-widest text-charcoal">SOURCE</h1>
          <p className="font-sans text-[10px] tracking-[0.3em] uppercase mt-1 text-taupe">Studio Skara</p>
        </div>
        
        <nav className="flex-1 mt-8">
          <NavItem view={ViewState.DASHBOARD} icon={ShoppingBag} label="Overview" />
          <NavItem view={ViewState.NEW_LISTING} icon={Plus} label="New Arrival" />
          <NavItem view={ViewState.VOICE_ASSISTANT} icon={Mic} label="Mel's Assistant" />
          <NavItem view={ViewState.SETTINGS} icon={Settings} label="Settings" />
        </nav>

        <div className="p-6 border-t border-borderGray">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-charcoal text-white flex items-center justify-center font-serif">M</div>
            <div>
              <p className="font-sans text-xs font-bold text-charcoal">MEL</p>
              <p className="font-sans text-[10px] text-gray-500">Curator</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="md:hidden fixed w-full bg-white z-30 border-b border-borderGray px-4 py-3 flex justify-between items-center">
        <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="text-charcoal">
          {isMobileMenuOpen ? <X /> : <Menu />}
        </button>
        <div className="text-center">
          <span className="font-serif text-lg tracking-widest text-charcoal">SOURCE</span>
        </div>
        <div className="w-6" /> {/* Balance */}
      </div>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 bg-white z-20 pt-16 md:hidden">
          <nav className="flex flex-col">
            <NavItem view={ViewState.DASHBOARD} icon={ShoppingBag} label="Overview" />
            <NavItem view={ViewState.NEW_LISTING} icon={Plus} label="New Arrival" />
            <NavItem view={ViewState.VOICE_ASSISTANT} icon={Mic} label="Assistant" />
            <NavItem view={ViewState.SETTINGS} icon={Settings} label="Settings" />
          </nav>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 md:ml-64 pt-16 md:pt-0 min-h-screen transition-all">
        {children}
      </main>
    </div>
  );
};

export default Layout;
