'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Loader2, Link2 } from 'lucide-react';
import { isValidUrl, normalizeUrl } from '@/lib/utils';

interface CreateSessionFormProps {
  onCreateSession: (url: string) => Promise<void>;
  isCreating: boolean;
}

export default function CreateSessionForm({
  onCreateSession,
  isCreating,
}: CreateSessionFormProps) {
  const [url, setUrl] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!url.trim()) {
      setError('Please enter a URL');
      return;
    }

    if (!isValidUrl(url.trim())) {
      setError('Please enter a valid URL (must start with http:// or https://)');
      return;
    }

    try {
      const normalizedUrl = normalizeUrl(url.trim());
      await onCreateSession(normalizedUrl);
      setUrl('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create session');
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <h1 className="text-3xl font-bold text-white mb-4">
          Let's get to it
        </h1>
        <p className="text-gray-400 mb-10 text-base">
          Paste a URL to summarize and understand any content instantly
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex gap-3">
            <div className="flex-1 relative">
              <Link2 className="absolute left-4 top-1/2 transform -translate-y-1/2 w-4 h-4 text-white/60 z-10" />
              <input
                id="url"
                type="text"
                value={url}
                onChange={(e) => {
                  setUrl(e.target.value);
                  setError(null);
                }}
                placeholder="https://example.com"
                disabled={isCreating}
                className="w-full pl-11 pr-4 py-3 bg-purple-900/30 backdrop-blur-sm border border-purple-700/30 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 disabled:opacity-50 disabled:cursor-not-allowed transition-all text-base shadow-lg"
              />
            </div>
            <motion.button
              type="submit"
              disabled={isCreating || !url.trim()}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2 text-base shadow-lg"
            >
              {isCreating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Summarizing...</span>
                </>
              ) : (
                <span>Summarize</span>
              )}
            </motion.button>
          </div>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`mt-4 p-4 rounded-lg text-sm ${
                error.includes('quota') || error.includes('billing') || error.includes('Payment required')
                  ? 'bg-yellow-900/20 border border-yellow-700/50 text-yellow-300'
                  : 'bg-red-900/20 border border-red-700/50 text-red-300'
              }`}
            >
              <p>{error}</p>
              {(error.includes('quota') || error.includes('billing')) && (
                <p className="mt-2 text-xs">
                  <a
                    href="https://platform.openai.com/account/billing"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline hover:no-underline"
                  >
                    Check your OpenAI billing and usage →
                  </a>
                </p>
              )}
            </motion.div>
          )}
        </form>
      </motion.div>
    </div>
  );
}
