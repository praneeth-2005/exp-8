import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { AuctionCard } from './AuctionCard';
import { useAuth } from '../../contexts/AuthContext';
import { Loader } from 'lucide-react';

interface AuctionListProps {
  categoryFilter?: string;
  onSelectAuction: (id: string) => void;
}

export function AuctionList({ categoryFilter, onSelectAuction }: AuctionListProps) {
  const [auctions, setAuctions] = useState<any[]>([]);
  const [watchlist, setWatchlist] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    loadAuctions();
    if (user) {
      loadWatchlist();
    }
  }, [categoryFilter, user]);

  const loadAuctions = async () => {
    try {
      let query = supabase
        .from('auctions')
        .select('*')
        .eq('status', 'active')
        .order('end_time', { ascending: true });

      if (categoryFilter && categoryFilter !== 'all') {
        query = query.eq('category_id', categoryFilter);
      }

      const { data, error } = await query;

      if (error) throw error;
      setAuctions(data || []);
    } catch (error) {
      console.error('Error loading auctions:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadWatchlist = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('watchlist')
        .select('auction_id')
        .eq('user_id', user.id);

      if (error) throw error;

      const watchedIds = new Set(data?.map((w) => w.auction_id) || []);
      setWatchlist(watchedIds);
    } catch (error) {
      console.error('Error loading watchlist:', error);
    }
  };

  const toggleWatchlist = async (auctionId: string) => {
    if (!user) return;

    try {
      if (watchlist.has(auctionId)) {
        await supabase
          .from('watchlist')
          .delete()
          .eq('user_id', user.id)
          .eq('auction_id', auctionId);

        setWatchlist((prev) => {
          const newSet = new Set(prev);
          newSet.delete(auctionId);
          return newSet;
        });
      } else {
        await supabase
          .from('watchlist')
          .insert([{ user_id: user.id, auction_id: auctionId }]);

        setWatchlist((prev) => new Set(prev).add(auctionId));
      }
    } catch (error) {
      console.error('Error toggling watchlist:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (auctions.length === 0) {
    return (
      <div className="text-center py-16">
        <p className="text-gray-500 text-lg">No active auctions found</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {auctions.map((auction) => (
        <AuctionCard
          key={auction.id}
          auction={auction}
          onViewDetails={onSelectAuction}
          onToggleWatchlist={user ? toggleWatchlist : undefined}
          isWatched={watchlist.has(auction.id)}
        />
      ))}
    </div>
  );
}
