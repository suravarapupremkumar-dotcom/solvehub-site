import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { Award, BookOpen, MessageSquare, Star, Calendar, Settings, MapPin, Link as LinkIcon } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { format } from 'date-fns';

const Profile: React.FC = () => {
  const { id } = useParams();
  const { user: currentUser } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('questions');

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const { data } = await api.get(`/users/${id}/profile`);
        setProfile(data);
      } catch (error) {
        console.error('Error fetching profile:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [id]);

  if (loading) return <div className="text-center py-20">Loading...</div>;
  if (!profile) return <div className="text-center py-20">User not found</div>;

  const isOwnProfile = currentUser?.id === profile.id;

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Profile Sidebar */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 text-center space-y-6">
            <div className="relative inline-block">
              <img 
                src={profile.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${profile.name}`} 
                className="h-32 w-32 rounded-3xl border-4 border-indigo-50 shadow-lg mx-auto" 
                alt="" 
              />
              <div className="absolute -bottom-2 -right-2 bg-indigo-600 text-white p-2 rounded-xl shadow-lg">
                <Award className="h-5 w-5" />
              </div>
            </div>
            
            <div className="space-y-1">
              <h2 className="text-2xl font-bold text-gray-900">{profile.name}</h2>
              <p className="text-sm text-gray-500 font-medium uppercase tracking-widest">{profile.role}</p>
            </div>

            <div className="grid grid-cols-2 gap-4 py-6 border-y border-gray-50">
              <div className="space-y-1">
                <p className="text-xl font-bold text-indigo-600">{profile.points}</p>
                <p className="text-[10px] font-bold text-gray-400 uppercase">Points</p>
              </div>
              <div className="space-y-1">
                <p className="text-xl font-bold text-indigo-600">{profile.level}</p>
                <p className="text-[10px] font-bold text-gray-400 uppercase">Level</p>
              </div>
            </div>

            <div className="space-y-4 text-left">
              <div className="flex items-center space-x-3 text-sm text-gray-600">
                <Calendar className="h-4 w-4 text-gray-400" />
                <span>Joined {format(new Date(profile.created_at), 'MMMM yyyy')}</span>
              </div>
              <div className="flex items-center space-x-3 text-sm text-gray-600">
                <MapPin className="h-4 w-4 text-gray-400" />
                <span>San Francisco, CA</span>
              </div>
            </div>

            {isOwnProfile && (
              <button className="w-full flex items-center justify-center space-x-2 bg-gray-50 text-gray-700 py-3 rounded-xl font-bold text-sm hover:bg-gray-100 transition-colors">
                <Settings className="h-4 w-4" />
                <span>Edit Profile</span>
              </button>
            )}
          </div>

          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8">
            <h3 className="font-bold text-gray-900 mb-6">Badges</h3>
            <div className="flex flex-wrap gap-3">
              {profile.badges.length > 0 ? profile.badges.map((badge: any) => (
                <div key={badge.id} className="p-3 bg-indigo-50 rounded-2xl text-indigo-600" title={badge.name}>
                  <Award className="h-6 w-6" />
                </div>
              )) : (
                <p className="text-sm text-gray-400 italic">No badges earned yet</p>
              )}
            </div>
          </div>
        </div>

        {/* Profile Main Content */}
        <div className="lg:col-span-3 space-y-8">
          {/* Tabs */}
          <div className="flex space-x-8 border-b border-gray-100">
            {['questions', 'answers', 'activity'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`pb-4 text-sm font-bold uppercase tracking-widest transition-all relative ${activeTab === tab ? 'text-indigo-600' : 'text-gray-400 hover:text-gray-600'}`}
              >
                {tab}
                {activeTab === tab && (
                  <motion.div layoutId="tab-underline" className="absolute bottom-0 left-0 right-0 h-1 bg-indigo-600 rounded-full" />
                )}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <div className="space-y-6">
            {activeTab === 'questions' && (
              <div className="space-y-4">
                {profile.questions.map((q: any) => (
                  <div key={q.id} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest bg-indigo-50 px-2 py-1 rounded-lg">
                        {q.category}
                      </span>
                      <span className="text-xs text-gray-400">{format(new Date(q.created_at), 'MMM d, yyyy')}</span>
                    </div>
                    <h4 className="text-lg font-bold text-gray-900 mb-2">{q.title}</h4>
                    <div className="flex items-center space-x-4 text-sm text-gray-500">
                      <div className="flex items-center space-x-1">
                        <Star className="h-4 w-4" />
                        <span>{q.upvotes} votes</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <MessageSquare className="h-4 w-4" />
                        <span>{q.answersCount || 0} answers</span>
                      </div>
                    </div>
                  </div>
                ))}
                {profile.questions.length === 0 && (
                  <div className="text-center py-20 bg-gray-50 rounded-3xl border border-dashed border-gray-200">
                    <BookOpen className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500">No questions posted yet</p>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'answers' && (
              <div className="space-y-4">
                {profile.answers.map((a: any) => (
                  <div key={a.id} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-bold text-green-600 uppercase tracking-widest bg-green-50 px-2 py-1 rounded-lg">
                        Answer
                      </span>
                      <span className="text-xs text-gray-400">{format(new Date(a.created_at), 'MMM d, yyyy')}</span>
                    </div>
                    <p className="text-gray-700 line-clamp-3 mb-4">{a.content}</p>
                    <div className="flex items-center space-x-4 text-sm text-gray-500">
                      <div className="flex items-center space-x-1">
                        <Star className="h-4 w-4" />
                        <span>{a.upvotes} votes</span>
                      </div>
                    </div>
                  </div>
                ))}
                {profile.answers.length === 0 && (
                  <div className="text-center py-20 bg-gray-50 rounded-3xl border border-dashed border-gray-200">
                    <MessageSquare className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500">No answers posted yet</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
