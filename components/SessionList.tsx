'use client';

import { Session } from '@/types/session';
import { formatDate } from '@/lib/utils';
import { motion } from 'framer-motion';
import { FileText, Trash2 } from 'lucide-react';
import { useState } from 'react';

interface SessionListProps {
  sessions: Session[];
  selectedSessionId: string | null;
  onSelectSession: (sessionId: string) => void;
  onDeleteSession: (sessionId: string) => void;
  onCreateNew: () => void;
}

export default function SessionList({
  sessions,
  selectedSessionId,
  onSelectSession,
  onDeleteSession,
  onCreateNew,
}: SessionListProps) {
  if (sessions.length === 0) {
    return (
      <div className="flex flex-col h-full">
        <div className="flex-1 flex items-center justify-center">
          <p className="text-sm text-gray-400">No summaries yet</p>
        </div>
        <div className="p-4 border-t border-gray-800/30">
          <button
            onClick={onCreateNew}
            className="w-full px-4 py-3 bg-purple-600/30 hover:bg-purple-600/40 backdrop-blur-sm border border-purple-500/30 rounded-xl text-white font-medium transition-colors"
          >
            New summary
          </button>
        </div>
      </div>
    );
  }

  const [hoveredId, setHoveredId] = useState<string | null>(null);

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto">
        {sessions.map((session, index) => (
          <motion.div
            key={session.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className={`group relative p-4 cursor-pointer transition-colors ${
              selectedSessionId === session.id
                ? 'bg-purple-900/30'
                : 'hover:bg-gray-800/30'
            }`}
            onClick={() => onSelectSession(session.id)}
            onMouseEnter={() => setHoveredId(session.id)}
            onMouseLeave={() => setHoveredId(null)}
          >
            <div className="flex items-center gap-2">
              <div className="flex-1 min-w-0">
                <p className="text-sm text-white truncate">
                  {session.url}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {hoveredId === session.id && (
                  <motion.button
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (confirm('Are you sure you want to delete this summary?')) {
                        onDeleteSession(session.id);
                      }
                    }}
                    className="p-1.5 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors"
                    aria-label="Delete session"
                  >
                    <Trash2 className="w-4 h-4" />
                  </motion.button>
                )}
                <svg className="w-4 h-4 text-gray-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
      <div className="p-4 border-t border-gray-800/30">
        <button
          onClick={onCreateNew}
          className="w-full px-4 py-3 bg-purple-600/30 hover:bg-purple-600/40 backdrop-blur-sm border border-purple-500/30 rounded-xl text-white font-medium transition-colors"
        >
          New summary
        </button>
      </div>
    </div>
  );
}
