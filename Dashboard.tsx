import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { Gavel, Eye, TrendingUp, Plus, Loader } from 'lucide-react';
import { AuctionCard } from '../Auctions/AuctionCard';

interface DashboardProps {
  onSelectAuction: (id: string) => void;
  onCreateAuction: () => void;
}

export function Dashboard({ onSelectAuction, onCreateAuction }: DashboardProps) {
  const [activeTab, setActiveTab] = useState<'my-auctions' | 'my-bids' | 'watchlist'>('my-auctions');
  const [myAuctions, setMyAuctions] = useState<any[]>([]);
  const [myBids, setMyBids] = useState<any[]>([]);
  const [watchlist, setWatchlist] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      loadDashboardData();
    }
  }, [user, activeTab]);

  const loadDashboardData = async () => {
    if (!user) return;
    setLoading(true);

    try {
      if (activeTab === 'my-auctions') {
        const { data, error } = await supabase
          .from('auctions')
          .select('*')
          .eq('seller_id', user.id)
          .order('created_at', { ascending: false });

        if (error) throw error;
        setMyAuctions(data || []);
      } else if (activeTab === 'my-bids') {
        const { data, error } = await supabase
          .from('bids')
          .select('auction_id, amount, auctions(*)')
          .eq('bidder_id', user.id)
          .order('created_at', { ascending: false });

        if (error) throw error;

        const uniqueAuctions = Array.from(
          new Map(data?.map((bid: any) => [bid.auction_id, bid.auctions]) || []).values()
        );
        setMyBids(uniqueAuctions);
      } else if (activeTab === 'watchlist') {
        const { data, error } = await supabase
          .from('watchlist')
          .select('auctions(*)')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });

        if (error) throw error;
        setWatchlist(data?.map((w: any) => w.auctions) || []);
      }
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: 'my-auctions', label: 'My Auctions', icon: Gavel },
    { id: 'my-bids', label: 'My Bids', icon: TrendingUp },
    { id: 'watchlist', label: 'Watchlist', icon: Eye },
  ];

  const getCurrentData = () => {
    switch (activeTab) {
      case 'my-auctions':
        return myAuctions;
      case 'my-bids':
        return myBids;
      case 'watchlist':
        return watchlist;
      default:
        return [];
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-gray-900">My Dashboard</h1>
        <button
          onClick={onCreateAuction}
          className="flex items-center space-x-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition"
        >
          <Plus className="w-5 h-5" />
          <span>Create Auction</span>
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-md overflow-hidden mb-8">
        <div className="flex border-b">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex-1 flex items-center justify-center space-x-2 px-6 py-4 font-medium transition ${
                  activeTab === tab.id
                    ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <Loader className="w-8 h-8 animate-spin text-blue-600" />
        </div>
      ) : getCurrentData().length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl shadow-md">
          <p className="text-gray-500 text-lg">No items found</p>
          {activeTab === 'my-auctions' && (
            <button
              onClick={onCreateAuction}
              className="mt-4 px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition"
            >
              Create Your First Auction
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {getCurrentData().map((auction: any) => (
            <AuctionCard
              key={auction.id}
              auction={auction}
              onViewDetails={onSelectAuction}
            />
          ))}
        </div>
      )}
    </div>
  );
}
