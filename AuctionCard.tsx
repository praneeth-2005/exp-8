import { Clock, DollarSign, Eye, Heart } from 'lucide-react';
import { useState, useEffect } from 'react';

interface AuctionCardProps {
  auction: {
    id: string;
    title: string;
    description: string;
    image_url: string | null;
    current_price: number;
    end_time: string;
    status: string;
  };
  onViewDetails: (id: string) => void;
  onToggleWatchlist?: (id: string) => void;
  isWatched?: boolean;
}

export function AuctionCard({ auction, onViewDetails, onToggleWatchlist, isWatched }: AuctionCardProps) {
  const [timeLeft, setTimeLeft] = useState('');

  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = new Date().getTime();
      const end = new Date(auction.end_time).getTime();
      const diff = end - now;

      if (diff <= 0) {
        setTimeLeft('Ended');
        return;
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

      if (days > 0) {
        setTimeLeft(`${days}d ${hours}h`);
      } else if (hours > 0) {
        setTimeLeft(`${hours}h ${minutes}m`);
      } else {
        setTimeLeft(`${minutes}m`);
      }
    };

    calculateTimeLeft();
    const interval = setInterval(calculateTimeLeft, 60000);

    return () => clearInterval(interval);
  }, [auction.end_time]);

  return (
    <div className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-shadow duration-300 cursor-pointer group">
      <div className="relative h-48 bg-gray-200 overflow-hidden">
        {auction.image_url ? (
          <img
            src={auction.image_url}
            alt={auction.title}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200">
            <Eye className="w-16 h-16 text-gray-400" />
          </div>
        )}
        {onToggleWatchlist && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleWatchlist(auction.id);
            }}
            className="absolute top-3 right-3 p-2 bg-white/90 backdrop-blur-sm rounded-full hover:bg-white transition"
          >
            <Heart
              className={`w-5 h-5 ${isWatched ? 'fill-red-500 text-red-500' : 'text-gray-600'}`}
            />
          </button>
        )}
      </div>

      <div className="p-4" onClick={() => onViewDetails(auction.id)}>
        <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-1">
          {auction.title}
        </h3>
        <p className="text-sm text-gray-600 mb-4 line-clamp-2">{auction.description}</p>

        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-1 text-blue-600">
            <DollarSign className="w-5 h-5" />
            <span className="text-xl font-bold">{auction.current_price.toFixed(2)}</span>
          </div>

          <div className="flex items-center space-x-1 text-gray-600">
            <Clock className="w-4 h-4" />
            <span className="text-sm font-medium">{timeLeft}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
