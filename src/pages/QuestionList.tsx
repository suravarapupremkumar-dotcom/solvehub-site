import React, { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { MessageSquare, ThumbsUp, Clock, Filter, Search } from 'lucide-react';
import api from '../services/api';
import { formatDistanceToNow } from 'date-fns';

const QuestionList: React.FC = () => {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const category = queryParams.get('category');
  const search = queryParams.get('search');

  useEffect(() => {
    const fetchQuestions = async () => {
      setLoading(true);
      try {
        const { data } = await api.get('/questions', {
          params: { category, search }
        });
        setQuestions(data);
      } catch (error) {
        console.error('Error fetching questions:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchQuestions();
  }, [category, search]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            {search ? `Search results for "${search}"` : category ? `${category} Questions` : 'All Questions'}
          </h1>
          <p className="text-gray-500 mt-1">{questions.length} questions found</p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <select className="pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
              <option>Newest</option>
              <option>Most Voted</option>
              <option>Unanswered</option>
            </select>
          </div>
          <Link to="/ask" className="bg-indigo-600 text-white px-6 py-2 rounded-xl text-sm font-bold hover:bg-indigo-700 transition-all">
            Ask Question
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-6">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-48 bg-gray-100 animate-pulse rounded-2xl"></div>
          ))}
        </div>
      ) : questions.length > 0 ? (
        <div className="grid grid-cols-1 gap-6">
          {questions.map((q: any) => (
            <motion.div
              key={q.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all"
            >
              <div className="flex items-start gap-6">
                <div className="hidden sm:flex flex-col items-center space-y-4 pt-1">
                  <div className="text-center">
                    <p className="text-lg font-bold text-gray-900">{q.upvotes - q.downvotes}</p>
                    <p className="text-xs text-gray-500 uppercase font-bold">Votes</p>
                  </div>
                  <div className={`text-center p-2 rounded-xl ${q.answersCount > 0 ? 'bg-indigo-50 text-indigo-600' : 'border border-gray-100 text-gray-400'}`}>
                    <p className="text-lg font-bold">{q.answersCount}</p>
                    <p className="text-xs uppercase font-bold">Answers</p>
                  </div>
                </div>

                <div className="flex-1 space-y-3">
                  <div className="flex items-center space-x-2">
                    <span className="px-2 py-0.5 rounded-lg bg-indigo-50 text-indigo-600 text-[10px] font-bold uppercase tracking-wider">
                      {q.category}
                    </span>
                    {q.bestAnswerId && (
                      <span className="px-2 py-0.5 rounded-lg bg-green-50 text-green-600 text-[10px] font-bold uppercase tracking-wider">
                        Solved
                      </span>
                    )}
                  </div>
                  <Link to={`/questions/${q.id}`} className="block">
                    <h2 className="text-xl font-bold text-gray-900 hover:text-indigo-600 transition-colors">
                      {q.title}
                    </h2>
                  </Link>
                  <p className="text-gray-500 line-clamp-2 text-sm">
                    {q.content}
                  </p>
                  
                  <div className="flex flex-wrap gap-2">
                    {JSON.parse(q.tags || '[]').map((tag: string) => (
                      <span key={tag} className="text-xs text-gray-400 hover:text-indigo-600 cursor-pointer">#{tag}</span>
                    ))}
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-gray-50">
                    <div className="flex items-center space-x-4 sm:hidden">
                      <div className="flex items-center space-x-1 text-xs text-gray-500">
                        <ThumbsUp className="h-3 w-3" />
                        <span>{q.upvotes}</span>
                      </div>
                      <div className="flex items-center space-x-1 text-xs text-gray-500">
                        <MessageSquare className="h-3 w-3" />
                        <span>{q.answersCount}</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-3 ml-auto">
                      <div className="text-right">
                        <p className="text-xs font-bold text-gray-900">{q.authorName}</p>
                        <div className="flex items-center space-x-1 text-[10px] text-gray-400">
                          <Clock className="h-3 w-3" />
                          <span>{formatDistanceToNow(new Date(q.created_at))} ago</span>
                        </div>
                      </div>
                      <img 
                        src={q.authorAvatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${q.authorName}`} 
                        className="h-8 w-8 rounded-full border border-gray-100" 
                        alt="" 
                      />
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-gray-200">
          <Search className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-900">No questions found</h3>
          <p className="text-gray-500 mt-2">Try adjusting your search or category filters</p>
          <Link to="/ask" className="inline-block mt-6 text-indigo-600 font-bold hover:underline">
            Ask a new question
          </Link>
        </div>
      )}
    </div>
  );
};

export default QuestionList;
