import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Bell, User, LogOut, Menu, X, PlusCircle, Mic } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'motion/react';

const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-gray-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex-shrink-0 flex items-center">
              <span className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
                SolveHub
              </span>
            </Link>
            
            <div className="hidden md:ml-8 md:flex md:space-x-8">
              <Link to="/questions" className="text-gray-600 hover:text-indigo-600 px-3 py-2 text-sm font-medium">Questions</Link>
              <Link to="/experts" className="text-gray-600 hover:text-indigo-600 px-3 py-2 text-sm font-medium">Experts</Link>
              <Link to="/leaderboard" className="text-gray-600 hover:text-indigo-600 px-3 py-2 text-sm font-medium">Leaderboard</Link>
            </div>
          </div>

          <div className="hidden md:flex flex-1 items-center justify-center px-8">
            <form onSubmit={handleSearch} className="w-full max-w-lg relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-4 w-4 text-gray-400" />
              </div>
              <input
                type="text"
                className="block w-full pl-10 pr-10 py-2 border border-gray-200 rounded-full bg-gray-50 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
                placeholder="Search for solutions..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <button 
                type="button"
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-indigo-600"
                onClick={() => navigate('/voice-search')}
              >
                <Mic className="h-4 w-4" />
              </button>
            </form>
          </div>

          <div className="flex items-center space-x-4">
            {user ? (
              <>
                <Link to="/ask" className="hidden sm:flex items-center space-x-1 bg-indigo-600 text-white px-4 py-2 rounded-full text-sm font-medium hover:bg-indigo-700 transition-colors">
                  <PlusCircle className="h-4 w-4" />
                  <span>Ask Question</span>
                </Link>
                
                <button className="p-2 text-gray-400 hover:text-indigo-600 relative">
                  <Bell className="h-6 w-6" />
                  <span className="absolute top-2 right-2 block h-2 w-2 rounded-full bg-red-500 ring-2 ring-white"></span>
                </button>

                <div className="relative group">
                  <button className="flex items-center space-x-2 focus:outline-none">
                    <img
                      className="h-8 w-8 rounded-full border border-gray-200"
                      src={user.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.name}`}
                      alt={user.name}
                    />
                  </button>
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-100 py-1 hidden group-hover:block">
                    <div className="px-4 py-2 border-b border-gray-50">
                      <p className="text-sm font-medium text-gray-900">{user.name}</p>
                      <p className="text-xs text-gray-500 truncate">{user.email}</p>
                    </div>
                    <Link to={`/profile/${user.id}`} className="block px-4 py-2 text-sm text-gray-700 hover:bg-indigo-50">Profile</Link>
                    <Link to="/settings" className="block px-4 py-2 text-sm text-gray-700 hover:bg-indigo-50">Settings</Link>
                    <button
                      onClick={() => logout()}
                      className="w-full text-left block px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                    >
                      Sign out
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex items-center space-x-2">
                <Link to="/login" className="text-gray-600 hover:text-indigo-600 px-4 py-2 text-sm font-medium">Log in</Link>
                <Link to="/signup" className="bg-indigo-600 text-white px-4 py-2 rounded-full text-sm font-medium hover:bg-indigo-700 transition-colors">Sign up</Link>
              </div>
            )}
            
            <div className="md:hidden flex items-center">
              <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="p-2 text-gray-400 hover:text-indigo-600">
                {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white border-t border-gray-100 overflow-hidden"
          >
            <div className="px-2 pt-2 pb-3 space-y-1">
              <Link to="/questions" className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:bg-indigo-50">Questions</Link>
              <Link to="/experts" className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:bg-indigo-50">Experts</Link>
              <Link to="/leaderboard" className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:bg-indigo-50">Leaderboard</Link>
              {user && <Link to="/ask" className="block px-3 py-2 rounded-md text-base font-medium text-indigo-600 hover:bg-indigo-50">Ask Question</Link>}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
