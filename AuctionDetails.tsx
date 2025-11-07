import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { X, Clock, DollarSign, User, TrendingUp, Loader } from 'lucide-react';

interface AuctionDetailsProps {
  auctionId: string;
  onClose: () => void;
}

export function AuctionDetails({ auctionId, onClose }: AuctionDetailsProps) {
  const [auction, setAuction] = useState<any>(null);
  const [bids, setBids] = useState<any[]>([]);
  const [bidAmount, setBidAmount] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [seller, setSeller] = useState<any>(null);
  const { user } = useAuth();

  useEffect(() => {
    loadAuctionDetails();
    const subscription = supabase
      .channel(`auction:${auctionId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'bids', filter: `auction_id=eq.${auctionId}` }, () => {
        loadBids();
      })
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, [auctionId]);

  const loadAuctionDetails = async () => {
    try {
      const { data: auctionData, error: auctionError } = await supabase
        .from('auctions')
        .select('*')
        .eq('id', auctionId)
        .maybeSingle();

      if (auctionError) throw auctionError;
      if (!auctionData) throw new Error('Auction not found');

      setAuction(auctionData);

      const { data: sellerData } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', auctionData.seller_id)
        .maybeSingle();

      setSeller(sellerData);

      await loadBids();
    } catch (error) {
      console.error('Error loading auction:', error);
      setError('Failed to load auction details');
    } finally {
      setLoading(false);
    }
  };

  const loadBids = async () => {
    try {
      const { data, error } = await supabase
        .from('bids')
        .select('*, profiles:bidder_id(full_name, email)')
        .eq('auction_id', auctionId)
        .order('amount', { ascending: false })
        .limit(10);

      if (error) throw error;
      setBids(data || []);

      if (data && data.length > 0 && auction) {
        const highestBid = data[0].amount;
        if (highestBid !== auction.current_price) {
          await supabase
            .from('auctions')
            .update({ current_price: highestBid })
            .eq('id', auctionId);
          setAuction({ ...auction, current_price: highestBid });
        }
      }
    } catch (error) {
      console.error('Error loading bids:', error);
    }
  };

  const handlePlaceBid = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setError('Please sign in to place a bid');
      return;
    }

    const amount = parseFloat(bidAmount);
    const minBid = auction.current_price > 0 ? auction.current_price + 1 : auction.starting_price;

    if (amount < minBid) {
      setError(`Bid must be at least $${minBid.toFixed(2)}`);
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const { error: bidError } = await supabase
        .from('bids')
        .insert([{ auction_id: auctionId, bidder_id: user.id, amount }]);

      if (bidError) throw bidError;

      setBidAmount('');
      await loadBids();
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Failed to place bid');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
        <div className="bg-white rounded-xl p-8">
          <Loader className="w-8 h-8 animate-spin text-blue-600" />
        </div>
      </div>
    );
  }

  if (!auction) {
    return null;
  }

  const minBid = auction.current_price > 0 ? auction.current_price + 1 : auction.starting_price;
  const timeLeft = new Date(auction.end_time).getTime() - new Date().getTime();
  const isEnded = timeLeft <= 0;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">Auction Details</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              {auction.image_url ? (
                <img
                  src={auction.image_url}
                  alt={auction.title}
                  className="w-full h-80 object-cover rounded-lg"
                />
              ) : (
                <div className="w-full h-80 bg-gradient-to-br from-gray-100 to-gray-200 rounded-lg flex items-center justify-center">
                  <TrendingUp className="w-24 h-24 text-gray-400" />
                </div>
              )}

              <div className="mt-4 space-y-3">
                <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                  <span className="text-sm font-medium text-gray-700">Current Price</span>
                  <div className="flex items-center text-blue-600">
                    <DollarSign className="w-5 h-5" />
                    <span className="text-2xl font-bold">{auction.current_price.toFixed(2)}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm font-medium text-gray-700">Starting Price</span>
                  <span className="text-lg font-semibold">${auction.starting_price.toFixed(2)}</span>
                </div>

                {seller && (
                  <div className="flex items-center space-x-2 p-3 bg-gray-50 rounded-lg">
                    <User className="w-5 h-5 text-gray-600" />
                    <div>
                      <p className="text-sm font-medium text-gray-700">Seller</p>
                      <p className="text-sm text-gray-600">{seller.full_name || seller.email}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">{auction.title}</h3>
              <p className="text-gray-600 mb-6">{auction.description}</p>

              {!isEnded && user && (
                <form onSubmit={handlePlaceBid} className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Place Your Bid (Min: ${minBid.toFixed(2)})
                  </label>
                  <div className="flex space-x-2">
                    <div className="flex-1 relative">
                      <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        type="number"
                        step="0.01"
                        min={minBid}
                        value={bidAmount}
                        onChange={(e) => setBidAmount(e.target.value)}
                        placeholder={minBid.toFixed(2)}
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                        required
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition disabled:opacity-50"
                    >
                      {submitting ? 'Placing...' : 'Bid'}
                    </button>
                  </div>
                  {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
                </form>
              )}

              {isEnded && (
                <div className="mb-6 p-4 bg-gray-100 rounded-lg">
                  <p className="text-lg font-semibold text-gray-700">This auction has ended</p>
                </div>
              )}

              <div>
                <h4 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
                  <TrendingUp className="w-5 h-5 mr-2" />
                  Bid History
                </h4>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {bids.length === 0 ? (
                    <p className="text-gray-500 text-sm">No bids yet. Be the first to bid!</p>
                  ) : (
                    bids.map((bid) => (
                      <div
                        key={bid.id}
                        className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                      >
                        <div className="flex items-center space-x-2">
                          <User className="w-4 h-4 text-gray-600" />
                          <span className="text-sm font-medium text-gray-700">
                            {bid.profiles?.full_name || bid.profiles?.email || 'Anonymous'}
                          </span>
                        </div>
                        <div className="flex items-center space-x-1 text-blue-600">
                          <DollarSign className="w-4 h-4" />
                          <span className="font-bold">{bid.amount.toFixed(2)}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
