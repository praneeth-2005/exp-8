import { useState } from 'react';
import { useAuth } from './contexts/AuthContext';
import { LoginForm } from './components/Auth/LoginForm';
import { RegisterForm } from './components/Auth/RegisterForm';
import { Header } from './components/Layout/Header';
import { CategoryFilter } from './components/Layout/CategoryFilter';
import { AuctionList } from './components/Auctions/AuctionList';
import { AuctionDetails } from './components/Auctions/AuctionDetails';
import { Dashboard } from './components/Dashboard/Dashboard';
import { CreateAuction } from './components/Auctions/CreateAuction';
import { Loader } from 'lucide-react';

function App() {
  const { user, loading } = useAuth();
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [currentView, setCurrentView] = useState<'home' | 'dashboard'>('home');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedAuctionId, setSelectedAuctionId] = useState<string | null>(null);
  const [showCreateAuction, setShowCreateAuction] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <Loader className="w-12 h-12 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 flex items-center justify-center p-4">
        {authMode === 'login' ? (
          <LoginForm onToggle={() => setAuthMode('register')} />
        ) : (
          <RegisterForm onToggle={() => setAuthMode('login')} />
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header onNavigate={setCurrentView} currentView={currentView} />

      <main>
        {currentView === 'home' ? (
          <div className="max-w-7xl mx-auto px-4 py-8">
            <div className="mb-8">
              <h1 className="text-4xl font-bold text-gray-900 mb-2">Live Auctions</h1>
              <p className="text-gray-600 text-lg">Discover and bid on unique items</p>
            </div>

            <CategoryFilter
              selectedCategory={selectedCategory}
              onCategoryChange={setSelectedCategory}
            />

            <AuctionList
              key={refreshTrigger}
              categoryFilter={selectedCategory}
              onSelectAuction={setSelectedAuctionId}
            />
          </div>
        ) : (
          <Dashboard
            onSelectAuction={setSelectedAuctionId}
            onCreateAuction={() => setShowCreateAuction(true)}
          />
        )}
      </main>

      {selectedAuctionId && (
        <AuctionDetails
          auctionId={selectedAuctionId}
          onClose={() => setSelectedAuctionId(null)}
        />
      )}

      {showCreateAuction && (
        <CreateAuction
          onClose={() => setShowCreateAuction(false)}
          onSuccess={() => {
            setRefreshTrigger((prev) => prev + 1);
            setCurrentView('dashboard');
          }}
        />
      )}
    </div>
  );
}

export default App;
