import React, { useEffect, useState } from 'react';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import {
  X,
  Download,
  Copy,
  Check,
  GitBranch,
  Mail,
  Plug,
  Instagram,
  ExternalLink,
} from 'lucide-react';
import { triggerDailyDigest } from '../lib/gemini';

interface RepoFile {
  path: string;
  content: string;
}

interface OpenSourceModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function OpenSourceModal({ isOpen, onClose }: OpenSourceModalProps) {
  const [hubTab, setHubTab] = useState<'mcp' | 'github'>('mcp');
  const [files, setFiles] = useState<RepoFile[]>([]);
  const [selectedPath, setSelectedPath] = useState<string>('README.md');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copiedKey, setCopiedKey] = useState<string>('');
  const [digestStatus, setDigestStatus] = useState<string>('');
  const [isSendingDigest, setIsSendingDigest] = useState(false);

  const origin =
    typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';
  const mcpHttpUrl = `${origin}/mcp`;

  const claudeDesktopConfig = JSON.stringify(
    {
      mcpServers: {
        'archplan-monolith': {
          command: 'npx',
          args: ['tsx', 'mcp/server.ts'],
          cwd: '/path/to/archplan-monolith',
        },
      },
    },
    null,
    2
  );

  const gitCommands = `git init\ngit add .\ngit commit -m "Initial open-source release: ArchPlan Monolith"\ngit branch -M main\ngit remote add origin https://github.com/<your-username>/archplan-monolith.git\ngit push -u origin main`;

  useEffect(() => {
    if (!isOpen) return;
    setLoading(true);
    setError('');
    fetch('/api/opensource/kit')
      .then((res) => res.json())
      .then((data) => {
        if (data.error) throw new Error(data.error);
        const list = (data.files || []) as RepoFile[];
        setFiles(list);
        if (list.length > 0 && !list.some((f) => f.path === selectedPath)) {
          setSelectedPath(list[0].path);
        }
      })
      .catch((err: any) => {
        setError(err?.message || 'Failed to load repository files.');
      })
      .finally(() => setLoading(false));
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const activeFile = files.find((f) => f.path === selectedPath) || files[0];

  const handleCopy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(''), 2000);
    } catch {
      setError('Clipboard access unavailable.');
    }
  };

  const handleDownloadKit = async () => {
    const zip = new JSZip();
    for (const file of files) {
      zip.file(file.path, file.content);
    }
    const blob = await zip.generateAsync({ type: 'blob' });
    saveAs(blob, 'ArchPlan_OpenSource_GitHub_MCP_Kit.zip');
  };

  const handleTriggerDailyDigest = async () => {
    setIsSendingDigest(true);
    setDigestStatus('');
    setError('');
    try {
      const res = await triggerDailyDigest();
      setDigestStatus(res.message);
    } catch (err: any) {
      setError(err?.message || 'Unable to send daily digest.');
    } finally {
      setIsSendingDigest(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
      role="dialog"
      aria-modal="true"
      aria-labelledby="oss-modal-title"
    >
      <div className="w-full max-w-5xl max-h-[90vh] bg-[#08080a] border border-zinc-800 flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-zinc-800 flex flex-wrap items-center justify-between gap-4 shrink-0">
          <div>
            <h2 id="oss-modal-title" className="text-lg font-medium text-white">
              MCP & Open-Source GitHub Hub
            </h2>
            <div className="flex items-center gap-2 text-xs text-zinc-400 font-mono mt-0.5">
              <span>MIT License</span>
              <span aria-hidden="true">·</span>
              <span>Claude / ChatGPT / Cursor MCP</span>
              <span aria-hidden="true">·</span>
              <a
                href="https://www.instagram.com/amormagics/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#D4A853] hover:underline inline-flex items-center gap-1"
              >
                @amormagics
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleTriggerDailyDigest}
              disabled={isSendingDigest}
              className="px-3.5 py-2 border border-zinc-700 bg-zinc-900 text-zinc-100 text-xs font-medium hover:bg-zinc-800 transition-colors disabled:opacity-50 flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Mail className="w-3.5 h-3.5" />
              {isSendingDigest ? 'Sending Digest...' : 'Send Daily Digest'}
            </button>
            <button
              type="button"
              onClick={handleDownloadKit}
              disabled={files.length === 0}
              className="px-4 py-2 bg-white text-black text-xs font-semibold hover:bg-[#D4A853] transition-colors disabled:opacity-50 flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              Download Repo ZIP
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Open Source Modal"
              className="p-2 text-zinc-400 hover:text-white border border-zinc-800 bg-zinc-950"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="px-6 py-2 border-b border-zinc-800 bg-[#050505] flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setHubTab('mcp')}
            className={`px-3.5 py-1.5 text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
              hubTab === 'mcp' ? 'bg-white text-black font-semibold' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Plug className="w-3.5 h-3.5" />
            Connect ChatGPT / Claude (MCP)
          </button>
          <button
            type="button"
            onClick={() => setHubTab('github')}
            className={`px-3.5 py-1.5 text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
              hubTab === 'github'
                ? 'bg-white text-black font-semibold'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <GitBranch className="w-3.5 h-3.5" />
            GitHub Repository Files
          </button>
        </div>

        {(error || digestStatus) && (
          <div className="px-6 pt-4 shrink-0">
            {error && (
              <div className="p-3 bg-red-950/50 border border-red-800 text-red-200 text-xs">
                {error}
              </div>
            )}
            {digestStatus && (
              <div className="p-3 bg-emerald-950/40 border border-emerald-800 text-emerald-200 text-xs">
                {digestStatus}
              </div>
            )}
          </div>
        )}

        {hubTab === 'mcp' ? (
          <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-[#050505]">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="border border-zinc-800 bg-[#08080a] p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-white">
                    Remote Streamable HTTP MCP (ChatGPT / Web AI)
                  </h3>
                  <button
                    type="button"
                    onClick={() => handleCopy(mcpHttpUrl, 'mcp-url')}
                    className="text-xs text-zinc-300 hover:text-white flex items-center gap-1 border border-zinc-800 px-2.5 py-1 bg-black"
                  >
                    {copiedKey === 'mcp-url' ? (
                      <Check className="w-3 h-3 text-[#D4A853]" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                    {copiedKey === 'mcp-url' ? 'Copied' : 'Copy URL'}
                  </button>
                </div>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Paste this live Streamable HTTP MCP endpoint into ChatGPT Custom Connectors, MCP Inspector, or any remote AI agent:
                </p>
                <div className="p-3 bg-black border border-zinc-800 text-xs font-mono text-[#D4A853] break-all">
                  {mcpHttpUrl}
                </div>
              </div>

              <div className="border border-zinc-800 bg-[#08080a] p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-white">
                    Local Stdio MCP (Claude Desktop / Cursor / Windsurf)
                  </h3>
                  <button
                    type="button"
                    onClick={() => handleCopy(claudeDesktopConfig, 'claude-json')}
                    className="text-xs text-zinc-300 hover:text-white flex items-center gap-1 border border-zinc-800 px-2.5 py-1 bg-black"
                  >
                    {copiedKey === 'claude-json' ? (
                      <Check className="w-3 h-3 text-[#D4A853]" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                    {copiedKey === 'claude-json' ? 'Copied' : 'Copy JSON'}
                  </button>
                </div>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Add to <code className="text-zinc-200">claude_desktop_config.json</code> or Cursor MCP settings (or run <code className="text-zinc-200">npm run mcp</code>):
                </p>
                <pre className="p-3 bg-black border border-zinc-800 text-[11px] font-mono text-zinc-300 overflow-x-auto leading-relaxed">
                  {claudeDesktopConfig}
                </pre>
              </div>
            </div>

            <div className="border border-zinc-800 bg-[#08080a] p-5 space-y-3">
              <h3 className="text-sm font-semibold text-white">Exposed MCP Tools & Capabilities</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 border border-zinc-800/80 bg-[#050505]">
                  <p className="font-mono text-[#D4A853]">generate_free_architecture_plan</p>
                  <p className="text-zinc-400 mt-1">
                    Generates in-depth plans, room schedules, and 9:16 reel scripts 100% free with zero API cost.
                  </p>
                </div>
                <div className="p-3 border border-zinc-800/80 bg-[#050505]">
                  <p className="font-mono text-[#D4A853]">export_blender_ue5_bundle</p>
                  <p className="text-zinc-400 mt-1">
                    Outputs ready-to-run Blender 4.x Python, Unreal Engine 5 Lumen Python, FreeCAD BIM, and .OBJ meshes.
                  </p>
                </div>
                <div className="p-3 border border-zinc-800/80 bg-[#050505]">
                  <p className="font-mono text-[#D4A853]">generate_ai_architecture_plan</p>
                  <p className="text-zinc-400 mt-1">
                    Server-side Gemini + Google Search grounded architectural design generation.
                  </p>
                </div>
                <div className="p-3 border border-zinc-800/80 bg-[#050505]">
                  <p className="font-mono text-[#D4A853]">list_open_source_templates</p>
                  <p className="text-zinc-400 mt-1">
                    Lists curated free residential templates ready for Blender, Unreal Engine 5, and FreeCAD.
                  </p>
                </div>
              </div>
            </div>

            <div className="border border-zinc-800 bg-[#08080a] p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Instagram className="w-5 h-5 text-[#D4A853]" />
                <div>
                  <p className="text-sm font-medium text-white">Studio Contact & Collaborations</p>
                  <p className="text-xs text-zinc-400">
                    Connect on Instagram for custom architectural reels, open-source scenes, and feedback.
                  </p>
                </div>
              </div>
              <a
                href="https://www.instagram.com/amormagics/"
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 bg-white text-black text-xs font-semibold hover:bg-[#D4A853] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                @amormagics
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        ) : (
          <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-12 overflow-hidden">
            <div className="md:col-span-4 border-b md:border-b-0 md:border-r border-zinc-800 p-4 overflow-y-auto space-y-4">
              <div>
                <p className="text-xs font-semibold text-zinc-300 mb-2">
                  Included Repository Files
                </p>
                <div className="space-y-1">
                  {loading ? (
                    <p className="text-xs text-zinc-500">Loading repository files...</p>
                  ) : (
                    files.map((file) => (
                      <button
                        key={file.path}
                        type="button"
                        onClick={() => setSelectedPath(file.path)}
                        className={`w-full text-left px-3 py-2 text-xs font-mono transition-colors truncate ${
                          selectedPath === file.path
                            ? 'bg-zinc-800 text-white font-medium'
                            : 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200'
                        }`}
                      >
                        {file.path}
                      </button>
                    ))
                  )}
                </div>
              </div>

              <div className="border-t border-zinc-800 pt-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
                    <GitBranch className="w-3.5 h-3.5 text-[#D4A853]" />
                    Publish to GitHub
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(gitCommands, 'git-cmd')}
                    className="text-xs text-zinc-400 hover:text-white flex items-center gap-1"
                  >
                    {copiedKey === 'git-cmd' ? (
                      <Check className="w-3 h-3 text-[#D4A853]" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                    {copiedKey === 'git-cmd' ? 'Copied' : 'Copy'}
                  </button>
                </div>
                <pre className="p-3 bg-black border border-zinc-800 text-[11px] font-mono text-zinc-300 overflow-x-auto leading-relaxed">
                  {gitCommands}
                </pre>
              </div>
            </div>

            <div className="md:col-span-8 p-6 overflow-y-auto bg-[#050505]">
              {activeFile ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
                    <span className="text-xs font-mono text-[#D4A853]">{activeFile.path}</span>
                    <span className="text-[11px] font-mono text-zinc-500 tabular-nums">
                      {activeFile.content.split('\n').length} lines
                    </span>
                  </div>
                  <pre className="text-xs font-mono text-zinc-300 whitespace-pre-wrap leading-relaxed">
                    {activeFile.content}
                  </pre>
                </div>
              ) : (
                <p className="text-xs text-zinc-500">Select a repository file to preview.</p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
