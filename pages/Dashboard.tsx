import React from 'react';
import { TrendingUp, ArrowRight } from 'lucide-react';
import { useAuth } from '../components/AuthContext';
import { db } from '../services/firebase';
import { collection, query, where, orderBy } from 'firebase/firestore';
import { useCollection } from 'react-firebase-hooks/firestore';

const Dashboard: React.FC<{ onNavigate: (view: any) => void }> = ({ onNavigate }) => {
  const { user } = useAuth();
  const q = query(
    collection(db, 'listings'),
    where('userId', '==', user?.uid),
    orderBy('createdAt', 'desc')
  );

  const [value, loading, error] = useCollection(q);
  const listings = value?.docs.map(doc => ({ id: doc.id, ...doc.data() })) || [];

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="mb-12">
        <h1 className="font-serif text-5xl text-charcoal mb-4">Good Morning, {user?.displayName || user?.email?.split('@')[0] || 'Mel'}.</h1>
        <p className="font-sans text-sm text-gray-500 tracking-wide">
          Your store is performing well. You have {listings.length} listings in your archive.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        {/* Metric Card */}
        <div className="bg-white p-8 border border-borderGray hover:border-charcoal transition-colors group">
          <p className="font-sans text-[10px] uppercase tracking-[0.2em] text-gray-400 mb-2">Total Sales</p>
          <p className="font-serif text-4xl text-charcoal mb-4">$12,450</p>
          <div className="flex items-center text-burntOrange text-xs font-bold gap-1">
            <TrendingUp size={14} /> +12% vs last week
          </div>
        </div>

        <div className="bg-white p-8 border border-borderGray hover:border-charcoal transition-colors group">
          <p className="font-sans text-[10px] uppercase tracking-[0.2em] text-gray-400 mb-2">Online Store Sessions</p>
          <p className="font-serif text-4xl text-charcoal mb-4">4,821</p>
          <div className="text-gray-400 text-xs">Steady traffic flow</div>
        </div>

        <div
          onClick={() => onNavigate('NEW_LISTING')}
          className="bg-charcoal text-white p-8 border border-charcoal cursor-pointer flex flex-col justify-between hover:bg-black transition-colors"
        >
          <div>
            <p className="font-sans text-[10px] uppercase tracking-[0.2em] text-gray-400 mb-2">Quick Action</p>
            <p className="font-serif text-3xl">Create New Arrival</p>
          </div>
          <ArrowRight className="self-end" />
        </div>
      </div>

      <div>
        <h3 className="font-serif text-2xl mb-6">Recent Activity</h3>
        <div className="bg-white border border-borderGray min-h-[200px]">
          {loading && (
            <div className="p-12 text-center text-gray-400 animate-pulse">Loading your collection...</div>
          )}
          {!loading && listings.length === 0 && (
            <div className="p-12 text-center text-gray-400 italic">No listings found. Start by creating a new arrival.</div>
          )}
          {!loading && listings.map((listing: any) => (
            <div key={listing.id} className="flex items-center justify-between p-6 border-b border-borderGray last:border-0 hover:bg-gray-50 transition-colors">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-body overflow-hidden border border-borderGray flex items-center justify-center">
                  {listing.image ? (
                    <img src={listing.image} alt={listing.title} className="w-full h-full object-cover" />
                  ) : (
                    <span className="font-serif text-xs text-gray-400">No Img</span>
                  )}
                </div>
                <div>
                  <p className="font-serif text-lg">{listing.title}</p>
                  <p className="text-xs uppercase tracking-widest text-gray-400">
                    {listing.createdAt?.toDate ? `Added ${listing.createdAt.toDate().toLocaleDateString()}` : 'Date unknown'}
                  </p>
                </div>
              </div>
              <div className="px-3 py-1 border border-charcoal text-[10px] uppercase tracking-widest">
                {listing.price || 'Priceless'}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
