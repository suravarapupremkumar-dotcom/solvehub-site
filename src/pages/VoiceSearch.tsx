import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Mic, MicOff, Search, X, Volume2 } from 'lucide-react';

const VoiceSearch: React.FC = () => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onresult = (event: any) => {
        const current = event.resultIndex;
        const result = event.results[current][0].transcript;
        setTranscript(result);
        
        if (event.results[current].isFinal) {
          setTimeout(() => {
            navigate(`/questions?search=${encodeURIComponent(result)}`);
          }, 1500);
        }
      };

      recognitionRef.current.onerror = (event: any) => {
        setError('Speech recognition error: ' + event.error);
        setIsListening(false);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    } else {
      setError('Speech recognition not supported in this browser.');
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, [navigate]);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      setTranscript('');
      setError('');
      recognitionRef.current.start();
      setIsListening(true);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-indigo-600 flex items-center justify-center p-4">
      <button 
        onClick={() => navigate(-1)}
        className="absolute top-8 right-8 text-white/60 hover:text-white p-2 rounded-full hover:bg-white/10 transition-all"
      >
        <X className="h-8 w-8" />
      </button>

      <div className="max-w-2xl w-full text-center space-y-12">
        <div className="space-y-4">
          <h1 className="text-4xl md:text-6xl font-bold text-white">
            {isListening ? 'Listening...' : 'Voice Search'}
          </h1>
          <p className="text-indigo-100 text-xl">
            Ask your question out loud
          </p>
        </div>

        <div className="relative flex justify-center">
          <AnimatePresence>
            {isListening && (
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.1, 0.3] }}
                transition={{ repeat: Infinity, duration: 2 }}
                className="absolute inset-0 bg-white rounded-full blur-3xl"
              />
            )}
          </AnimatePresence>
          
          <button
            onClick={toggleListening}
            className={`relative z-10 p-12 rounded-full shadow-2xl transition-all ${isListening ? 'bg-white text-indigo-600' : 'bg-indigo-500 text-white hover:bg-indigo-400'}`}
          >
            {isListening ? <Mic className="h-16 w-16" /> : <MicOff className="h-16 w-16" />}
          </button>
        </div>

        <div className="min-h-[100px] flex items-center justify-center">
          {transcript ? (
            <motion.p 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-3xl font-medium text-white italic"
            >
              "{transcript}"
            </motion.p>
          ) : error ? (
            <p className="text-red-200 font-medium">{error}</p>
          ) : (
            <div className="flex items-center space-x-2 text-indigo-200">
              <Volume2 className="h-5 w-5" />
              <span>Tap the microphone to start</span>
            </div>
          )}
        </div>

        {transcript && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center justify-center space-x-2 text-white/60"
          >
            <div className="w-2 h-2 bg-white rounded-full animate-bounce" style={{ animationDelay: '0s' }}></div>
            <div className="w-2 h-2 bg-white rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
            <div className="w-2 h-2 bg-white rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
            <span className="ml-2 text-sm font-bold uppercase tracking-widest">Searching...</span>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default VoiceSearch;
