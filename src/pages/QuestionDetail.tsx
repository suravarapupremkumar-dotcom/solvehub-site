import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ThumbsUp, ThumbsDown, CheckCircle, MessageSquare, Clock, Share2, Flag, Sparkles, Send } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { formatDistanceToNow } from 'date-fns';
import Markdown from 'react-markdown';

const QuestionDetail: React.FC = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [question, setQuestion] = useState<any>(null);
  const [answerContent, setAnswerContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const fetchQuestion = async () => {
    try {
      const { data } = await api.get(`/questions/${id}`);
      setQuestion(data);
    } catch (error) {
      console.error('Error fetching question:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuestion();
  }, [id]);

  const handleVote = async (type: 'up' | 'down', targetType: 'question' | 'answer', targetId: number) => {
    if (!user) return alert('Please login to vote');
    try {
      const endpoint = targetType === 'question' ? `/questions/${targetId}/vote` : `/answers/${targetId}/vote`;
      await api.post(endpoint, { type });
      fetchQuestion();
    } catch (error) {
      console.error('Vote failed', error);
    }
  };

  const handleAccept = async (answerId: number) => {
    try {
      await api.post(`/answers/${answerId}/accept`);
      fetchQuestion();
    } catch (error) {
      console.error('Accept failed', error);
    }
  };

  const handleSubmitAnswer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return alert('Please login to answer');
    setSubmitting(true);
    try {
      await api.post('/answers', {
        questionId: id,
        content: answerContent
      });
      setAnswerContent('');
      fetchQuestion();
    } catch (error) {
      console.error('Answer submission failed', error);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="max-w-5xl mx-auto px-4 py-20 text-center">Loading...</div>;
  if (!question) return <div className="max-w-5xl mx-auto px-4 py-20 text-center">Question not found</div>;

  return (
    <div className="max-w-5xl mx-auto px-4 py-12 space-y-8">
      {/* Question Section */}
      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 space-y-6">
        <div className="flex items-start justify-between">
          <div className="space-y-4 flex-1">
            <div className="flex items-center space-x-2">
              <span className="px-3 py-1 rounded-full bg-indigo-50 text-indigo-600 text-xs font-bold uppercase tracking-wider">
                {question.category}
              </span>
              <div className="flex items-center space-x-1 text-xs text-gray-400">
                <Clock className="h-3 w-3" />
                <span>Asked {formatDistanceToNow(new Date(question.created_at))} ago</span>
              </div>
            </div>
            <h1 className="text-3xl font-bold text-gray-900">{question.title}</h1>
            <div className="prose prose-indigo max-w-none text-gray-700 whitespace-pre-wrap">
              {question.content}
            </div>
            <div className="flex flex-wrap gap-2">
              {JSON.parse(question.tags || '[]').map((tag: string) => (
                <span key={tag} className="px-3 py-1 rounded-lg bg-gray-50 text-gray-500 text-xs font-medium">#{tag}</span>
              ))}
            </div>
          </div>
          
          <div className="flex flex-col items-center space-y-2 ml-8">
            <button 
              onClick={() => handleVote('up', 'question', question.id)}
              className="p-3 rounded-xl border border-gray-100 hover:bg-indigo-50 hover:text-indigo-600 transition-all"
            >
              <ThumbsUp className="h-6 w-6" />
            </button>
            <span className="text-xl font-bold text-gray-900">{question.upvotes - question.downvotes}</span>
            <button 
              onClick={() => handleVote('down', 'question', question.id)}
              className="p-3 rounded-xl border border-gray-100 hover:bg-red-50 hover:text-red-600 transition-all"
            >
              <ThumbsDown className="h-6 w-6" />
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between pt-6 border-t border-gray-50">
          <div className="flex items-center space-x-4">
            <button className="flex items-center space-x-2 text-sm text-gray-500 hover:text-indigo-600">
              <Share2 className="h-4 w-4" />
              <span>Share</span>
            </button>
            <button className="flex items-center space-x-2 text-sm text-gray-500 hover:text-red-600">
              <Flag className="h-4 w-4" />
              <span>Report</span>
            </button>
          </div>
          <div className="flex items-center space-x-3">
            <div className="text-right">
              <p className="text-sm font-bold text-gray-900">{question.authorName}</p>
              <p className="text-xs text-gray-500">Contributor</p>
            </div>
            <img 
              src={question.authorAvatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${question.authorName}`} 
              className="h-10 w-10 rounded-full border-2 border-indigo-100" 
              alt="" 
            />
          </div>
        </div>
      </div>

      {/* Answers Section */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">{question.answers.length} Answers</h2>
        </div>

        <div className="space-y-6">
          {question.answers.map((answer: any) => (
            <motion.div
              key={answer.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`bg-white rounded-3xl shadow-sm border p-8 space-y-6 ${answer.id === question.bestAnswerId ? 'border-green-200 ring-4 ring-green-50' : 'border-gray-100'}`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1 space-y-4">
                  {answer.isAI === 1 && (
                    <div className="inline-flex items-center space-x-2 bg-indigo-600 text-white px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest">
                      <Sparkles className="h-3 w-3" />
                      <span>AI Answer</span>
                    </div>
                  )}
                  {answer.id === question.bestAnswerId && (
                    <div className="inline-flex items-center space-x-2 bg-green-600 text-white px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest">
                      <CheckCircle className="h-3 w-3" />
                      <span>Best Answer</span>
                    </div>
                  )}
                  <div className="prose prose-indigo max-w-none text-gray-700">
                    <Markdown>{answer.content}</Markdown>
                  </div>
                </div>

                <div className="flex flex-col items-center space-y-2 ml-8">
                  <button 
                    onClick={() => handleVote('up', 'answer', answer.id)}
                    className="p-2 rounded-lg border border-gray-100 hover:bg-indigo-50 hover:text-indigo-600 transition-all"
                  >
                    <ThumbsUp className="h-4 w-4" />
                  </button>
                  <span className="text-sm font-bold text-gray-900">{answer.upvotes - answer.downvotes}</span>
                  <button 
                    onClick={() => handleVote('down', 'answer', answer.id)}
                    className="p-2 rounded-lg border border-gray-100 hover:bg-red-50 hover:text-red-600 transition-all"
                  >
                    <ThumbsDown className="h-4 w-4" />
                  </button>
                  
                  {user?.id === question.authorId && !question.bestAnswerId && (
                    <button 
                      onClick={() => handleAccept(answer.id)}
                      className="mt-4 p-2 rounded-full bg-gray-50 text-gray-400 hover:bg-green-50 hover:text-green-600 transition-all"
                      title="Accept as best answer"
                    >
                      <CheckCircle className="h-6 w-6" />
                    </button>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between pt-6 border-t border-gray-50">
                <div className="flex items-center space-x-4">
                  <button className="text-xs text-gray-400 hover:text-indigo-600 font-bold">Comment</button>
                  <span className="text-xs text-gray-300">|</span>
                  <span className="text-xs text-gray-400">Answered {formatDistanceToNow(new Date(answer.created_at))} ago</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="text-right">
                    <p className="text-xs font-bold text-gray-900">{answer.authorName}</p>
                  </div>
                  <img 
                    src={answer.authorAvatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${answer.authorName}`} 
                    className="h-8 w-8 rounded-full border border-gray-100" 
                    alt="" 
                  />
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Post Answer Section */}
      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 space-y-6">
        <h3 className="text-xl font-bold text-gray-900">Your Answer</h3>
        <form onSubmit={handleSubmitAnswer} className="space-y-4">
          <textarea
            rows={6}
            className="block w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all resize-none"
            placeholder="Write your solution here..."
            value={answerContent}
            onChange={(e) => setAnswerContent(e.target.value)}
          />
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submitting || !answerContent.trim()}
              className={`flex items-center space-x-2 bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-indigo-700 shadow-lg shadow-indigo-200 transition-all ${submitting || !answerContent.trim() ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              <Send className="h-5 w-5" />
              <span>{submitting ? 'Posting...' : 'Post Answer'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default QuestionDetail;
