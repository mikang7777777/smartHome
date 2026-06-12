import { useState } from 'react';
import { GraduationCap, Zap, Database, Cpu, Sparkles } from 'lucide-react';
import { TabType } from './types';
import AiTutor from './components/AiTutor';
import AlgorithmVisualizer from './components/AlgorithmVisualizer';
import LogicGates from './components/LogicGates';
import DataStructures from './components/DataStructures';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>('home');

  return (
    <div className="w-full min-h-screen bg-slate-950 flex justify-center items-center" id="app-viewport">
      {/* Mobile Shell Frame */}
      <div className="w-full max-w-[480px] h-screen bg-slate-900 flex flex-col relative overflow-hidden border-x border-slate-800/80 shadow-2xl shadow-indigo-950/20" id="mobile-shell">
        
        {/* Immersive Top Bar Header */}
        <header className="bg-slate-950/90 backdrop-blur-md border-b border-slate-800/70 py-3.5 px-4 flex items-center justify-between shrink-0 sticky top-0 z-50" id="app-header">
          <div className="flex items-center gap-2" id="header-branding">
            <div className="w-6 h-6 bg-indigo-600 rounded-lg flex items-center justify-center shadow-inner" id="brand-logo">
              <Cpu className="w-3.5 h-3.5 text-white animate-pulse" />
            </div>
            <div>
              <h1 className="text-sm font-black tracking-tight text-white flex items-center gap-1">
                정보EDU <span className="text-[9px] text-indigo-400 font-bold px-1 py-0.5 rounded bg-indigo-500/10">3.0 vPWA</span>
              </h1>
              <p className="text-[9px] text-slate-500 font-bold tracking-tight">컴퓨터교육 임용 & 실습 모바일 교재</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 px-2.5 py-1 rounded-full text-[9px] text-slate-300 font-bold select-none" id="career-tag">
            <Sparkles className="w-2.5 h-2.5 text-amber-400 fill-amber-400" />
            <span>고교 정보 단원 연계</span>
          </div>
        </header>

        {/* Core Component Tab Panels (Main Viewport) */}
        <main className="flex-1 overflow-hidden" id="tab-viewport">
          {activeTab === 'home' && <AiTutor />}
          {activeTab === 'sorting' && <AlgorithmVisualizer />}
          {activeTab === 'logic' && <LogicGates />}
          {activeTab === 'structures' && <DataStructures />}
        </main>

        {/* BOTTOM NAVIGATION TABS */}
        <nav className="bg-slate-950/95 backdrop-blur-md border-t border-slate-800/80 py-2 px-1 flex shrink-0 justify-around items-center sticky bottom-0 z-50" id="bottom-navbar">
          {/* TAB 1: AI TUTOR (HOME) */}
          <button
            id="tab-btn-home"
            onClick={() => setActiveTab('home')}
            className={`flex flex-col items-center justify-center flex-1 py-1 transition ${
              activeTab === 'home' ? 'text-indigo-400 scale-105' : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            <GraduationCap className="w-5 h-5 pointer-events-none" />
            <span className="text-[9px] font-bold mt-1">AI 정보교사</span>
          </button>

          {/* TAB 2: ALGORITHM SORTING */}
          <button
            id="tab-btn-sorting"
            onClick={() => setActiveTab('sorting')}
            className={`flex flex-col items-center justify-center flex-1 py-1 transition ${
              activeTab === 'sorting' ? 'text-indigo-400 scale-105' : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            <Cpu className="w-5 h-5 pointer-events-none" />
            <span className="text-[9px] font-bold mt-1">알고리즘 정렬</span>
          </button>

          {/* TAB 3: LOGIC CIRCUITS */}
          <button
            id="tab-btn-logic"
            onClick={() => setActiveTab('logic')}
            className={`flex flex-col items-center justify-center flex-1 py-1 transition ${
              activeTab === 'logic' ? 'text-indigo-400 scale-105' : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            <Zap className="w-5 h-5 pointer-events-none" />
            <span className="text-[9px] font-bold mt-1">2진수/회로</span>
          </button>

          {/* TAB 4: DATA STRUCTURES */}
          <button
            id="tab-btn-structures"
            onClick={() => setActiveTab('structures')}
            className={`flex flex-col items-center justify-center flex-1 py-1 transition ${
              activeTab === 'structures' ? 'text-indigo-400 scale-105' : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            <Database className="w-5 h-5 pointer-events-none" />
            <span className="text-[9px] font-bold mt-1">자료구조</span>
          </button>
        </nav>

      </div>
    </div>
  );
}
