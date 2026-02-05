'use client';

import { Session } from '@/types/session';
import { motion } from 'framer-motion';
import { Copy, Download, FileText, Trash2 } from 'lucide-react';
import { useState } from 'react';

interface SessionViewProps {
  session: Session;
  onDelete: () => void;
}

export default function SessionView({ session, onDelete }: SessionViewProps) {
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(session.summary);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const handleDownload = () => {
    setDownloading(true);
    const blob = new Blob([session.summary], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `summary-${session.id}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setTimeout(() => setDownloading(false), 500);
  };

  return (
    <div className="flex flex-col h-full w-full">
      {/* Main Content */}
      <div className="flex-1 overflow-y-auto p-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-4xl mx-auto"
        >
          <div className="text-white prose prose-invert max-w-none">
            <div className="whitespace-pre-wrap leading-relaxed">
              {session.summary.split('\n').map((line, index) => {
                // Render markdown-style headings
                if (line.startsWith('## ')) {
                  return (
                    <h2 key={index} className="text-2xl font-bold mt-8 mb-4 text-white">
                      {line.replace('## ', '')}
                    </h2>
                  );
                }
                if (line.startsWith('### ')) {
                  return (
                    <h3 key={index} className="text-xl font-bold mt-6 mb-3 text-white">
                      {line.replace('### ', '')}
                    </h3>
                  );
                }
                // Render bullet points
                if (line.trim().startsWith('- ') || line.trim().startsWith('* ')) {
                  return (
                    <li key={index} className="ml-6 mb-2 text-white">
                      {line.replace(/^[-*]\s+/, '')}
                    </li>
                  );
                }
                // Regular paragraphs
                if (line.trim() === '') {
                  return <br key={index} />;
                }
                return (
                  <p key={index} className="mb-4 text-white text-base leading-relaxed">
                    {line}
                  </p>
                );
              })}
            </div>
          </div>
        </motion.div>
      </div>


      {/* Copy notification */}
      {copied && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="fixed bottom-20 left-1/2 transform -translate-x-1/2 bg-green-600 text-white px-4 py-2 rounded-lg shadow-lg flex items-center gap-2 z-50"
        >
          <Copy className="w-4 h-4" />
          <span>Copied to clipboard!</span>
        </motion.div>
      )}
    </div>
  );
}
