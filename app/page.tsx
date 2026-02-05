'use client';

import { useState, useEffect } from 'react';
import { Session } from '@/types/session';
import SessionList from '@/components/SessionList';
import CreateSessionForm from '@/components/CreateSessionForm';
import SessionView from '@/components/SessionView';
import { motion, AnimatePresence } from 'framer-motion';
import { FileText, Plus, Loader2, Download, Trash2 } from 'lucide-react';

export default function Home() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [creatingUrl, setCreatingUrl] = useState<string>('');

  // Fetch sessions on mount
  useEffect(() => {
    fetchSessions();
  }, []);

  const fetchSessions = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/sessions');
      if (!response.ok) {
        throw new Error('Failed to fetch sessions');
      }
      const data = await response.json();
      setSessions(data.sessions);
      
      // Auto-select first session if available and none selected
      if (data.sessions.length > 0 && !selectedSessionId) {
        setSelectedSessionId(data.sessions[0].id);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load sessions');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateSession = async (url: string) => {
    try {
      setIsCreating(true);
      setError(null);
      setCreatingUrl(url);
      
      const response = await fetch('/api/sessions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ url }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create session');
      }

      const data = await response.json();
      
      // Add new session to list and select it
      setSessions((prev) => [data.session, ...prev]);
      setSelectedSessionId(data.session.id);
      setCreatingUrl('');
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create session';
      setError(errorMessage);
      throw err;
    } finally {
      setIsCreating(false);
    }
  };

  const handleDeleteSession = async (sessionId: string) => {
    try {
      const response = await fetch(`/api/sessions/${sessionId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete session');
      }

      // Remove from list
      setSessions((prev) => prev.filter((s) => s.id !== sessionId));
      
      // Clear selection if deleted session was selected
      if (selectedSessionId === sessionId) {
        const remaining = sessions.filter((s) => s.id !== sessionId);
        setSelectedSessionId(remaining.length > 0 ? remaining[0].id : null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete session');
    }
  };

  const selectedSession = sessions.find((s) => s.id === selectedSessionId);

  return (
    <div className="flex h-screen w-screen rounded-lg overflow-hidden">
      {/* Sidebar */}
      <motion.div 
        className={`border-r border-gray-700/50 flex flex-col transition-all duration-300 overflow-hidden ${
          sidebarCollapsed ? 'w-0' : 'w-1/4'
        }`}
        style={{
          background: 'transparent',
          borderRightWidth: '1px'
        }}
        animate={{ width: sidebarCollapsed ? 0 : '25%' }}
      >
        <div className="flex items-center justify-end p-3 border-b border-gray-800/30">
          <button
            onClick={() => setSidebarCollapsed(true)}
            className="p-1.5 text-white/70 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
            aria-label="Hide sidebar"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="flex-1 overflow-hidden">
          {isLoading ? (
            <div className="flex items-center justify-center h-full">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500"></div>
            </div>
          ) : (
            <SessionList
              sessions={sessions}
              selectedSessionId={selectedSessionId}
              onSelectSession={setSelectedSessionId}
              onDeleteSession={handleDeleteSession}
              onCreateNew={() => setSelectedSessionId(null)}
            />
          )}
        </div>
      </motion.div>

      {/* Show button to expand sidebar when collapsed */}
      {sidebarCollapsed && (
        <button
          onClick={() => setSidebarCollapsed(false)}
          className="absolute left-4 top-4 p-2 bg-purple-600/30 hover:bg-purple-600/40 backdrop-blur-md border border-purple-500/30 rounded-lg text-white transition-colors z-10"
          aria-label="Show sidebar"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      )}

      {/* Main Content */}
      <div className="flex-1 overflow-hidden flex flex-col">
        <div className="flex-1 overflow-y-auto flex items-center justify-center p-8 relative">
          <AnimatePresence mode="wait">
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="absolute top-8 left-1/2 transform -translate-x-1/2 z-50 p-4 bg-red-900/20 border border-red-700/50 rounded-lg text-red-300 max-w-md"
              >
                {error}
              </motion.div>
            )}

            {selectedSession ? (
              <SessionView 
                key={selectedSession.id} 
                session={selectedSession}
                onDelete={() => handleDeleteSession(selectedSession.id)}
              />
            ) : (
              <CreateSessionForm
                onCreateSession={handleCreateSession}
                isCreating={isCreating}
              />
            )}
          </AnimatePresence>
        </div>
        
        {/* Footer - Show during generation or when viewing session */}
        {(isCreating || selectedSession) && (
          <div className="border-t border-gray-800/30 bg-purple-900/20 backdrop-blur-sm">
            <div className="flex items-center justify-between p-4">
              {isCreating ? (
                <>
                  <button className="px-4 py-2 bg-purple-600/30 hover:bg-purple-600/40 backdrop-blur-sm border border-purple-500/30 rounded-xl text-white text-sm font-medium transition-colors">
                    {creatingUrl || 'Generating...'}
                  </button>
                  <div className="flex items-center gap-3">
                    <div className="p-2 text-white/60">
                      <Loader2 className="w-5 h-5 animate-spin" />
                    </div>
                  </div>
                </>
              ) : selectedSession ? (
                <>
                  <div className="flex items-center gap-3">
                    <span className="text-white text-sm truncate max-w-md">
                      {selectedSession.url}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(selectedSession.summary);
                        } catch (err) {
                          console.error('Failed to copy:', err);
                        }
                      }}
                      className="p-2 text-white hover:text-gray-300 transition-colors rounded-full hover:bg-white/10"
                      title="Copy summary"
                    >
                      <FileText className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => {
                        const blob = new Blob([selectedSession.summary], { type: 'text/plain' });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = `summary-${selectedSession.id}.txt`;
                        document.body.appendChild(a);
                        a.click();
                        document.body.removeChild(a);
                        URL.revokeObjectURL(url);
                      }}
                      className="p-2 text-white hover:text-gray-300 transition-colors rounded-full hover:bg-white/10"
                      title="Download summary"
                    >
                      <Download className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => handleDeleteSession(selectedSession.id)}
                      className="p-2 text-red-400 hover:text-red-300 transition-colors rounded-full hover:bg-red-500/10"
                      title="Delete summary"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </>
              ) : null}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
