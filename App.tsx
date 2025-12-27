
import React, { useState, useEffect } from 'react';
import { Gamepad2, Sparkles, Code, Github, ArrowRight, CheckCircle2, AlertCircle, RefreshCcw, Download, Copy, ExternalLink, Settings, Terminal, FileText, Info } from 'lucide-react';
import { Step, GeneratedProject, UIContribution, GithubConfig } from './types';
import { generateIdea, generateCode, generateReadme } from './services/geminiService';
import { pushToGithub } from './services/githubService';

const LOADING_MESSAGES = {
  [Step.GENERATING_IDEA]: [
    "Brainstorming unique game mechanics...",
    "Rolling for high-concept creativity...",
    "Defining victory conditions...",
    "Sculpting the game world...",
    "Calculating addictive feedback loops..."
  ],
  [Step.GENERATING_CODE]: [
    "Initializing Game Loop (60FPS target)...",
    "Optimizing Canvas render calls...",
    "Wiring up collision detection...",
    "Applying procedural aesthetic logic...",
    "Polishing sprite physics...",
    "Finalizing input handling..."
  ],
  [Step.GENERATING_README]: [
    "Drafting technical documentation...",
    "Writing player instructions...",
    "Polishing the GitHub presentation...",
    "Adding metadata and badges...",
    "Generating feature list..."
  ],
  [Step.PUSHING_TO_GIT]: [
    "Authenticating with GitHub...",
    "Forging remote repository...",
    "Committing index.html...",
    "Committing README.md...",
    "Finalizing deployment..."
  ]
};

export default function App() {
  const [step, setStep] = useState<Step>(Step.IDLE);
  const [project, setProject] = useState<GeneratedProject | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [githubConfig, setGithubConfig] = useState<GithubConfig>({ token: '', repoName: '' });
  const [showGitSettings, setShowGitSettings] = useState(false);
  const [githubUrl, setGithubUrl] = useState<string | null>(null);
  const [currentLoadingMsg, setCurrentLoadingMsg] = useState("");
  const [viewMode, setViewMode] = useState<'code' | 'readme'>('code');

  useEffect(() => {
    let interval: any;
    if (step === Step.GENERATING_IDEA || step === Step.GENERATING_CODE || step === Step.GENERATING_README || step === Step.PUSHING_TO_GIT) {
      const messages = LOADING_MESSAGES[step as keyof typeof LOADING_MESSAGES] || [];
      let i = 0;
      setCurrentLoadingMsg(messages[0]);
      interval = setInterval(() => {
        i = (i + 1) % messages.length;
        setCurrentLoadingMsg(messages[i]);
      }, 2000);
    }
    return () => clearInterval(interval);
  }, [step]);

  const handleGenerate = async () => {
    try {
      setError(null);
      setGithubUrl(null);
      setViewMode('code');
      
      setStep(Step.GENERATING_IDEA);
      const idea = await generateIdea();
      
      setStep(Step.GENERATING_CODE);
      const code = await generateCode(idea);

      setStep(Step.GENERATING_README);
      const readme = await generateReadme(idea);
      
      setProject({ idea, code, readme });
      setStep(Step.COMPLETED);
    } catch (err: any) {
      setError(err.message || 'The forge failed to ignite. Please try again.');
      setStep(Step.IDLE);
    }
  };

  const handlePushToGit = async () => {
    if (!githubConfig.token || !githubConfig.repoName || !project) {
      setShowGitSettings(true);
      return;
    }

    try {
      setStep(Step.PUSHING_TO_GIT);
      const url = await pushToGithub(githubConfig.token, githubConfig.repoName, [
        { path: 'index.html', content: project.code },
        { path: 'README.md', content: project.readme }
      ]);
      setGithubUrl(url);
      setStep(Step.COMPLETED);
    } catch (err: any) {
      setError(err.message || 'Failed to push to GitHub.');
      setStep(Step.COMPLETED);
    }
  };

  const copyToClipboard = () => {
    const text = viewMode === 'code' ? project?.code : project?.readme;
    if (text) {
      navigator.clipboard.writeText(text);
      alert(`${viewMode === 'code' ? 'Code' : 'README'} copied to clipboard!`);
    }
  };

  const downloadFile = (name: string, content: string, type: string) => {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 md:p-8 bg-[#050914]">
      {/* Decorative Grid */}
      <div className="fixed inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-20 pointer-events-none"></div>

      {/* Header */}
      <div className="text-center mb-12 relative animate-in fade-in slide-in-from-top duration-700">
        <div className="absolute -top-10 left-1/2 -translate-x-1/2 w-40 h-40 bg-pink-600/20 blur-[100px] rounded-full"></div>
        <h1 className="text-6xl md:text-8xl font-black bg-clip-text text-transparent bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 mb-4 tracking-tighter">
          Game Forge
        </h1>
        <p className="text-slate-400 text-lg max-w-2xl mx-auto font-light">
          Infinite web game generation. Ideas, mechanics, and documentation — forged in the cloud.
        </p>
      </div>

      {/* Main Action Area */}
      <div className="w-full max-w-6xl relative z-10">
        {step === Step.IDLE && (
          <div className="flex flex-col items-center justify-center space-y-8 py-24 bg-slate-900/40 rounded-[3rem] border border-white/5 backdrop-blur-3xl shadow-2xl transition-all hover:bg-slate-900/50 group">
            <div className="relative">
              <div className="absolute inset-0 bg-pink-500 blur-2xl opacity-20 group-hover:opacity-40 transition-opacity"></div>
              <div className="relative p-8 bg-gradient-to-br from-slate-800 to-slate-900 rounded-3xl border border-white/10 shadow-inner">
                <Gamepad2 className="w-16 h-16 text-pink-500" />
              </div>
            </div>
            <button
              onClick={handleGenerate}
              className="group relative px-12 py-6 bg-gradient-to-r from-pink-600 to-purple-600 rounded-2xl font-black text-2xl shadow-[0_0_40px_-10px_rgba(219,39,119,0.5)] hover:shadow-[0_0_50px_-5px_rgba(219,39,119,0.7)] hover:scale-105 active:scale-95 transition-all flex items-center gap-4 overflow-hidden"
            >
              <span className="relative z-10 flex items-center gap-3">
                GENERATE GAME <ArrowRight className="w-8 h-8 group-hover:translate-x-2 transition-transform" />
              </span>
              <div className="absolute inset-0 bg-gradient-to-t from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            </button>
            <p className="text-slate-500 text-sm font-mono tracking-widest uppercase opacity-60">Ready to play?</p>
          </div>
        )}

        {(step === Step.GENERATING_IDEA || step === Step.GENERATING_CODE || step === Step.GENERATING_README || step === Step.PUSHING_TO_GIT) && (
          <div className="flex flex-col items-center justify-center space-y-12 py-24 bg-slate-900/60 rounded-[3rem] border border-pink-500/20 shadow-[0_0_100px_-20px_rgba(219,39,119,0.15)]">
            <div className="relative">
              <div className="w-32 h-32 border-[6px] border-slate-800 border-t-pink-500 rounded-full animate-spin"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <Terminal className="w-10 h-10 text-pink-500 animate-pulse" />
              </div>
            </div>
            <div className="text-center space-y-4 px-6">
              <h3 className="text-3xl font-black text-white tracking-tight">
                {step === Step.GENERATING_IDEA ? "Dreaming..." : 
                 step === Step.GENERATING_CODE ? "Engineering..." : 
                 step === Step.GENERATING_README ? "Documenting..." : "Deploying..."}
              </h3>
              <div className="flex flex-col items-center gap-2">
                <p className="text-pink-400 font-mono text-sm uppercase tracking-[0.3em] h-6 flex items-center animate-in slide-in-from-bottom-2 text-center">
                  {currentLoadingMsg}
                </p>
                <div className="flex gap-1 mt-2">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="w-1.5 h-1.5 rounded-full bg-pink-500 animate-bounce" style={{ animationDelay: `${i * 0.1}s` }}></div>
                  ))}
                </div>
              </div>
            </div>
            
            {project && step !== Step.GENERATING_IDEA && (
              <div className="w-full max-w-md px-8 py-6 bg-slate-800/80 rounded-2xl border border-white/5 animate-in fade-in zoom-in backdrop-blur-xl">
                <div className="flex justify-between items-start mb-2">
                  <p className="text-[10px] uppercase tracking-widest text-pink-500 font-black">
                    {step === Step.GENERATING_CODE ? 'Level 1: Concept Locked' : 'Level 2: Engine Built'}
                  </p>
                  <span className="px-2 py-0.5 bg-pink-500/10 text-pink-400 text-[8px] font-black rounded uppercase">{project.idea.category}</span>
                </div>
                <h4 className="text-xl font-bold text-slate-100 mb-2">{project.idea.title}</h4>
                <div className="w-full bg-slate-700 h-1 rounded-full overflow-hidden">
                  <div className="h-full bg-pink-500 animate-progress"></div>
                </div>
              </div>
            )}
          </div>
        )}

        {step === Step.COMPLETED && project && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
            {/* Left Sidebar */}
            <div className="lg:col-span-4 space-y-6">
              <div className="bg-slate-900/60 p-8 rounded-[2rem] border border-white/5 backdrop-blur-3xl shadow-2xl">
                <div className="flex items-center gap-4 mb-6">
                  <div className="p-3 bg-pink-500/10 rounded-2xl">
                    <Gamepad2 className="w-6 h-6 text-pink-400" />
                  </div>
                  <h3 className="text-2xl font-black tracking-tight">Game Stats</h3>
                </div>
                <div className="space-y-6">
                  <div>
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-1 block">Title</label>
                    <p className="text-2xl font-black text-white leading-tight">{project.idea.title}</p>
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-1 block">Genre</label>
                    <span className="inline-block px-3 py-1 bg-indigo-500/10 text-indigo-400 text-xs font-black rounded-lg uppercase border border-indigo-500/20">
                      {project.idea.category}
                    </span>
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-1 block">Mechanics</label>
                    <p className="text-slate-400 text-sm leading-relaxed font-medium">{project.idea.description}</p>
                  </div>
                </div>

                <div className="mt-10 space-y-3">
                  <button 
                    onClick={handleGenerate}
                    className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-slate-800 hover:bg-slate-700 rounded-2xl transition-all text-sm font-black border border-white/5"
                  >
                    <RefreshCcw className="w-4 h-4" /> REFORGE NEW GAME
                  </button>
                  <div className="grid grid-cols-2 gap-3">
                    <button 
                      onClick={() => downloadFile('index.html', project.code, 'text/html')}
                      className="flex items-center justify-center gap-2 px-4 py-4 bg-slate-800 hover:bg-slate-700 rounded-2xl transition-all text-[11px] font-black border border-white/5"
                    >
                      <Download className="w-4 h-4" /> HTML
                    </button>
                    <button 
                      onClick={() => downloadFile('README.md', project.readme, 'text/markdown')}
                      className="flex items-center justify-center gap-2 px-4 py-4 bg-slate-800 hover:bg-slate-700 rounded-2xl transition-all text-[11px] font-black border border-white/5"
                    >
                      <FileText className="w-4 h-4" /> README
                    </button>
                  </div>
                </div>
              </div>

              {/* GitHub Integration */}
              <div className="bg-slate-900/60 p-8 rounded-[2rem] border border-white/5 backdrop-blur-3xl">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-purple-500/10 rounded-2xl">
                      <Github className="w-6 h-6 text-purple-400" />
                    </div>
                    <h3 className="text-2xl font-black tracking-tight">Source Export</h3>
                  </div>
                  <button onClick={() => setShowGitSettings(!showGitSettings)} className="text-slate-500 hover:text-white transition-colors p-2 hover:bg-white/5 rounded-xl">
                    <Settings className="w-5 h-5" />
                  </button>
                </div>

                {showGitSettings || (!githubConfig.token && !githubUrl) ? (
                  <div className="space-y-4 animate-in slide-in-from-top-4 duration-300">
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.1em] ml-1">GitHub Token</label>
                      <input 
                        type="password" 
                        placeholder="ghp_xxxxxxxxxxxx" 
                        className="w-full bg-slate-950 border border-white/5 rounded-2xl px-5 py-4 text-sm focus:ring-2 focus:ring-purple-500 outline-none transition-all placeholder:text-slate-700 font-mono"
                        value={githubConfig.token}
                        onChange={(e) => setGithubConfig({...githubConfig, token: e.target.value})}
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.1em] ml-1">Repo Name</label>
                      <input 
                        type="text" 
                        placeholder="my-cool-game" 
                        className="w-full bg-slate-950 border border-white/5 rounded-2xl px-5 py-4 text-sm focus:ring-2 focus:ring-purple-500 outline-none transition-all placeholder:text-slate-700"
                        value={githubConfig.repoName}
                        onChange={(e) => setGithubConfig({...githubConfig, repoName: e.target.value.toLowerCase().replace(/\s+/g, '-')})}
                      />
                    </div>
                    <button 
                      onClick={() => setShowGitSettings(false)}
                      className="w-full py-3 bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 rounded-xl text-xs font-black transition-all border border-purple-500/20"
                    >
                      LOCK SETTINGS
                    </button>
                  </div>
                ) : null}

                {githubUrl && (
                  <div className="bg-emerald-500/5 border border-emerald-500/20 p-6 rounded-3xl mb-6">
                    <p className="text-emerald-400 text-[10px] font-black mb-3 flex items-center gap-2 uppercase tracking-widest">
                      <CheckCircle2 className="w-4 h-4" /> Deployment Successful
                    </p>
                    <a 
                      href={githubUrl} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="flex items-center justify-between group p-4 bg-slate-950/50 rounded-2xl border border-white/5 hover:border-emerald-500/30 transition-all"
                    >
                      <span className="text-slate-200 text-sm font-mono truncate max-w-[180px]">{githubConfig.repoName}</span>
                      <ExternalLink className="w-4 h-4 text-slate-500 group-hover:text-emerald-400 transition-colors" />
                    </a>
                  </div>
                )}

                {!githubUrl && !showGitSettings && githubConfig.token && (
                   <button 
                    onClick={handlePushToGit}
                    className="w-full flex items-center justify-center gap-3 px-6 py-5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:scale-[1.02] active:scale-95 rounded-[1.5rem] transition-all text-sm font-black shadow-xl shadow-purple-900/20 text-white"
                  >
                    <Github className="w-5 h-5" /> PUSH TO GITHUB
                  </button>
                )}
              </div>
            </div>

            {/* Code & README Viewer */}
            <div className="lg:col-span-8 bg-[#0a0f1d] rounded-[2.5rem] border border-white/5 shadow-2xl flex flex-col overflow-hidden max-h-[850px]">
              <div className="flex items-center justify-between px-8 py-4 border-b border-white/5 bg-slate-950/40">
                <div className="flex items-center gap-4">
                  <div className="flex gap-2">
                    <div className="w-3.5 h-3.5 rounded-full bg-red-500/20 border border-red-500/40"></div>
                    <div className="w-3.5 h-3.5 rounded-full bg-yellow-500/20 border border-yellow-500/40"></div>
                    <div className="w-3.5 h-3.5 rounded-full bg-green-500/20 border border-green-500/40"></div>
                  </div>
                  <div className="h-4 w-px bg-white/10 mx-2"></div>
                  <div className="flex bg-slate-900 p-1 rounded-xl border border-white/5">
                    <button 
                      onClick={() => setViewMode('code')}
                      className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${viewMode === 'code' ? 'bg-pink-500 text-white shadow-lg' : 'text-slate-500 hover:text-white'}`}
                    >
                      <Code className="w-3.5 h-3.5" /> index.html
                    </button>
                    <button 
                      onClick={() => setViewMode('readme')}
                      className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${viewMode === 'readme' ? 'bg-indigo-500 text-white shadow-lg' : 'text-slate-500 hover:text-white'}`}
                    >
                      <FileText className="w-3.5 h-3.5" /> README.md
                    </button>
                  </div>
                </div>
                <button 
                  onClick={copyToClipboard}
                  className="p-3 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white rounded-xl transition-all border border-white/5"
                >
                  <Copy className="w-4 h-4" />
                </button>
              </div>
              <div className="flex-1 overflow-auto p-8 code-font text-[13px] leading-relaxed text-slate-400 selection:bg-pink-500/30">
                <pre className="p-6 bg-black/40 rounded-3xl border border-white/5 whitespace-pre-wrap">
                  <code>{viewMode === 'code' ? project.code : project.readme}</code>
                </pre>
              </div>
            </div>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="mt-8 max-w-2xl mx-auto p-6 bg-red-500/5 border border-red-500/20 rounded-[2rem] flex items-start gap-4 animate-in fade-in slide-in-from-top backdrop-blur-xl">
            <div className="p-3 bg-red-500/10 rounded-2xl">
              <AlertCircle className="w-6 h-6 text-red-500" />
            </div>
            <div className="space-y-1">
              <h4 className="font-black text-red-400 uppercase tracking-widest text-sm">Critical Failure</h4>
              <p className="text-sm text-red-400/80 leading-relaxed font-medium">{error}</p>
              <button onClick={() => window.location.reload()} className="text-[10px] font-black text-red-500 underline uppercase mt-2 block">Restart Forge Engine</button>
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="mt-20 text-slate-600 text-[10px] font-black uppercase tracking-[0.3em] flex flex-col md:flex-row items-center gap-8 relative z-10">
        <p>© 2024 GAME GENFORGE // EXPERIMENTAL LAB</p>
        <div className="flex items-center gap-8">
          <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noreferrer" className="hover:text-pink-500 transition-colors">Billing Protocol</a>
          <span className="w-1 h-1 rounded-full bg-slate-800"></span>
          <p className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div> SYSTEMS OPTIMAL</p>
        </div>
      </footer>

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes progress {
          0% { width: 0%; }
          100% { width: 100%; }
        }
        .animate-progress {
          animation: progress 5s ease-out forwards;
        }
      `}} />
    </div>
  );
}
