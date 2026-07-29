import { useState, useMemo } from 'react';
import { Files, Search, GitBranch, Terminal, ChevronDown, Check, Folder, FileJson, FileCode2, Plus, X, Replace, GitCommit, Clock } from 'lucide-react';

export default function SidebarWidget({ 
  activeFile, 
  setActiveFile, 
  files = [], 
  onCreateFile, 
  onDeleteFile,
  onUpdateFile
}) {
  const [activeTab, setActiveTab] = useState('files');
  const [searchQuery, setSearchQuery] = useState('');
  const [replaceQuery, setReplaceQuery] = useState('');
  const [commitMessage, setCommitMessage] = useState('');
  const [committedSnapshots, setCommittedSnapshots] = useState({});
  const [commitHistory, setCommitHistory] = useState([
    { hash: '7f9a2b1', message: 'Initial workspace commit', time: '10m ago', author: 'Developer' }
  ]);

  const getFileIcon = (filename) => {
    if (filename.endsWith('.js') || filename.endsWith('.jsx')) return <FileCode2 size={14} className="text-yellow-400" />;
    if (filename.endsWith('.ts') || filename.endsWith('.tsx')) return <FileCode2 size={14} className="text-blue-400" />;
    if (filename.endsWith('.json')) return <FileJson size={14} className="text-green-400" />;
    if (filename.endsWith('.css')) return <Terminal size={14} className="text-[#34D8A6]" />;
    if (filename.endsWith('.py')) return <FileCode2 size={14} className="text-blue-400" />;
    if (filename.endsWith('.c') || filename.endsWith('.cpp') || filename.endsWith('.h')) return <FileCode2 size={14} className="text-purple-400" />;
    if (filename.endsWith('.java')) return <FileCode2 size={14} className="text-orange-400" />;
    if (filename.endsWith('.go')) return <FileCode2 size={14} className="text-cyan-400" />;
    if (filename.endsWith('.rs')) return <FileCode2 size={14} className="text-orange-300" />;
    if (filename.endsWith('.rb')) return <FileCode2 size={14} className="text-red-400" />;
    if (filename.endsWith('.sh')) return <Terminal size={14} className="text-green-400" />;
    if (filename.endsWith('.md')) return <Files size={14} className="text-slate-200" />;
    if (filename.endsWith('.html') || filename.endsWith('.htm')) return <FileCode2 size={14} className="text-orange-500" />;
    return <Terminal size={14} className="text-slate-300" />;
  };

  // ---------------------------------------------------------------------------
  // REAL SEARCH ENGINE (Line-by-Line Match)
  // ---------------------------------------------------------------------------
  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const query = searchQuery.toLowerCase();
    const results = [];

    files.forEach(file => {
      const lines = (file.content || '').split('\n');
      const fileMatches = [];

      lines.forEach((lineText, index) => {
        if (lineText.toLowerCase().includes(query)) {
          fileMatches.push({
            lineNum: index + 1,
            lineText: lineText.trim(),
          });
        }
      });

      if (fileMatches.length > 0) {
        results.push({
          fileName: file.name,
          matches: fileMatches,
        });
      }
    });

    return results;
  }, [files, searchQuery]);

  // ---------------------------------------------------------------------------
  // REAL REPLACE ENGINE
  // ---------------------------------------------------------------------------
  const handleReplaceAll = () => {
    if (!searchQuery.trim() || !onUpdateFile) return;

    let totalReplacements = 0;
    files.forEach(file => {
      if (file.content.toLowerCase().includes(searchQuery.toLowerCase())) {
        const regex = new RegExp(searchQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
        const newContent = file.content.replace(regex, replaceQuery);
        onUpdateFile(file.name, newContent);
        totalReplacements++;
      }
    });

    setSearchQuery('');
    setReplaceQuery('');
  };

  // ---------------------------------------------------------------------------
  // REAL SOURCE CONTROL (Git Modifications & Commits)
  // ---------------------------------------------------------------------------
  const modifiedFiles = useMemo(() => {
    return files.filter(f => {
      const baseline = committedSnapshots[f.name];
      // If no baseline snapshot exists, compare against original file string
      if (baseline === undefined) return false;
      return f.content !== baseline;
    });
  }, [files, committedSnapshots]);

  const handleCommit = () => {
    if (!commitMessage.trim()) return;

    // Record snapshot of all files
    const newSnapshots = { ...committedSnapshots };
    files.forEach(f => {
      newSnapshots[f.name] = f.content;
    });
    setCommittedSnapshots(newSnapshots);

    // Add to commit history
    const hash = Math.random().toString(16).substring(2, 9);
    setCommitHistory(prev => [
      {
        hash,
        message: commitMessage,
        time: 'Just now',
        author: 'You',
        filesCount: modifiedFiles.length || 1,
      },
      ...prev,
    ]);

    setCommitMessage('');
  };

  const renderContent = () => {
    if (activeTab === 'files') {
      return (
        <div className="flex flex-col gap-0 w-full text-base pb-8 font-inter">
          <div className="px-4 py-3 text-xs font-mono font-medium tracking-wider uppercase text-[#A1A1AA] mb-1 flex items-center justify-between group">
            <span>Explorer</span>
            <button 
              onClick={onCreateFile} 
              className="opacity-60 hover:opacity-100 p-1 hover:bg-[#26262A] hover:text-[#F4F4F5] rounded transition-all cursor-pointer"
              title="New File"
            >
              <Plus size={14} />
            </button>
          </div>
          
          <div className="flex flex-col pb-2">
            <div className="flex items-center gap-1.5 opacity-80 py-1.5 px-3 hover:bg-[#18181B] cursor-pointer transition-colors text-xs text-[#A1A1AA]">
              <ChevronDown size={14} className="opacity-70" />
              <Folder size={14} className="text-[#34D8A6]" />
              <span className="font-mono text-[#F4F4F5]">workspace</span>
            </div>
            {files.map(f => (
              <div
                key={f.name}
                onClick={() => setActiveFile(f.name)}
                className={`group flex items-center gap-2 py-1.5 px-3 pl-8 cursor-pointer transition-all ${
                  activeFile === f.name 
                    ? 'bg-[#18181B] text-[#34D8A6] border-l-2 border-[#34D8A6] font-medium' 
                    : 'text-[#A1A1AA] hover:bg-[#18181B] hover:text-[#F4F4F5] border-l-2 border-transparent'
                }`}
              >
                {getFileIcon(f.name)}
                <span className="flex-1 truncate text-xs font-mono">{f.name}</span>
                {onDeleteFile && files.length > 1 && (
                  <button
                    onClick={(e) => { e.stopPropagation(); onDeleteFile(f.name); }}
                    title={`Delete ${f.name}`}
                    className="opacity-0 group-hover:opacity-60 hover:!opacity-100 p-0.5 rounded hover:bg-[#F2545B]/20 hover:text-[#F2545B] transition-all shrink-0"
                  >
                    <X size={12} />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      );
    }
    
    if (activeTab === 'search') {
      return (
        <div className="flex flex-col gap-3 w-full text-xs font-inter p-3">
          <div className="text-xs font-mono uppercase tracking-widest text-[#A1A1AA] mb-1">Search & Replace</div>
          
          <div className="flex flex-col gap-2">
            <input 
              type="text" 
              placeholder="Search..." 
              className="w-full bg-[#0A0A0B] border border-[#26262A] rounded-lg px-3 py-2 text-xs text-[#F4F4F5] outline-none focus:border-[#34D8A6] transition-all font-mono"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <input 
              type="text" 
              placeholder="Replace with..." 
              className="w-full bg-[#0A0A0B] border border-[#26262A] rounded-lg px-3 py-2 text-xs text-[#F4F4F5] outline-none focus:border-[#34D8A6] transition-all font-mono"
              value={replaceQuery}
              onChange={(e) => setReplaceQuery(e.target.value)}
            />

            {searchQuery && (
              <button
                onClick={handleReplaceAll}
                className="mt-1 flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg bg-[#18181B] border border-[#26262A] text-xs font-mono text-[#34D8A6] hover:bg-[#26262A] transition-all"
              >
                <Replace size={12} /> Replace All Occurrences
              </button>
            )}
          </div>

          {/* Search Results Display */}
          <div className="mt-3 space-y-3 font-mono">
            {searchQuery && searchResults.length === 0 ? (
              <div className="text-xs text-[#52525B] italic pt-2 border-t border-[#26262A]">
                No results found for '{searchQuery}'
              </div>
            ) : (
              searchResults.map((res, i) => (
                <div key={i} className="space-y-1">
                  <div 
                    onClick={() => setActiveFile(res.fileName)}
                    className="flex items-center gap-2 text-xs text-[#F4F4F5] font-semibold cursor-pointer hover:text-[#34D8A6]"
                  >
                    {getFileIcon(res.fileName)}
                    <span>{res.fileName}</span>
                    <span className="text-[10px] text-[#52525B]">({res.matches.length})</span>
                  </div>

                  <div className="pl-4 space-y-1">
                    {res.matches.map((m, idx) => (
                      <div 
                        key={idx}
                        onClick={() => setActiveFile(res.fileName)}
                        className="text-[11px] text-[#A1A1AA] hover:text-[#F4F4F5] cursor-pointer truncate hover:bg-[#18181B] p-1 rounded transition-colors flex gap-2"
                      >
                        <span className="text-[#52525B] shrink-0">{m.lineNum}:</span>
                        <span className="truncate">{m.lineText}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      );
    }

    if (activeTab === 'git') {
      return (
        <div className="flex flex-col gap-3 w-full text-xs font-inter p-3">
          <div className="flex items-center justify-between border-b border-[#26262A] pb-2">
            <span className="text-xs font-mono uppercase tracking-widest text-[#A1A1AA]">Source Control</span>
            <span className="bg-[#34D8A6]/20 text-[#34D8A6] rounded-full px-2 py-0.5 text-[10px] font-mono font-semibold">
              {modifiedFiles.length} changes
            </span>
          </div>

          {/* Commit Box */}
          <div className="space-y-2">
            <textarea 
              placeholder="Commit message (e.g. feat: add search logic)" 
              className="w-full bg-[#0A0A0B] border border-[#26262A] rounded-lg p-2.5 text-xs text-[#F4F4F5] outline-none focus:border-[#34D8A6] transition-all resize-none h-16 font-mono"
              value={commitMessage}
              onChange={(e) => setCommitMessage(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) handleCommit();
              }}
            />
            <button 
              onClick={handleCommit}
              disabled={!commitMessage.trim()}
              className="flex items-center justify-center gap-1.5 w-full bg-[#F4F4F5] hover:bg-white text-[#0A0A0B] disabled:opacity-40 rounded-lg py-2 text-xs font-semibold transition-all shadow-sm cursor-pointer"
            >
              <Check size={14} /> Commit Changes
            </button>
          </div>
          
          {/* Staged & Modified Files */}
          <div className="space-y-2 pt-2 border-t border-[#26262A]">
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#52525B]">Changed Files</span>
            {modifiedFiles.length === 0 ? (
              <p className="text-xs text-[#52525B] italic font-mono">No uncommitted changes</p>
            ) : (
              modifiedFiles.map(f => (
                <div
                  key={f.name}
                  onClick={() => setActiveFile(f.name)}
                  className="flex items-center justify-between p-2 rounded-lg bg-[#18181B] hover:bg-[#26262A] text-xs font-mono cursor-pointer transition-all"
                >
                  <div className="flex items-center gap-2 truncate">
                    {getFileIcon(f.name)}
                    <span className="text-[#F4F4F5] truncate">{f.name}</span>
                  </div>
                  <span className="text-[10px] font-bold uppercase text-[#EAB84B] bg-[#EAB84B]/10 border border-[#EAB84B]/20 px-1.5 py-0.5 rounded">M</span>
                </div>
              ))
            )}
          </div>

          {/* Commit History Timeline */}
          <div className="space-y-2 pt-4 border-t border-[#26262A]">
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#52525B]">Commit History</span>
            <div className="space-y-2">
              {commitHistory.map((c, idx) => (
                <div key={idx} className="p-2.5 rounded-lg bg-[#121214] border border-[#26262A] space-y-1 font-mono text-[11px]">
                  <div className="flex items-center justify-between text-[#A1A1AA]">
                    <span className="text-[#34D8A6] font-bold">{c.hash}</span>
                    <span className="text-[#52525B] text-[10px]">{c.time}</span>
                  </div>
                  <p className="text-[#F4F4F5] truncate">{c.message}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      );
    }
  };

  return (
    <div className="flex h-full w-full bg-[#121214] text-[#F4F4F5] font-inter">
      {/* Activity Bar */}
      <div className="w-12 border-r border-[#26262A] flex flex-col items-center py-4 gap-6 bg-[#0A0A0B] z-10 shrink-0">
        <div 
          onClick={() => setActiveTab('files')}
          className="p-2 cursor-pointer transition-all relative group"
          title="Explorer"
        >
          {activeTab === 'files' && <div className="absolute left-0 top-0 bottom-0 w-[2px] bg-[#34D8A6]" />}
          <Files size={20} className={activeTab === 'files' ? 'text-[#34D8A6]' : 'text-[#71717A] group-hover:text-[#F4F4F5]'} />
        </div>
        <div 
          onClick={() => setActiveTab('search')}
          className="p-2 cursor-pointer transition-all relative group"
          title="Search & Replace"
        >
          {activeTab === 'search' && <div className="absolute left-0 top-0 bottom-0 w-[2px] bg-[#34D8A6]" />}
          <Search size={20} className={activeTab === 'search' ? 'text-[#34D8A6]' : 'text-[#71717A] group-hover:text-[#F4F4F5]'} />
        </div>
        <div 
          onClick={() => setActiveTab('git')}
          className="p-2 cursor-pointer transition-all relative group"
          title="Source Control"
        >
          {activeTab === 'git' && <div className="absolute left-0 top-0 bottom-0 w-[2px] bg-[#34D8A6]" />}
          <GitBranch size={20} className={activeTab === 'git' ? 'text-[#34D8A6]' : 'text-[#71717A] group-hover:text-[#F4F4F5]'} />
          {modifiedFiles.length > 0 && (
            <div className="absolute top-1.5 right-1.5 bg-[#EAB84B] text-[#0A0A0B] rounded-full w-3.5 h-3.5 flex items-center justify-center text-[9px] font-bold">
              {modifiedFiles.length}
            </div>
          )}
        </div>
      </div>

      {/* Side Bar Content */}
      <div className="flex-1 bg-[#121214] flex flex-col overflow-y-auto no-scrollbar">
        {renderContent()}
      </div>
    </div>
  );
}
