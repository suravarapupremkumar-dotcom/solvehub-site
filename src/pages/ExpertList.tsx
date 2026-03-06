import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Star, Users, Clock, DollarSign, Search, Filter, MessageCircle } from 'lucide-react';
import api from '../services/api';
import { Link } from 'react-router-dom';

const ExpertList: React.FC = () => {
  const [experts, setExperts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('');

  useEffect(() => {
    const fetchExperts = async () => {
      setLoading(true);
      try {
        const { data } = await api.get('/experts', { params: { category } });
        setExperts(data);
      } catch (error) {
        console.error('Error fetching experts:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchExperts();
  }, [category]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="text-center space-y-4 mb-12">
        <h1 className="text-4xl font-bold text-gray-900">Expert Consultations</h1>
        <p className="text-gray-500 max-w-2xl mx-auto">
          Connect with verified experts for personalized 1-on-1 sessions to solve your most complex problems.
        </p>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        {/* Filters Sidebar */}
        <div className="w-full md:w-64 space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
            <h3 className="font-bold text-gray-900 flex items-center space-x-2">
              <Filter className="h-4 w-4" />
              <span>Filters</span>
            </h3>
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Category</label>
              <select 
                className="w-full p-2 bg-gray-50 border border-gray-100 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="">All Categories</option>
                <option value="Programming">Programming</option>
                <option value="Electronics">Electronics</option>
                <option value="Science">Science</option>
                <option value="Finance">Finance</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Price Range</label>
              <div className="flex items-center space-x-2">
                <input type="number" placeholder="Min" className="w-full p-2 bg-gray-50 border border-gray-100 rounded-lg text-sm" />
                <span className="text-gray-300">-</span>
                <input type="number" placeholder="Max" className="w-full p-2 bg-gray-50 border border-gray-100 rounded-lg text-sm" />
              </div>
            </div>
          </div>

          <div className="bg-indigo-600 p-6 rounded-2xl shadow-xl text-white space-y-4">
            <h3 className="font-bold">Are you an expert?</h3>
            <p className="text-sm text-indigo-100">Help others solve problems and earn money for your expertise.</p>
            <Link to="/apply-expert" className="block w-full text-center bg-white text-indigo-600 py-2 rounded-xl font-bold text-sm hover:bg-indigo-50 transition-colors">
              Apply Now
            </Link>
          </div>
        </div>

        {/* Experts Grid */}
        <div className="flex-1">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="h-64 bg-gray-100 animate-pulse rounded-2xl"></div>
              ))}
            </div>
          ) : experts.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {experts.map((expert: any) => (
                <motion.div
                  key={expert.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all group"
                >
                  <div className="flex items-start space-x-4">
                    <img 
                      src={expert.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${expert.name}`} 
                      className="h-16 w-16 rounded-2xl border-2 border-indigo-50 group-hover:scale-105 transition-transform" 
                      alt="" 
                    />
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h3 className="font-bold text-gray-900 group-hover:text-indigo-600 transition-colors">{expert.name}</h3>
                        <div className="flex items-center space-x-1 bg-amber-50 text-amber-600 px-2 py-1 rounded-lg text-xs font-bold">
                          <Star className="h-3 w-3 fill-current" />
                          <span>{expert.rating}</span>
                        </div>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">{expert.email}</p>
                      <div className="flex flex-wrap gap-1 mt-3">
                        {JSON.parse(expert.categories || '[]').map((cat: string) => (
                          <span key={cat} className="px-2 py-0.5 rounded-md bg-gray-50 text-gray-500 text-[10px] font-bold uppercase tracking-wider">
                            {cat}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <p className="text-sm text-gray-600 mt-4 line-clamp-2">
                    {expert.bio}
                  </p>

                  <div className="grid grid-cols-2 gap-4 mt-6 pt-6 border-t border-gray-50">
                    <div className="space-y-1">
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Hourly Rate</p>
                      <p className="text-lg font-bold text-gray-900">${expert.hourlyRate}/hr</p>
                    </div>
                    <div className="space-y-1 text-right">
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Sessions</p>
                      <p className="text-lg font-bold text-gray-900">{expert.reviewsCount}+</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 mt-6">
                    <button className="flex items-center justify-center space-x-2 bg-gray-50 text-gray-700 py-2 rounded-xl font-bold text-sm hover:bg-gray-100 transition-colors">
                      <MessageCircle className="h-4 w-4" />
                      <span>Chat</span>
                    </button>
                    <button className="flex items-center justify-center space-x-2 bg-indigo-600 text-white py-2 rounded-xl font-bold text-sm hover:bg-indigo-700 shadow-lg shadow-indigo-100 transition-colors">
                      <Clock className="h-4 w-4" />
                      <span>Book</span>
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-gray-200">
              <Users className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-gray-900">No experts found</h3>
              <p className="text-gray-500 mt-2">Try adjusting your filters</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ExpertList;
