import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Search, Mic, TrendingUp, Award, Users, Zap, BookOpen, Code, Cpu, FlaskConical, Gamepad2, Landmark, HeartHandshake } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';

const categories = [
  { name: 'Programming', icon: Code, color: 'text-blue-600', bg: 'bg-blue-50' },
  { name: 'Electronics', icon: Cpu, color: 'text-purple-600', bg: 'bg-purple-50' },
  { name: 'Science', icon: FlaskConical, color: 'text-green-600', bg: 'bg-green-50' },
  { name: 'Education', icon: BookOpen, color: 'text-indigo-600', bg: 'bg-indigo-50' },
  { name: 'Gaming', icon: Gamepad2, color: 'text-red-600', bg: 'bg-red-50' },
  { name: 'Finance', icon: Landmark, color: 'text-amber-600', bg: 'bg-amber-50' },
  { name: 'Daily Life', icon: HeartHandshake, color: 'text-pink-600', bg: 'bg-pink-50' },
  { name: 'Technology', icon: Zap, color: 'text-cyan-600', bg: 'bg-cyan-50' },
];

const Home: React.FC = () => {
  const [trending, setTrending] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [qRes, lRes] = await Promise.all([
          api.get('/questions?limit=5'),
          api.get('/users/leaderboard')
        ]);
        setTrending(qRes.data);
        setLeaderboard(lRes.data);
      } catch (error) {
        console.error('Error fetching home data:', error);
      }
    };
    fetchData();
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/questions?search=${encodeURIComponent(searchQuery)}`);
    }
  };

  return (
    <div className="space-y-12 pb-20">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-b from-indigo-50 to-white pt-20 pb-32 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center space-y-8"
          >
            <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-gray-900">
              Have a problem? <br />
              <span className="text-indigo-600">Solve it here.</span>
            </h1>
            <p className="max-w-2xl mx-auto text-xl text-gray-600">
              Join the world's most helpful community. Get AI-powered answers, expert consultations, and collaborate in real-time.
            </p>

            <form onSubmit={handleSearch} className="max-w-3xl mx-auto relative group">
              <div className="absolute inset-y-0 left-0 pl-6 flex items-center pointer-events-none">
                <Search className="h-6 w-6 text-gray-400 group-focus-within:text-indigo-500 transition-colors" />
              </div>
              <input
                type="text"
                className="block w-full pl-16 pr-24 py-5 bg-white border-2 border-gray-100 rounded-2xl shadow-xl text-lg focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all"
                placeholder="What are you trying to solve?"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <div className="absolute inset-y-0 right-0 pr-4 flex items-center space-x-2">
                <button 
                  type="button"
                  onClick={() => navigate('/voice-search')}
                  className="p-3 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all"
                >
                  <Mic className="h-6 w-6" />
                </button>
                <button 
                  type="submit"
                  className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-indigo-700 shadow-lg shadow-indigo-200 transition-all"
                >
                  Search
                </button>
              </div>
            </form>

            <div className="flex flex-wrap justify-center gap-4 pt-4">
              <Link to="/ask" className="flex items-center space-x-2 px-6 py-3 bg-white border border-gray-200 rounded-xl font-medium text-gray-700 hover:border-indigo-500 hover:text-indigo-600 transition-all shadow-sm">
                <Zap className="h-5 w-5 text-amber-500" />
                <span>Ask Question</span>
              </Link>
              <Link to="/experts" className="flex items-center space-x-2 px-6 py-3 bg-white border border-gray-200 rounded-xl font-medium text-gray-700 hover:border-indigo-500 hover:text-indigo-600 transition-all shadow-sm">
                <Users className="h-5 w-5 text-indigo-500" />
                <span>Find Experts</span>
              </Link>
            </div>
          </motion.div>
        </div>
        
        {/* Decorative elements */}
        <div className="absolute top-0 left-0 w-full h-full pointer-events-none overflow-hidden">
          <div className="absolute -top-24 -left-24 w-96 h-96 bg-indigo-100 rounded-full blur-3xl opacity-50"></div>
          <div className="absolute top-1/2 -right-24 w-96 h-96 bg-violet-100 rounded-full blur-3xl opacity-50"></div>
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold text-gray-900">Popular Categories</h2>
          <Link to="/categories" className="text-indigo-600 font-medium hover:underline">View all</Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
          {categories.map((cat) => (
            <Link 
              key={cat.name}
              to={`/questions?category=${cat.name}`}
              className="flex flex-col items-center p-6 bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md hover:border-indigo-200 transition-all group"
            >
              <div className={`p-4 rounded-xl ${cat.bg} ${cat.color} group-hover:scale-110 transition-transform`}>
                <cat.icon className="h-6 w-6" />
              </div>
              <span className="mt-4 text-sm font-semibold text-gray-700">{cat.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Main Content Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Trending Questions */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center space-x-2 mb-2">
              <TrendingUp className="h-6 w-6 text-indigo-600" />
              <h2 className="text-2xl font-bold text-gray-900">Trending Questions</h2>
            </div>
            <div className="space-y-4">
              {trending.map((q: any) => (
                <Link 
                  key={q.id} 
                  to={`/questions/${q.id}`}
                  className="block p-6 bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md hover:border-indigo-100 transition-all"
                >
                  <div className="flex items-start justify-between">
                    <div className="space-y-2">
                      <span className="inline-block px-3 py-1 rounded-full bg-indigo-50 text-indigo-600 text-xs font-bold uppercase tracking-wider">
                        {q.category}
                      </span>
                      <h3 className="text-xl font-bold text-gray-900 hover:text-indigo-600 transition-colors">
                        {q.title}
                      </h3>
                      <p className="text-gray-500 line-clamp-2 text-sm">
                        {q.content}
                      </p>
                    </div>
                  </div>
                  <div className="mt-6 flex items-center justify-between text-sm text-gray-500">
                    <div className="flex items-center space-x-4">
                      <div className="flex items-center space-x-1">
                        <Users className="h-4 w-4" />
                        <span>{q.answersCount} answers</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Award className="h-4 w-4" />
                        <span>{q.upvotes} votes</span>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <img 
                        src={q.authorAvatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${q.authorName}`} 
                        className="h-6 w-6 rounded-full" 
                        alt="" 
                      />
                      <span className="font-medium text-gray-700">{q.authorName}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-8">
            {/* Leaderboard Preview */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-gray-900">Top Contributors</h3>
                <Award className="h-5 w-5 text-amber-500" />
              </div>
              <div className="space-y-4">
                {leaderboard.map((user: any, idx) => (
                  <div key={user.id} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <span className={`w-6 text-sm font-bold ${idx === 0 ? 'text-amber-500' : idx === 1 ? 'text-gray-400' : idx === 2 ? 'text-amber-700' : 'text-gray-300'}`}>
                        #{idx + 1}
                      </span>
                      <img 
                        src={user.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.name}`} 
                        className="h-8 w-8 rounded-full" 
                        alt="" 
                      />
                      <span className="text-sm font-semibold text-gray-700">{user.name}</span>
                    </div>
                    <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded-lg">
                      {user.points} pts
                    </span>
                  </div>
                ))}
              </div>
              <Link to="/leaderboard" className="block w-full text-center mt-6 text-sm font-bold text-indigo-600 hover:underline">
                View full leaderboard
              </Link>
            </div>

            {/* Daily Challenge */}
            <div className="bg-indigo-600 rounded-2xl shadow-xl p-6 text-white overflow-hidden relative">
              <div className="relative z-10 space-y-4">
                <div className="flex items-center space-x-2">
                  <Zap className="h-5 w-5 text-amber-400" />
                  <span className="text-xs font-bold uppercase tracking-wider">Daily Challenge</span>
                </div>
                <h3 className="text-xl font-bold">The Logic Puzzle</h3>
                <p className="text-indigo-100 text-sm">
                  Solve today's logic puzzle and earn double points!
                </p>
                <button className="w-full bg-white text-indigo-600 py-2 rounded-xl font-bold hover:bg-indigo-50 transition-colors">
                  Play Now
                </button>
              </div>
              <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-indigo-500 rounded-full opacity-50"></div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
