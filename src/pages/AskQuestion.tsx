import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Send, Image as ImageIcon, Tag, Info, Sparkles } from 'lucide-react';
import api from '../services/api';

const categories = [
  'Programming', 'Electronics', 'Science', 'Education', 
  'Gaming', 'Finance', 'Daily Life', 'Technology'
];

const AskQuestion: React.FC = () => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('');
  const [tags, setTags] = useState('');
  const [loading, setLoading] = useState(false);
  const [aiGenerating, setAiGenerating] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/questions', {
        title,
        content,
        category,
        tags: tags.split(',').map(t => t.trim()).filter(t => t)
      });

      // Trigger AI Answer Generation in background
      setAiGenerating(true);
      try {
        await api.post('/ai/generate-answer', {
          questionId: data.id,
          title,
          content
        });
      } catch (err) {
        console.error('AI generation failed', err);
      }

      navigate(`/questions/${data.id}`);
    } catch (error) {
      console.error('Failed to post question', error);
      alert('Failed to post question. Please try again.');
    } finally {
      setLoading(false);
      setAiGenerating(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-3xl shadow-xl border border-gray-100 p-8 space-y-8"
      >
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <h1 className="text-3xl font-bold text-gray-900">Ask a Question</h1>
            <p className="text-gray-500">Be specific and imagine you're asking a person</p>
          </div>
          <div className="hidden sm:flex items-center space-x-2 bg-indigo-50 text-indigo-600 px-4 py-2 rounded-xl text-sm font-bold">
            <Sparkles className="h-4 w-4" />
            <span>AI Assistant Enabled</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-700">Title</label>
            <input
              type="text"
              required
              className="block w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
              placeholder="e.g. How to implement real-time notifications in React?"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-700">Category</label>
              <select
                required
                className="block w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="">Select a category</option>
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-700">Tags (comma separated)</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Tag className="h-4 w-4 text-gray-400" />
                </div>
                <input
                  type="text"
                  className="block w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
                  placeholder="react, socket.io, web"
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-700">Content</label>
            <div className="relative">
              <textarea
                required
                rows={8}
                className="block w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all resize-none"
                placeholder="Describe your problem in detail..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
              />
              <div className="absolute bottom-3 right-3 flex space-x-2">
                <button type="button" className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-white rounded-lg transition-all">
                  <ImageIcon className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>

          <div className="bg-indigo-50 rounded-2xl p-4 flex items-start space-x-3">
            <Info className="h-5 w-5 text-indigo-600 mt-0.5" />
            <div className="text-sm text-indigo-800">
              <p className="font-bold">Pro Tip:</p>
              <p>Adding clear code snippets and error messages helps experts solve your problem faster!</p>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full flex items-center justify-center space-x-2 bg-indigo-600 text-white py-4 rounded-xl font-bold hover:bg-indigo-700 shadow-lg shadow-indigo-200 transition-all ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            {loading ? (
              <span>Posting...</span>
            ) : (
              <>
                <Send className="h-5 w-5" />
                <span>Post Question</span>
              </>
            )}
          </button>
        </form>
      </motion.div>
    </div>
  );
};

export default AskQuestion;
