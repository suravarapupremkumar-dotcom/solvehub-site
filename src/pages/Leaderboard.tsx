import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Award, TrendingUp, Zap, Star, Trophy } from 'lucide-react';
import api from '../services/api';
import { Link } from 'react-router-dom';

const Leaderboard: React.FC = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const { data } = await api.get('/users/leaderboard');
        setUsers(data);
      } catch (error) {
        console.error('Error fetching leaderboard:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchLeaderboard();
  }, []);

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="text-center space-y-4 mb-12">
        <div className="inline-block p-3 bg-amber-50 rounded-2xl text-amber-500 mb-4">
          <Trophy className="h-10 w-10" />
        </div>
        <h1 className="text-4xl font-bold text-gray-900">Community Leaderboard</h1>
        <p className="text-gray-500">Celebrating our top problem solvers and contributors.</p>
      </div>

      <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
        <div className="grid grid-cols-12 bg-gray-50 px-8 py-4 border-b border-gray-100 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
          <div className="col-span-1">Rank</div>
          <div className="col-span-7">User</div>
          <div className="col-span-2 text-center">Level</div>
          <div className="col-span-2 text-right">Points</div>
        </div>

        <div className="divide-y divide-gray-50">
          {loading ? (
            [1, 2, 3, 4, 5].map(i => (
              <div key={i} className="h-20 bg-white animate-pulse"></div>
            ))
          ) : (
            users.map((user: any, idx) => (
              <motion.div
                key={user.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="grid grid-cols-12 items-center px-8 py-6 hover:bg-indigo-50/30 transition-colors"
              >
                <div className="col-span-1">
                  <span className={`text-lg font-bold ${idx === 0 ? 'text-amber-500' : idx === 1 ? 'text-gray-400' : idx === 2 ? 'text-amber-700' : 'text-gray-300'}`}>
                    #{idx + 1}
                  </span>
                </div>
                <div className="col-span-7 flex items-center space-x-4">
                  <img 
                    src={user.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.name}`} 
                    className="h-10 w-10 rounded-full border-2 border-white shadow-sm" 
                    alt="" 
                  />
                  <div>
                    <Link to={`/profile/${user.id}`} className="font-bold text-gray-900 hover:text-indigo-600 transition-colors">
                      {user.name}
                    </Link>
                    <div className="flex items-center space-x-2 mt-0.5">
                      {idx === 0 && <span className="text-[10px] font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md uppercase">Top Solver</span>}
                      {idx < 3 && <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md uppercase">Elite</span>}
                    </div>
                  </div>
                </div>
                <div className="col-span-2 text-center">
                  <span className="text-sm font-bold text-gray-600">Lvl {user.level}</span>
                </div>
                <div className="col-span-2 text-right">
                  <span className="text-lg font-extrabold text-indigo-600">{user.points}</span>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center space-x-4">
          <div className="p-3 bg-indigo-50 rounded-xl text-indigo-600">
            <Zap className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase">Weekly Growth</p>
            <p className="text-xl font-bold text-gray-900">+12%</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center space-x-4">
          <div className="p-3 bg-green-50 rounded-xl text-green-600">
            <TrendingUp className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase">Active Solvers</p>
            <p className="text-xl font-bold text-gray-900">1,284</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center space-x-4">
          <div className="p-3 bg-amber-50 rounded-xl text-amber-600">
            <Award className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase">Total Solutions</p>
            <p className="text-xl font-bold text-gray-900">42,901</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Leaderboard;
