
import React, { useState, useCallback, useEffect } from 'react';
import { Language, AnalysisResult, AppState, Context, ViewType, HistoryItem, Step } from './types';
import { analyzeInput } from './services/geminiService';
import LanguageSelector from './components/LanguageSelector';
import SectionCard from './components/SectionCard';
import Dropdown from './components/Dropdown';

const SidebarLink = ({ icon, label, active, onClick }: { icon: React.ReactNode, label: string, active: boolean, onClick: () => void }) => (
  <button
    onClick={onClick}
    className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all w-full text-left ${
      active 
        ? 'bg-purple-50 text-purple-900 border-l-4 border-purple-900' 
        : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
    }`}
  >
    <div className={`w-5 h-5 ${active ? 'text-purple-900' : 'text-slate-400'}`}>{icon}</div>
    <span className={`font-bold text-sm tracking-tight ${active ? 'ml-[-4px]' : ''}`}>{label}</span>
  </button>
);

const App: React.FC = () => {
  const [input, setInput] = useState('');
  const [selectedContext, setSelectedContext] = useState<Context>(Context.BUSINESS);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [state, setState] = useState<AppState>({
    isLoading: false,
    error: null,
    result: null,
    language: Language.ENGLISH,
    history: [],
    activeView: 'dashboard'
  });

  const SAMPLE_SCENARIOS = {
    [Context.BUSINESS]: "I have 3 business ideas, a limited budget of $5000, and a full-time job. I need a path to transition into full-time entrepreneurship without risking my financial stability.",
    [Context.CAREER]: "I've been a mid-level manager for 5 years. I want to transition into a VP of Strategy role in a top-tier tech firm, but I lack direct experience in multi-national operations.",
    [Context.PERSONAL]: "I need to consolidate $50k in debt, optimize my monthly administrative paperwork, and setup a trust for my children's education. Give me an administrative roadmap.",
    [Context.GENERAL]: "I'm feeling overwhelmed by 'complexity bloat' in my daily life. I have too many digital subscriptions, a cluttered schedule, and low productivity. I need a radical optimization strategy."
  };

  useEffect(() => {
    const saved = localStorage.getItem('insight_history');
    if (saved) {
      try { setState(prev => ({ ...prev, history: JSON.parse(saved) })); } catch (e) {}
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('insight_history', JSON.stringify(state.history));
  }, [state.history]);

  const changeView = (view: ViewType) => {
    setState(prev => ({ ...prev, activeView: view }));
    setSidebarOpen(false);
  };

  const handleConsult = useCallback(async () => {
    if (!input.trim()) return;
    setState(prev => ({ ...prev, isLoading: true, error: null }));
    try {
      const result = await analyzeInput(input, state.language, selectedContext);
      const newHistoryItem: HistoryItem = {
        id: crypto.randomUUID(),
        timestamp: Date.now(),
        input: input,
        result: result
      };
      setState(prev => ({ 
        ...prev, 
        result, 
        isLoading: false,
        history: [newHistoryItem, ...prev.history].slice(0, 50)
      }));
      setTimeout(() => {
        document.getElementById('result-brief')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } catch (err) {
      setState(prev => ({ ...prev, isLoading: false, error: err instanceof Error ? err.message : 'Analysis failed.' }));
    }
  }, [input, state.language, selectedContext]);

  const selectHistoryItem = (item: HistoryItem) => {
    setState(prev => ({ ...prev, result: item.result, activeView: 'strategy' }));
    setInput(item.input);
    setSidebarOpen(false);
  };

  const loadScenario = (ctx: Context) => {
    setSelectedContext(ctx);
    setInput(SAMPLE_SCENARIOS[ctx]);
  };

  const renderDashboard = () => {
    const counts = state.history.reduce((acc, item) => {
      acc[item.result.category] = (acc[item.result.category] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return (
      <div className="space-y-8 animate-in fade-in duration-500 pb-20">
        <div className="border-b border-slate-200 pb-6">
          <h2 className="text-3xl font-black text-slate-900 tracking-tight">System Overview</h2>
          <p className="text-slate-500 mt-1 italic">Real-time status of your global intelligence command center.</p>
        </div>

        {/* Top Metric Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {Object.values(Context).map((ctx) => (
            <div key={ctx} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col items-center text-center transition-all hover:border-purple-300 hover:shadow-md">
              <div className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center text-purple-900 mb-4 text-xl border border-slate-100">
                {ctx.includes('Personal') && '📄'}
                {ctx.includes('Career') && '🎓'}
                {ctx.includes('Business') && '💼'}
                {ctx.includes('General') && '🌐'}
              </div>
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 h-8 flex items-center leading-tight">{ctx}</h3>
              <span className="text-3xl font-black text-slate-900">{counts[ctx] || 0}</span>
              <div className="mt-2 flex items-center space-x-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                <span className="text-[9px] font-bold text-slate-400 uppercase">Synchronized</span>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Main Hero Control */}
          <div className="xl:col-span-2 relative h-96 rounded-[2.5rem] overflow-hidden shadow-2xl group border-4 border-white">
            <img 
              src="https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=1200" 
              className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-[10s]"
              alt="Professional Workspace"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-slate-900/90 via-slate-900/40 to-transparent p-12 flex flex-col justify-end">
              <div className="mb-6 flex items-center space-x-3">
                 <span className="px-3 py-1 bg-white/10 backdrop-blur-md rounded-full text-[9px] font-black text-white uppercase tracking-widest border border-white/20">Operational Velocity: 98%</span>
              </div>
              <h3 className="text-purple-400 font-bold uppercase tracking-[0.3em] text-[10px] mb-4">Central Processing Unit</h3>
              <p className="text-3xl text-white font-medium mb-8 leading-tight max-w-md serif">Turn raw life complexity into actionable executive intelligence.</p>
              <button 
                onClick={() => changeView('strategy')}
                className="w-fit px-10 py-5 bg-white text-slate-900 rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-purple-900 hover:text-white transition-all shadow-xl active:scale-95"
              >
                Launch Analysis Protocol
              </button>
            </div>
          </div>

          {/* Side Status Stack */}
          <div className="space-y-6">
            <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm flex flex-col justify-center">
              <h3 className="text-slate-400 font-bold uppercase tracking-widest text-[10px] mb-6">Archive Density</h3>
              <div className="flex items-baseline space-x-3 mb-4">
                <span className="text-6xl font-black text-slate-900 tracking-tighter">{state.history.length}</span>
                <span className="text-slate-400 text-sm font-semibold uppercase">Briefs</span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden mb-2">
                 <div className="bg-purple-600 h-full transition-all duration-1000" style={{ width: `${Math.min((state.history.length / 20) * 100, 100)}%` }}></div>
              </div>
              <p className="text-[10px] font-bold text-slate-400 uppercase">System Capacity: Optimal</p>
            </div>

            <div className="bg-slate-900 p-8 rounded-[2.5rem] shadow-xl text-white relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/20 rounded-full blur-3xl -mr-16 -mt-16"></div>
              <h3 className="text-purple-400 font-bold uppercase tracking-widest text-[10px] mb-4">Matrix Health</h3>
              <div className="space-y-4">
                 <div className="flex justify-between items-center">
                   <span className="text-xs font-medium text-slate-400">Response Latency</span>
                   <span className="text-xs font-bold text-emerald-400">240ms</span>
                 </div>
                 <div className="flex justify-between items-center">
                   <span className="text-xs font-medium text-slate-400">Context Window</span>
                   <span className="text-xs font-bold">128k</span>
                 </div>
                 <div className="flex justify-between items-center">
                   <span className="text-xs font-medium text-slate-400">Gemini Nodes</span>
                   <span className="text-xs font-bold text-purple-400">Active</span>
                 </div>
              </div>
              <div className="mt-6 pt-6 border-t border-white/10">
                 <div className="flex items-center space-x-2">
                   <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                   <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400">All Systems Nominal</span>
                 </div>
              </div>
            </div>
          </div>
        </div>

        <section>
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-bold text-slate-900">Recent Intelligence Records</h3>
            <button onClick={() => changeView('history')} className="text-xs font-black text-purple-900 uppercase tracking-widest hover:bg-purple-50 px-4 py-2 rounded-lg transition-all">View Archive</button>
          </div>
          <div className="grid grid-cols-1 gap-4">
            {state.history.slice(0, 3).map(item => (
              <div 
                key={item.id}
                onClick={() => selectHistoryItem(item)}
                className="flex items-center justify-between p-6 bg-white border border-slate-200 rounded-3xl hover:border-purple-400 hover:shadow-lg transition-all cursor-pointer group"
              >
                <div className="flex items-center space-x-6">
                  <div className="w-14 h-14 rounded-2xl bg-slate-50 flex items-center justify-center text-purple-900 group-hover:bg-purple-900 group-hover:text-white transition-all shadow-inner">
                    <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 truncate max-w-xs md:max-w-xl group-hover:text-purple-900 transition-colors">{item.input}</h4>
                    <div className="flex items-center space-x-3 mt-1.5">
                      <span className="text-[9px] font-black text-purple-700 uppercase bg-purple-50 px-2 py-0.5 rounded-md border border-purple-100">{item.result.category}</span>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{new Date(item.timestamp).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
                <div className="w-10 h-10 rounded-full flex items-center justify-center text-slate-300 group-hover:text-purple-900 group-hover:bg-purple-50 transition-all">
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" /></svg>
                </div>
              </div>
            ))}
            {state.history.length === 0 && (
              <div className="py-24 text-center text-slate-400 border-2 border-dashed border-slate-200 rounded-[3rem] bg-slate-50/50">
                <p className="font-medium">No intelligence records found in the Global Matrix.</p>
                <button onClick={() => changeView('strategy')} className="mt-4 text-xs font-black text-purple-900 uppercase tracking-widest hover:underline">Start First Consultation</button>
              </div>
            )}
          </div>
        </section>
      </div>
    );
  };

  const renderStrategy = () => (
    <div className="space-y-10 animate-in fade-in duration-500 pb-20">
      <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-8 md:p-12">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 mb-10">
            <div className="flex flex-wrap gap-4">
              <Dropdown 
                label="Functional Domain Hint" 
                options={Object.values(Context)} 
                selected={selectedContext} 
                onSelect={setSelectedContext} 
              />
              <div className="flex items-end">
                <LanguageSelector current={state.language} onSelect={(l) => setState(p => ({ ...p, language: l }))} />
              </div>
            </div>
            <div className="flex flex-col items-start lg:items-end">
               <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Demo Scenarios</span>
               <div className="flex flex-wrap gap-2">
                 {Object.values(Context).map(ctx => (
                   <button 
                    key={ctx} 
                    onClick={() => loadScenario(ctx)}
                    className="px-3 py-1.5 bg-slate-100 hover:bg-purple-900 hover:text-white rounded-lg text-[9px] font-black uppercase tracking-widest transition-all"
                   >
                     {ctx.split(' / ')[0]}
                   </button>
                 ))}
               </div>
            </div>
          </div>
          
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Describe your current situation or strategic requirement..."
            className="w-full h-56 p-8 text-lg text-slate-800 bg-slate-50 rounded-3xl border border-slate-200 focus:ring-4 focus:ring-purple-100 focus:border-purple-500 transition-all outline-none resize-none placeholder:text-slate-300 leading-relaxed shadow-inner"
          />

          <div className="mt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="flex items-center space-x-3 text-slate-400 text-xs italic font-medium">
               <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
               <span>Global Matrix Analytics Protocol Active</span>
            </div>
            <button
              onClick={handleConsult}
              disabled={state.isLoading || !input.trim()}
              className={`flex items-center justify-center space-x-3 px-12 py-5 rounded-2xl font-bold uppercase tracking-widest text-xs transition-all shadow-xl ${
                state.isLoading || !input.trim()
                  ? 'bg-slate-100 text-slate-300 cursor-not-allowed'
                  : 'bg-purple-900 text-white hover:bg-black shadow-purple-200 hover:-translate-y-1 active:translate-y-0'
              }`}
            >
              {state.isLoading ? (
                <div className="flex items-center space-x-3">
                   <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                   <span>Synthesizing Strategy...</span>
                </div>
              ) : (
                <><span>Process Insight</span><svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7-7 7" /></svg></>
              )}
            </button>
          </div>
        </div>
      </div>

      {state.result && !state.isLoading && (
        <div id="result-brief" className="space-y-10 animate-in fade-in slide-in-from-bottom-12 duration-700">
          {state.result.visualData && (
            <div className="w-full h-80 md:h-96 rounded-[3rem] overflow-hidden shadow-2xl relative border-8 border-white group">
              <img 
                src={state.result.visualData} 
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-[20s] ease-linear" 
                alt="AI Generated Strategic Concept"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-12">
                <div className="text-white">
                   <p className="text-[10px] font-black uppercase tracking-[0.5em] mb-2 text-purple-300">Visual Strategy Map</p>
                   <h2 className="serif text-3xl max-w-2xl leading-tight">A Conceptual Representation of Your Path Forward</h2>
                </div>
              </div>
            </div>
          )}

          <div className="bg-slate-900 p-10 rounded-[3rem] text-white flex flex-col md:flex-row md:items-center justify-between gap-8 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-purple-600/20 rounded-full blur-[100px] -mr-32 -mt-32"></div>
            <div className="z-10">
              <div className="flex items-center space-x-3 mb-2">
                <span className="px-3 py-1 bg-purple-600 rounded-full text-[10px] font-black uppercase tracking-widest">Identified Domain</span>
                <span className="text-purple-300 text-sm font-bold uppercase tracking-tight">{state.result.category}</span>
              </div>
              <h3 className="serif text-4xl">Strategic Briefing</h3>
              <p className="text-slate-400 text-sm font-medium mt-2 max-w-xl">Comprehensive analytical response generated via the Global Matrix framework.</p>
            </div>
            <div className="flex gap-4 z-10">
              <button onClick={() => window.print()} className="flex items-center space-x-3 px-8 py-4 bg-white/10 hover:bg-white/20 rounded-2xl text-xs font-bold uppercase transition-all border border-white/10 backdrop-blur-md group">
                <svg className="w-4 h-4 group-hover:translate-y-0.5 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                <span>Export Brief</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <SectionCard title="Understand" accentColor="bg-amber-400" icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}>
               <div className="space-y-8">
                 <p className="text-slate-800 text-lg italic border-l-4 border-amber-200 pl-5 font-medium leading-relaxed">
                   {state.result.understand.summary}
                 </p>
                 <div>
                   <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Diagnostic Analysis</h4>
                   <ul className="space-y-4">
                     {state.result.understand.criticalPoints.map((p, i) => (
                       <li key={i} className="flex space-x-3 text-sm text-slate-700 font-medium">
                         <span className="text-amber-500 font-bold">•</span>
                         <span>{p}</span>
                       </li>
                     ))}
                   </ul>
                 </div>
                 {state.result.understand.risks.length > 0 && (
                   <div className="bg-red-50 p-6 rounded-3xl border border-red-100">
                     <h4 className="text-[10px] font-black text-red-600 uppercase tracking-widest mb-4">Risk Exposure</h4>
                     <ul className="space-y-2">
                       {state.result.understand.risks.map((r, i) => (
                         <li key={i} className="flex space-x-2 text-xs text-red-700 font-bold items-start">
                           <span className="mt-0.5">⚠</span>
                           <span>{r}</span>
                         </li>
                       ))}
                     </ul>
                   </div>
                 )}
               </div>
            </SectionCard>

            <SectionCard title="Grow" accentColor="bg-emerald-400" icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>}>
               <div className="space-y-8">
                 <div>
                   <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Strategic Leverage</h4>
                   <p className="text-slate-900 text-xl font-black leading-tight">{state.result.grow.opportunity}</p>
                 </div>
                 <div>
                   <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Efficiency Catalysts</h4>
                   <ul className="space-y-4">
                     {state.result.grow.growthFactors.map((f, i) => (
                       <li key={i} className="flex space-x-3 text-sm text-slate-700 font-medium">
                         <span className="text-emerald-500 font-bold">✓</span>
                         <span>{f}</span>
                       </li>
                     ))}
                   </ul>
                 </div>
                 <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100 relative">
                   <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Core Rationale</h4>
                   <p className="text-sm text-slate-600 leading-relaxed italic">"{state.result.grow.strategicInsight}"</p>
                 </div>
               </div>
            </SectionCard>

            <SectionCard title="Act" accentColor="bg-purple-600" icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>}>
              <div className="space-y-8">
                 <div className="space-y-6">
                    {state.result.act.prioritySteps.map((step, i) => (
                      <div key={i} className="relative pl-12 border-l-2 border-slate-100 pb-4 last:pb-0">
                        <div className="absolute -left-[13px] top-0 w-6 h-6 rounded-full bg-purple-900 text-white text-[10px] font-black flex items-center justify-center shadow-lg">
                          {step.priority}
                        </div>
                        <h5 className="font-bold text-slate-900 text-sm mb-2">{step.action}</h5>
                        <p className="text-xs text-slate-500 leading-relaxed font-medium">{step.details}</p>
                      </div>
                    ))}
                 </div>
                 <div className="mt-8 p-8 bg-purple-50 rounded-[2.5rem] text-center border border-purple-100 flex flex-col items-center">
                    <div className="w-10 h-10 rounded-full bg-purple-900 text-white flex items-center justify-center mb-4">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>
                    </div>
                    <p className="text-[10px] font-black text-purple-900 uppercase tracking-[0.4em]">Execution Mandatory</p>
                 </div>
              </div>
            </SectionCard>
          </div>
        </div>
      )}
    </div>
  );

  const renderHistory = () => (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      <div className="border-b border-slate-200 pb-6 flex items-end justify-between">
        <div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight">Intelligence Vault</h2>
          <p className="text-slate-500 mt-1 italic">Structured archive of all Global Matrix operations.</p>
        </div>
        <div className="text-right">
          <span className="text-4xl font-black text-purple-900">{state.history.length}</span>
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Stored Briefs</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {state.history.map(item => (
          <div key={item.id} className="bg-white border border-slate-200 rounded-[2.5rem] hover:shadow-2xl hover:border-purple-200 transition-all flex flex-col h-full group relative overflow-hidden">
            {item.result.visualData && (
               <div className="h-40 overflow-hidden relative">
                  <img src={item.result.visualData} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700" alt="Result Concept" />
                  <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-transparent"></div>
               </div>
            )}
            <div className="p-8 flex-grow z-10">
              <div className="flex justify-between items-start mb-6">
                <span className="text-[9px] font-black text-purple-800 uppercase tracking-widest bg-purple-50 px-4 py-1.5 rounded-full border border-purple-100">
                  {item.result.category}
                </span>
                <button 
                  onClick={() => setState(p => ({ ...p, history: p.history.filter(h => h.id !== item.id) }))}
                  className="p-2 text-slate-200 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                </button>
              </div>
              <h3 className="font-bold text-slate-900 text-xl mb-4 line-clamp-2 leading-tight group-hover:text-purple-900 transition-colors">{item.input}</h3>
              <p className="text-sm text-slate-500 line-clamp-3 leading-relaxed mb-8 italic">"{item.result.understand.summary}"</p>
            </div>
            <div className="px-8 pb-8 flex items-center justify-between pt-8 border-t border-slate-50 z-10">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{new Date(item.timestamp).toLocaleDateString()}</span>
              <button 
                onClick={() => selectHistoryItem(item)}
                className="px-8 py-3 bg-purple-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-black transition-all shadow-lg"
              >
                Access Data
              </button>
            </div>
          </div>
        ))}
        {state.history.length === 0 && (
          <div className="col-span-full py-32 text-center text-slate-300 italic border-2 border-dashed border-slate-100 rounded-[3.5rem]">
             The Intelligence Vault is currently offline. No records found.
          </div>
        )}
      </div>
    </div>
  );

  const renderResources = () => (
    <div className="space-y-12 animate-in fade-in duration-500 pb-20">
      <div className="border-b border-slate-200 pb-6">
        <h2 className="text-3xl font-black text-slate-900 tracking-tight">Global Matrix Node</h2>
        <p className="text-slate-500 mt-1 italic">World-class knowledge repositories curated for executive optimization.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {[
          { 
            title: "Career & Education", 
            icon: "🎓", 
            desc: "Upskilling and institutional frameworks.",
            links: [
              { name: "Coursera Executive", url: "https://www.coursera.org" },
              { name: "LinkedIn Learning", url: "https://www.linkedin.com/learning" }
            ] 
          },
          { 
            title: "Business & Work", 
            icon: "💼", 
            desc: "Administrative and managerial mastery.",
            links: [
              { name: "McKinsey Insights", url: "https://www.mckinsey.com/quarterly" },
              { name: "HBR Global Hub", url: "https://hbr.org" }
            ] 
          },
          { 
            title: "Personal & Banking", 
            icon: "📄", 
            desc: "Financial literacy and administrative health.",
            links: [
              { name: "Bogleheads Financial", url: "https://www.bogleheads.org" },
              { name: "Investopedia Matrix", url: "https://www.investopedia.com" }
            ] 
          },
          { 
            title: "General Wisdom", 
            icon: "🌐", 
            desc: "Holistic advice and life strategy.",
            links: [
              { name: "Farnam Street", url: "https://fs.blog" },
              { name: "The School of Life", url: "https://theschooloflife.com" }
            ] 
          }
        ].map((category, i) => (
          <div key={i} className="bg-white border border-slate-200 rounded-[2.5rem] p-10 hover:shadow-2xl transition-all group flex flex-col h-full">
            <div className="text-5xl mb-8 group-hover:scale-110 transition-transform duration-500 text-center">{category.icon}</div>
            <h3 className="text-xl font-black text-slate-900 mb-3 text-center leading-tight">{category.title}</h3>
            <p className="text-slate-400 text-xs mb-8 leading-relaxed font-medium text-center">{category.desc}</p>
            <div className="space-y-3 mt-auto">
              {category.links.map((link, j) => (
                <a 
                  key={j} 
                  href={link.url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-4 rounded-xl bg-slate-50 border border-slate-100 text-slate-700 hover:bg-purple-900 hover:text-white transition-all group/link"
                >
                  <span className="font-bold text-[9px] uppercase tracking-widest">{link.name}</span>
                  <svg className="w-4 h-4 opacity-0 group-hover/link:opacity-100 transition-opacity" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                  </svg>
                </a>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans selection:bg-purple-100 selection:text-purple-900">
      <header className="fixed top-0 left-0 right-0 h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 z-[60] shadow-sm">
        <div className="flex items-center space-x-3">
          <button 
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="lg:hidden p-2 -ml-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={sidebarOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} />
            </svg>
          </button>
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-purple-900 rounded-lg flex items-center justify-center text-white">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M11 3a1 1 0 10-2 0v1a1 1 0 102 0V3zM15.657 5.757a1 1 0 00-1.414-1.414l-.707.707a1 1 0 001.414 1.414l.707-.707zM18 10a1 1 0 01-1 1h-1a1 1 0 110-2h1a1 1 0 011 1zM5.05 6.464A1 1 0 106.464 5.05l-.707-.707a1 1 0 00-1.414 1.414l.707.707zM5 10a1 1 0 01-1 1H3a1 1 0 110-2h1a1 1 0 011 1zM8 16v-1a1 1 0 112 0v1a1 1 0 11-2 0zM13.536 14.243a1 1 0 011.414 1.414l-.707.707a1 1 0 01-1.414-1.414l.707-.707zM16.243 5.05a1 1 0 10-1.414 1.414l.707.707a1 1 0 001.414-1.414l-.707-.707" /></svg>
            </div>
            <span className="text-xl font-black tracking-tighter text-slate-900">InsightAI</span>
          </div>
          <div className="hidden md:flex items-center ml-4">
            <div className="flex items-center space-x-2 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100 group">
              <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse group-hover:scale-125 transition-transform"></div>
              <span className="text-[10px] font-black text-emerald-700 uppercase tracking-widest">Golden Prompt: Active</span>
            </div>
          </div>
        </div>
        <div className="hidden sm:flex items-center space-x-4">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Global Matrix v5.0</p>
          <div className="w-px h-6 bg-slate-200"></div>
          <p className="text-xs font-bold text-slate-800">Sayali Ghadigaonkar</p>
        </div>
      </header>

      <div className="flex flex-1 pt-16">
        {sidebarOpen && (
          <div 
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40 lg:hidden transition-opacity"
          />
        )}

        <aside className={`
          fixed inset-y-0 left-0 transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} 
          lg:translate-x-0 lg:static lg:block lg:w-80 
          bg-white border-r border-slate-200 transition-transform duration-300 ease-in-out z-50 
          pt-20 lg:pt-8 p-8 overflow-y-auto
        `}>
          <div className="space-y-1">
            <p className="px-4 text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] mb-6">Matrix Navigation</p>
            <SidebarLink 
              label="System Overview" 
              active={state.activeView === 'dashboard'} 
              onClick={() => changeView('dashboard')} 
              icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>} 
            />
            <SidebarLink 
              label="New Strategic Brief" 
              active={state.activeView === 'strategy'} 
              onClick={() => changeView('strategy')} 
              icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>} 
            />
            <SidebarLink 
              label="Intelligence Vault" 
              active={state.activeView === 'history'} 
              onClick={() => changeView('history')} 
              icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>} 
            />
            <SidebarLink 
              label="Global Matrix Node" 
              active={state.activeView === 'resources'} 
              onClick={() => changeView('resources')} 
              icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>} 
            />
          </div>

          <div className="mt-12 pt-12 border-t border-slate-100 space-y-6">
             <div className="bg-purple-50 p-6 rounded-3xl border border-purple-100 relative overflow-hidden group">
               <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:opacity-20 transition-opacity">
                 <svg className="w-12 h-12 text-purple-900" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" /></svg>
               </div>
               <p className="text-[10px] font-black text-purple-400 uppercase tracking-widest mb-1">Matrix Connection</p>
               <div className="flex items-center space-x-3">
                 <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse"></div>
                 <p className="text-xs font-black text-purple-900 uppercase">System Active</p>
               </div>
             </div>
          </div>

          <div className="mt-8 flex items-center space-x-4 px-3 py-4 bg-slate-50 rounded-3xl border border-slate-100 group hover:border-purple-200 transition-all">
             <div className="w-12 h-12 rounded-2xl overflow-hidden shadow-xl transform group-hover:rotate-6 transition-transform duration-500 border-2 border-purple-900">
               <img src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=100" alt="Sayali" className="w-full h-full object-cover" />
             </div>
             <div>
               <p className="text-xs font-black text-slate-800 uppercase tracking-widest">Sayali Ghadigaonkar</p>
               <p className="text-[10px] font-bold text-slate-400">Strategist Premium</p>
             </div>
           </div>
        </aside>

        <main className="flex-1 overflow-x-hidden p-6 md:p-12 lg:p-20">
          <div className="max-w-7xl mx-auto w-full">
            {state.error && (
              <div className="mb-10 bg-red-50 border border-red-100 p-8 rounded-[2rem] flex items-center justify-between text-red-900 shadow-xl animate-in slide-in-from-top-4 duration-500">
                <div className="flex items-center space-x-6">
                  <div className="w-12 h-12 rounded-full bg-red-600 text-white flex items-center justify-center font-bold text-xl shadow-lg">!</div>
                  <p className="font-bold text-base">{state.error}</p>
                </div>
                <button onClick={() => setState(p => ({ ...p, error: null }))} className="text-red-300 hover:text-red-900 text-3xl font-light">×</button>
              </div>
            )}

            {state.activeView === 'dashboard' && renderDashboard()}
            {state.activeView === 'strategy' && renderStrategy()}
            {state.activeView === 'history' && renderHistory()}
            {state.activeView === 'resources' && renderResources()}
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;
