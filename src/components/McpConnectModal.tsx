import React, { useEffect, useState } from 'react';
import {
  X,
  Copy,
  Check,
  Plug,
  Play,
  Mail,
  Instagram,
  ExternalLink,
  RefreshCw,
} from 'lucide-react';
import { triggerDailyDigest } from '../lib/gemini';

interface McpToolInfo {
  name: string;
  title?: string;
  description?: string;
}

interface McpConnectModalProps {
  isOpen: boolean;
  onClose: () => void;
}

async function callMcpRpc(method: string, params: Record<string, unknown> = {}, id = 1) {
  const response = await fetch('/mcp', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json, text/event-stream',
    },
    body: JSON.stringify({
      jsonrpc: '2.0',
      id,
      method,
      params,
    }),
  });

  if (!response.ok) {
    const txt = await response.text();
    throw new Error(txt || `MCP HTTP error ${response.status}`);
  }

  return await response.json();
}

export default function McpConnectModal({ isOpen, onClose }: McpConnectModalProps) {
  const [status, setStatus] = useState<'idle' | 'connecting' | 'connected' | 'error'>('idle');
  const [serverMeta, setServerMeta] = useState<string>('');
  const [tools, setTools] = useState<McpToolInfo[]>([]);
  const [error, setError] = useState<string>('');
  const [copiedKey, setCopiedKey] = useState<string>('');

  const [testingTool, setTestingTool] = useState<string>('');
  const [toolOutput, setToolOutput] = useState<string>('');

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
        },
      },
    },
    null,
    2
  );

  const connectAndInspect = async () => {
    setStatus('connecting');
    setError('');
    try {
      const initRes = await callMcpRpc(
        'initialize',
        {
          protocolVersion: '2024-11-05',
          capabilities: {},
          clientInfo: { name: 'archplan-studio-inspector', version: '1.0.0' },
        },
        1
      );

      if (initRes?.error) {
        throw new Error(initRes.error.message || 'MCP initialization failed.');
      }

      const info = initRes?.result?.serverInfo;
      setServerMeta(info ? `${info.name} v${info.version}` : 'archplan-monolith-mcp');

      const toolsRes = await callMcpRpc('tools/list', {}, 2);
      if (toolsRes?.error) {
        throw new Error(toolsRes.error.message || 'Failed to list MCP tools.');
      }

      setTools(toolsRes?.result?.tools || []);
      setStatus('connected');
    } catch (err: any) {
      setStatus('error');
      setError(err?.message || 'Unable to connect to live MCP endpoint.');
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    connectAndInspect();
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

  const handleCopy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(''), 2000);
    } catch {
      setError('Clipboard access unavailable.');
    }
  };

  const handleRunLiveToolTest = async (toolName: string) => {
    setTestingTool(toolName);
    setToolOutput('');
    setError('');

    try {
      let args: Record<string, unknown> = {};
      if (toolName === 'generate_free_architecture_plan') {
        args = {
          prompt: 'Cantilevered concrete courtyard pavilion overlooking pine forest',
          plotSize: '40x60 ft',
          facing: 'North Facing',
          style: 'Modern Minimalist',
          bedrooms: '3 BHK',
        };
      } else if (toolName === 'export_blender_ue5_bundle') {
        args = {
          prompt: 'Tropical courtyard villa with timber louvers',
          targetEngine: 'blender',
        };
      } else if (toolName === 'create_full_working_project') {
        args = {
          prompt: 'Nordic timber & stone architectural pavilion',
          plotSize: '40x60 ft',
        };
      } else if (toolName === 'generate_ai_architecture_plan') {
        args = {
          prompt: 'Minimalist desert rammed-earth house with shaded water court',
        };
      }

      const rpcRes = await callMcpRpc(
        'tools/call',
        { name: toolName, arguments: args },
        Date.now()
      );

      if (rpcRes?.error) {
        throw new Error(rpcRes.error.message || 'Tool execution error');
      }

      const contentText =
        rpcRes?.result?.content?.[0]?.text || JSON.stringify(rpcRes?.result, null, 2);
      setToolOutput(contentText);
    } catch (err: any) {
      setError(err?.message || `Tool "${toolName}" failed.`);
    } finally {
      setTestingTool('');
    }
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
      aria-labelledby="mcp-modal-title"
    >
      <div className="w-full max-w-5xl max-h-[90vh] bg-[#08080a] border border-zinc-800 flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-zinc-800 flex flex-wrap items-center justify-between gap-4 shrink-0">
          <div>
            <h2 id="mcp-modal-title" className="text-lg font-medium text-white flex items-center gap-2">
              <Plug className="w-4 h-4 text-[#D4A853]" />
              Live MCP Server Connection
            </h2>
            <div className="flex items-center gap-2 text-xs text-zinc-400 font-mono mt-0.5">
              <span>
                {status === 'connected'
                  ? `Connected · ${serverMeta} · ${tools.length} Tools Live`
                  : status === 'connecting'
                    ? 'Handshaking with /mcp...'
                    : 'Connection Check'}
              </span>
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
              onClick={connectAndInspect}
              disabled={status === 'connecting'}
              className="px-3.5 py-2 border border-zinc-700 bg-zinc-900 text-zinc-100 text-xs font-medium hover:bg-zinc-800 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${status === 'connecting' ? 'animate-spin' : ''}`} />
              Verify Live MCP
            </button>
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
              onClick={onClose}
              aria-label="Close MCP Connection Modal"
              className="p-2 text-zinc-400 hover:text-white border border-zinc-800 bg-zinc-950"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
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

        <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-[#050505]">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="border border-zinc-800 bg-[#08080a] p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-white">
                  ChatGPT & Remote AI Apps (Streamable HTTP)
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
                Connect ChatGPT Custom Connectors, MCP Inspector, or any HTTP MCP client directly to this live server endpoint:
              </p>
              <div className="p-3 bg-black border border-zinc-800 text-xs font-mono text-[#D4A853] break-all">
                {mcpHttpUrl}
              </div>
              <div className="pt-1 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-zinc-500">
                    Running locally? Expose public HTTPS for ChatGPT Connectors free:
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopy('npx cloudflared tunnel --url http://localhost:3000', 'tunnel-cmd')
                    }
                    className="text-[11px] text-zinc-300 hover:text-white flex items-center gap-1"
                  >
                    {copiedKey === 'tunnel-cmd' ? (
                      <Check className="w-3 h-3 text-[#D4A853]" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                    {copiedKey === 'tunnel-cmd' ? 'Copied' : 'Copy'}
                  </button>
                </div>
                <div className="p-2.5 bg-black border border-zinc-800 text-[11px] font-mono text-zinc-300 overflow-x-auto">
                  npx cloudflared tunnel --url http://localhost:3000
                </div>
              </div>
            </div>

            <div className="border border-zinc-800 bg-[#08080a] p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-white">
                  Claude Desktop / Cursor / Windsurf (Stdio)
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
              <pre className="p-3 bg-black border border-zinc-800 text-[11px] font-mono text-zinc-300 overflow-x-auto leading-relaxed">
                {claudeDesktopConfig}
              </pre>
            </div>
          </div>

          {/* Live Verified Tools List with Interactive Run Test */}
          <div className="border border-zinc-800 bg-[#08080a] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white">
                Live MCP Tools ({tools.length})
              </h3>
              <span className="text-xs font-mono text-zinc-500">JSON-RPC 2.0 over /mcp</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {tools.map((tool) => (
                <div
                  key={tool.name}
                  className="p-4 border border-zinc-800 bg-[#050505] flex flex-col justify-between gap-3"
                >
                  <div>
                    <p className="text-xs font-mono text-[#D4A853]">{tool.name}</p>
                    <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                      {tool.description}
                    </p>
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => handleRunLiveToolTest(tool.name)}
                      disabled={Boolean(testingTool)}
                      className="px-3 py-1.5 bg-zinc-900 border border-zinc-700 hover:bg-white hover:text-black text-zinc-100 text-xs font-medium flex items-center gap-1.5 transition-colors disabled:opacity-50"
                    >
                      <Play className="w-3 h-3" />
                      {testingTool === tool.name ? 'Running...' : 'Test Live Tool'}
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {toolOutput && (
              <div className="border border-zinc-800 bg-black p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono text-emerald-400">
                    Live MCP Response Output
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(toolOutput, 'tool-out')}
                    className="text-xs text-zinc-400 hover:text-white flex items-center gap-1"
                  >
                    {copiedKey === 'tool-out' ? (
                      <Check className="w-3 h-3 text-[#D4A853]" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                    {copiedKey === 'tool-out' ? 'Copied' : 'Copy Output'}
                  </button>
                </div>
                <pre className="text-xs font-mono text-zinc-300 max-h-60 overflow-y-auto whitespace-pre-wrap leading-relaxed">
                  {toolOutput}
                </pre>
              </div>
            )}
          </div>

          <div className="border border-zinc-800 bg-[#08080a] p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Instagram className="w-5 h-5 text-[#D4A853]" />
              <div>
                <p className="text-sm font-medium text-white">Studio Contact</p>
                <p className="text-xs text-zinc-400">
                  Connect on Instagram for custom architectural reels and studio inquiries.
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
      </div>
    </div>
  );
}
