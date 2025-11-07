import { Gavel, LogOut, User, LayoutDashboard, Home } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

interface HeaderProps {
  onNavigate: (view: 'home' | 'dashboard') => void;
  currentView: 'home' | 'dashboard';
}

export function Header({ onNavigate, currentView }: HeaderProps) {
  const { user, signOut } = useAuth();

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  return (
    <header className="bg-white shadow-md sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <button
            onClick={() => onNavigate('home')}
            className="flex items-center space-x-2 hover:opacity-80 transition"
          >
            <div className="p-2 bg-blue-600 rounded-lg">
              <Gavel className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold text-gray-900">AuctionHub</span>
          </button>

          {user && (
            <nav className="flex items-center space-x-4">
              <button
                onClick={() => onNavigate('home')}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition ${
                  currentView === 'home'
                    ? 'bg-blue-50 text-blue-600'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <Home className="w-5 h-5" />
                <span>Browse</span>
              </button>

              <button
                onClick={() => onNavigate('dashboard')}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition ${
                  currentView === 'dashboard'
                    ? 'bg-blue-50 text-blue-600'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <LayoutDashboard className="w-5 h-5" />
                <span>Dashboard</span>
              </button>

              <div className="flex items-center space-x-3 pl-4 border-l border-gray-200">
                <div className="flex items-center space-x-2 text-gray-700">
                  <User className="w-5 h-5" />
                  <span className="text-sm font-medium">{user.email}</span>
                </div>
                <button
                  onClick={handleSignOut}
                  className="flex items-center space-x-1 px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg font-medium transition"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out</span>
                </button>
              </div>
            </nav>
          )}
        </div>
      </div>
    </header>
  );
}
