import { useState, useEffect } from 'react';
import { ToggleLeft, ToggleRight, Zap, Target, Trophy, HelpCircle, CheckCircle2 } from 'lucide-react';
import { motion } from 'motion/react';
import { GateType } from '../types';

export default function LogicGates() {
  // Logic Gate simulator states
  const [gateType, setGateType] = useState<GateType>('AND');
  const [inputA, setInputA] = useState<boolean>(false);
  const [inputB, setInputB] = useState<boolean>(false);
  const [gateOutput, setGateOutput] = useState<boolean>(false);

  // Binary Matcher Game states
  const [targetDecimal, setTargetDecimal] = useState<number>(5);
  const [userBits, setUserBits] = useState<boolean[]>([false, false, false, false]); // values [8, 4, 2, 1]
  const [score, setScore] = useState<number>(0);
  const [gameResult, setGameResult] = useState<'playing' | 'correct'>('playing');

  // Compute logic gate output whenever inputs or gate type changes
  useEffect(() => {
    let out = false;
    switch (gateType) {
      case 'AND':
        out = inputA && inputB;
        break;
      case 'OR':
        out = inputA || inputB;
        break;
      case 'NOT':
        out = !inputA; // NOT only uses Input A
        break;
      case 'XOR':
        out = inputA !== inputB;
        break;
    }
    setGateOutput(out);
  }, [gateType, inputA, inputB]);

  // Binary game calculations
  const bitWeights = [8, 4, 2, 1];
  const currentUserDecimal = userBits.reduce((sum, bit, idx) => sum + (bit ? bitWeights[idx] : 0), 0);

  // Load new binary target
  const nextGameChallenge = () => {
    const newTarget = Math.floor(Math.random() * 15) + 1; // 1 to 15
    setTargetDecimal(newTarget);
    setUserBits([false, false, false, false]);
    setGameResult('playing');
  };

  // Run initial challenge
  useEffect(() => {
    nextGameChallenge();
  }, []);

  // Toggle user bit switch
  const toggleUserBit = (index: number) => {
    if (gameResult === 'correct') return;
    const newBits = [...userBits];
    newBits[index] = !newBits[index];
    setUserBits(newBits);

    // Check if matching target
    const newSum = newBits.reduce((sum, b, idx) => sum + (b ? bitWeights[idx] : 0), 0);
    if (newSum === targetDecimal) {
      setGameResult('correct');
      setScore((prev) => prev + 10);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 text-slate-100 px-4 pb-20 justify-start overflow-y-auto" id="logic-gates-root">
      {/* SECTION 1: LOGIC GATES STUDY */}
      <div className="mt-4 flex items-center gap-1.5" id="header-gate">
        <Zap className="w-4 h-4 text-amber-400" />
        <h3 className="text-xs font-bold uppercase text-amber-400 tracking-wider">교과 1. 2진 연산과 논리 회로 실습</h3>
      </div>

      <div className="mt-2 bg-slate-800/90 border border-slate-700/80 p-3.5 rounded-2xl flex flex-col" id="simulator-card">
        <p className="text-[10px] text-slate-400 leading-normal mb-1">
          논리 게이트는 0(거짓)과 1(참) 입력을 받아 기본 전자기 신호를 다루는 소자입니다. 직접 신호 스위치를 눌러 출력 램프의 불을 켜 보세요.
        </p>

        {/* Gate Selectors */}
        <div className="grid grid-cols-4 gap-1.5 bg-slate-950 p-1 rounded-xl mt-2" id="sim-gate-selectors">
          {(['AND', 'OR', 'NOT', 'XOR'] as GateType[]).map((gt) => (
            <button
              key={gt}
              id={`gt-btn-${gt}`}
              onClick={() => setGateType(gt)}
              className={`py-1.5 text-[10px] font-extrabold rounded-lg transition-all ${
                gateType === gt
                  ? 'bg-amber-500 text-slate-950 shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {gt}
            </button>
          ))}
        </div>

        {/* Gate Diagram Area */}
        <div className="mt-4 bg-slate-950/80 border border-slate-800 rounded-xl p-4 flex items-center justify-between min-h-[140px]" id="flow-diagram">
          {/* Inputs Panel */}
          <div className="flex flex-col gap-4 w-1/4" id="inputs-panel-A">
            {/* Input A Switch */}
            <div className="flex flex-col items-center">
              <span className="text-[10px] text-slate-400 font-semibold mb-1">입력 A</span>
              <button
                id="toggle-btn-A"
                onClick={() => setInputA(!inputA)}
                className={`flex flex-col items-center p-1 rounded-md transition ${inputA ? 'text-amber-400' : 'text-slate-600'}`}
              >
                {inputA ? <ToggleRight className="w-8 h-8 pointer-events-none" /> : <ToggleLeft className="w-8 h-8 pointer-events-none" />}
                <span className="text-[10px] font-black">{inputA ? '1 (ON)' : '0 (OFF)'}</span>
              </button>
            </div>

            {/* Input B Switch */}
            {gateType !== 'NOT' && (
              <div className="flex flex-col items-center">
                <span className="text-[10px] text-slate-400 font-semibold mb-1">입력 B</span>
                <button
                  id="toggle-btn-B"
                  onClick={() => setInputB(!inputB)}
                  className={`flex flex-col items-center p-1 rounded-md transition ${inputB ? 'text-amber-400' : 'text-slate-600'}`}
                >
                  {inputB ? <ToggleRight className="w-8 h-8 pointer-events-none" /> : <ToggleLeft className="w-8 h-8 pointer-events-none" />}
                  <span className="text-[10px] font-black">{inputB ? '1 (ON)' : '0 (OFF)'}</span>
                </button>
              </div>
            )}
          </div>

          {/* Logic Gate Graphic */}
          <div className="flex-1 flex flex-col items-center justify-center relative px-2" id="sim-gate-representation">
            <div className="text-[10px] text-slate-500 font-bold mb-1">회로 논리</div>
            <div className="px-4 py-2 border-2 border-slate-600 rounded-xl bg-slate-800 text-center flex flex-col justify-center items-center font-black text-xs text-slate-200 select-none shadow">
              <span className="text-amber-400 text-base">{gateType}</span>
              <span className="text-[9px] text-slate-400 mt-0.5">
                {gateType === 'AND' && '논리곱 (A ∙ B)'}
                {gateType === 'OR' && '논리합 (A + B)'}
                {gateType === 'NOT' && '논리부정 (A \')'}
                {gateType === 'XOR' && '배타적 논리합 (A ⊕ B)'}
              </span>
            </div>
          </div>

          {/* Outputs Panel */}
          <div className="flex flex-col items-center justify-center w-1/4" id="outputs-panel">
            <span className="text-[10px] text-slate-400 font-semibold mb-1">출력 결과</span>

            {/* Simulated shining LED Bulb */}
            <div className="flex flex-col items-center" id="led-indicator">
              <div
                id="bulb-geom"
                className={`w-10 h-10 rounded-full border-2 transition-all duration-300 flex items-center justify-center shadow-lg ${
                  gateOutput
                    ? 'bg-amber-400 border-amber-300 shadow-amber-500/80 scale-105'
                    : 'bg-slate-800 border-slate-700 shadow-black'
                }`}
                style={{
                  boxShadow: gateOutput ? '0 0 16px rgba(245, 158, 11, 0.9)' : 'none'
                }}
              >
                <Zap className={`w-5 h-5 ${gateOutput ? 'text-amber-950 animate-pulse' : 'text-slate-600'}`} />
              </div>
              <span className={`text-[10px] font-black mt-2 ${gateOutput ? 'text-amber-400' : 'text-slate-500'}`}>
                {gateOutput ? '1 (전류 흐름)' : '0 (전기 차단)'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 2: BINARY VS DECIMAL WORKSHOP */}
      <div className="mt-5 flex items-center gap-1.5" id="header-binary">
        <Target className="w-4 h-4 text-emerald-400" />
        <h3 className="text-xs font-bold uppercase text-emerald-400 tracking-wider">교과 2. 2진수 비트 트레이닝 게임</h3>
      </div>

      <div className="mt-2 bg-slate-800/90 border border-slate-700/80 p-3.5 rounded-2xl flex flex-col" id="binary-card">
        {/* Game Info Board */}
        <div className="flex justify-between items-center bg-slate-950 p-2.5 rounded-xl text-xs" id="game-info-board">
          <div className="flex items-center gap-1">
            <Trophy className="w-3.5 h-3.5 text-yellow-500" />
            <span>수업 누적 점수: <b>{score}점</b></span>
          </div>
          <div className="text-[10px] text-emerald-400 border border-emerald-500/50 bg-emerald-500/10 px-2 py-0.5 rounded-full" id="cur-bits-badge">
            4-Bit 연습
          </div>
        </div>

        {/* Goal Indicator */}
        <div className="mt-3 bg-slate-900 border border-slate-700 rounded-xl p-3 flex items-center justify-between" id="goal-container">
          <div id="target-label">
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wide">미션 목표 10진수</p>
            <p className="text-2xl font-black text-rose-400" id="anim-target-num">{targetDecimal}</p>
          </div>
          <div className="text-right" id="user-sum-label">
            <p className="text-[10px] text-slate-400 font-bold">학생이 스위치로 합친 값</p>
            <p className={`text-2xl font-black tracking-normal transition-all ${
              currentUserDecimal === targetDecimal ? 'text-emerald-400 animate-pulse scale-105' : 'text-indigo-400'
            }`} id="user-sum-num">
              {currentUserDecimal}
            </p>
          </div>
        </div>

        {/* Interactive Bit Weights Sliders / Clickers */}
        <div className="mt-4 flex gap-2" id="binary-switches-row">
          {userBits.map((bit, idx) => (
            <button
              key={idx}
              id={`bit-toggle-${idx}`}
              onClick={() => toggleUserBit(idx)}
              disabled={gameResult === 'correct'}
              className={`flex-1 p-2 rounded-xl border flex flex-col items-center justify-between min-h-[90px] transition-all duration-200 select-none ${
                bit
                  ? 'bg-indigo-600 border-indigo-400 shadow-md ring-2 ring-indigo-500/30 text-white'
                  : 'bg-slate-950 border-slate-800 text-slate-500 hover:border-slate-700'
              }`}
            >
              <div className="text-center">
                <span className="text-[9px] text-slate-400 font-bold uppercase block">Weight</span>
                <span className="text-sm font-black">{bitWeights[idx]}</span>
              </div>

              <div className={`w-3.5 h-3.5 rounded-full transition ${bit ? 'bg-indigo-300' : 'bg-slate-800'}`} />

              <span className="text-[11px] font-extrabold font-mono tracking-tight">
                {bit ? '1 (ON)' : '0 (OFF)'}
              </span>
            </button>
          ))}
        </div>

        {/* Binary output translation footer */}
        <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400 bg-slate-950 p-2 rounded-md" id="bin-string-box">
          <span>변환된 2진 비트:</span>
          <span className="font-mono font-black text-indigo-400 select-all tracking-widest text-xs">
            {userBits.map(b => b ? '1' : '0').join('')}₍₂₎
          </span>
        </div>

        {/* Feedback Area */}
        <div className="mt-3 min-h-[50px] flex items-center justify-center" id="game-feedback-box">
          {gameResult === 'correct' ? (
            <motion.div
              id="correct-motion-card"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="w-full bg-emerald-500/10 border border-emerald-500/40 p-2.5 rounded-xl flex items-center justify-between"
            >
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span className="text-xs font-bold text-emerald-300">정답입니다! 2진수 조합 성공 (+10점)</span>
              </div>
              <button
                id="next-challenge-btn"
                onClick={nextGameChallenge}
                className="bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-black px-3 py-1 rounded"
              >
                다음 문제 보기
              </button>
            </motion.div>
          ) : (
            <div className="flex items-center gap-1.5 text-xs text-slate-400 text-center justify-center p-2" id="hint-msg">
              <HelpCircle className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
              <span>각 자리 가중치(8, 4, 2, 1)의 값을 더해 10진수 {targetDecimal}을 만들어보세요.</span>
            </div>
          )}
        </div>
      </div>

      {/* Info Core Curriculum Meta block */}
      <div className="mt-4 bg-slate-800/50 p-3 rounded-xl border border-slate-700/60 text-[10px] text-slate-400 leading-relaxed" id="info-curriculum-panel">
        <span className="font-bold text-slate-300 block mb-1">📖 고등학교 ｢정보｣ 교육과정 연계성</span>
        정보 교과 '자료의 표현' 단원에서는 <b>메모리의 최소 단위 비트(Bit)</b> 및 <b>2진법 디지털 표현</b> 전반을 교육합니다. 본 교재는 손가락 조작을 활용해 2진 소양을 체득할 수 있어 실제 고교 현장 연구 논문 실험 등에서 학습 효율 증명을 입증할 만한 주제입니다.
      </div>
    </div>
  );
}
