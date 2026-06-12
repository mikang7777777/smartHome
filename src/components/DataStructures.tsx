import { useState } from 'react';
import { Database, ArrowDown, ArrowUp, Plus, Minus, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ElementNode {
  id: string;
  value: number;
}

export default function DataStructures() {
  const [structureType, setStructureType] = useState<'stack' | 'queue'>('stack');
  
  // States of Stack elements
  const [stack, setStack] = useState<ElementNode[]>([
    { id: 'node-1', value: 37 },
    { id: 'node-2', value: 85 }
  ]);
  
  // States of Queue elements
  const [queue, setQueue] = useState<ElementNode[]>([
    { id: 'q-1', value: 14 },
    { id: 'q-2', value: 59 },
    { id: 'q-3', value: 72 }
  ]);

  const [lastAction, setLastAction] = useState<string>("준비 완료");

  // Stack operation: Push (Insert top)
  const handlePush = () => {
    if (stack.length >= 5) {
      setLastAction("⚠️ 스택 포화 상태입니다 (오버플로우 방지)!");
      return;
    }
    const val = Math.floor(Math.random() * 90) + 10;
    const newNode: ElementNode = {
      id: `stack-${Date.now()}`,
      value: val
    };
    setStack([newNode, ...stack]); // Insert at index 0 (visual top)
    setLastAction(`Push(${val}): 스택 맨 위에 값 ${val}을 밀어 넣었습니다.`);
  };

  // Stack operation: Pop (Remove top)
  const handlePop = () => {
    if (stack.length === 0) {
      setLastAction("⚠️ 스택이 비어 있습니다 (언더플로우 방지)!");
      return;
    }
    const popped = stack[0];
    setStack(stack.slice(1));
    setLastAction(`Pop(): 스택 최상단에서 값 ${popped.value}을 추출했습니다.`);
  };

  // Queue operation: Enqueue (Insert tail)
  const handleEnqueue = () => {
    if (queue.length >= 5) {
      setLastAction("⚠️ 큐 가득 참 (오버플로우 방지)!");
      return;
    }
    const val = Math.floor(Math.random() * 90) + 10;
    const newNode: ElementNode = {
      id: `queue-${Date.now()}`,
      value: val
    };
    setQueue([...queue, newNode]); // Insert at end (rear)
    setLastAction(`Enqueue(${val}): 큐의 맨 뒤 대기열에 값 ${val}이 입장했습니다.`);
  };

  // Queue operation: Dequeue (Remove head)
  const handleDequeue = () => {
    if (queue.length === 0) {
      setLastAction("⚠️ 큐가 비어 있습니다 (언더플로우 방지)!");
      return;
    }
    const dequeued = queue[0];
    setQueue(queue.slice(1));
    setLastAction(`Dequeue(): 큐의 맨 앞 대기자 ${dequeued.value}이(가) 서빙 완료하여 나갔습니다.`);
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 text-slate-100 px-4 pb-20 justify-start overflow-y-auto" id="ds-root">
      {/* Tab select stack or queue */}
      <div className="mt-4 flex flex-col gap-2">
        <label className="text-sm font-semibold text-slate-400" id="ds-label">💼 자료구조 모델 분류 선택</label>
        <div className="grid grid-cols-2 bg-slate-800 p-1 rounded-xl" id="ds-selector-grid">
          <button
            id="stack-mode-btn"
            onClick={() => { setStructureType('stack'); setLastAction("스택(Stack) 시뮬레이터로 전환됨"); }}
            className={`py-2 px-1 text-xs font-bold rounded-lg transition-all ${
              structureType === 'stack'
                ? 'bg-violet-600 text-white shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            스택 (Stack)
          </button>
          <button
            id="queue-mode-btn"
            onClick={() => { setStructureType('queue'); setLastAction("큐(Queue) 시뮬레이터로 전환됨"); }}
            className={`py-2 px-1 text-xs font-bold rounded-lg transition-all ${
              structureType === 'queue'
                ? 'bg-indigo-600 text-white shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            큐 (Queue)
          </button>
        </div>
      </div>

      {/* Simulator Frame Card */}
      <div className="mt-4 bg-slate-800/90 border border-slate-700 p-4 rounded-2xl flex flex-col h-[320px] justify-between relative" id="ds-stage-card">
        {/* Metaphor Indicator Badge */}
        <div className="flex justify-between items-center text-[10px] text-slate-400 border-b border-slate-700/60 pb-2 mb-2" id="ds-header-info">
          <span className="font-extrabold uppercase text-slate-300">
            {structureType === 'stack' ? '📥 LIFO (후입선출) 구조' : '↔️ FIFO (선입선출) 구조'}
          </span>
          <span className="text-indigo-400 font-bold bg-indigo-500/10 px-2 py-0.5 rounded-full select-none">
            {structureType === 'stack' ? '은유: 프링글스 통, 뒤로가기' : '은유: 식당 줄서기, 인쇄 작업'}
          </span>
        </div>

        {/* Dynamic visual box */}
        <div className="flex-1 flex items-center justify-center relative p-2" id="ds-canvas">
          {structureType === 'stack' ? (
            /* STACK GRAPHIC: Vertical Cylinder with values piling bottom up */
            <div className="w-44 border-r-3 border-l-3 border-b-3 border-slate-600 bg-slate-950/60 h-44 rounded-b-xl flex flex-col justify-end p-2 gap-1.5 relative" id="stack-cylinder">
              {/* Stack top boundary indicator */}
              <div className="absolute top-0 left-0 right-0 border-t border-dashed border-slate-800 text-[8px] text-center text-slate-500" id="stack-top-bound">
                TOP 입출구 (한쪽만 개방)
              </div>
              <AnimatePresence mode="popLayout" id="stack-animate-presence">
                {stack.map((item, idx) => (
                  <motion.div
                    key={item.id}
                    id={`stack-node-${item.id}`}
                    initial={{ y: -60, opacity: 0, scale: 0.8 }}
                    animate={{ y: 0, opacity: 1, scale: 1 }}
                    exit={{ y: -60, opacity: 0, scale: 0.8 }}
                    transition={{ type: 'spring', stiffness: 200, damping: 18 }}
                    className={`h-6.5 rounded-lg flex items-center justify-between px-3 text-xs font-bold text-white shadow border ${
                      idx === 0 
                        ? 'bg-gradient-to-r from-violet-600 to-indigo-600 border-violet-400 ring-2 ring-violet-400/50' 
                        : 'bg-slate-800 border-slate-700 text-slate-300'
                    }`}
                  >
                    <span className="text-[10px] font-mono text-slate-400">
                      {idx === 0 ? '★ TOP' : `idx [${stack.length - 1 - idx}]`}
                    </span>
                    <span className="text-sm font-black">{item.value}</span>
                  </motion.div>
                ))}
              </AnimatePresence>
              {stack.length === 0 && (
                <div className="flex flex-col items-center justify-center h-full gap-1 text-slate-600 text-xs" id="empty-stack-guide">
                  <Database className="w-5 h-5 opacity-40 animate-pulse" />
                  <span>스택이 비어 있습니다.</span>
                </div>
              )}
            </div>
          ) : (
            /* QUEUE GRAPHIC: Horizontal tunnel */
            <div className="w-full flex flex-col justify-center gap-1.5" id="queue-graphics-wrapper">
              <div className="flex justify-between items-center text-[8px] text-slate-500 px-3 uppercase tracking-wider" id="queue-labels">
                <span>◀ DEQUEUE (출구 / FRONT)</span>
                <span>▼ ENQUEUE (입구 / REAR)</span>
              </div>
              <div className="h-16 w-full border-t-3 border-b-3 border-slate-600 bg-slate-950/60 rounded-lg flex items-center justify-start p-2 gap-1.5 relative overflow-x-auto" id="queue-tunnel">
                <AnimatePresence mode="popLayout" id="queue-animate-presence">
                  {queue.map((item, idx) => (
                    <motion.div
                      key={item.id}
                      id={`queue-node-${item.id}`}
                      initial={{ x: 80, opacity: 0, scale: 0.8 }}
                      animate={{ x: 0, opacity: 1, scale: 1 }}
                      exit={{ x: -80, opacity: 0, scale: 0.8 }}
                      transition={{ type: 'spring', stiffness: 200, damping: 18 }}
                      className={`h-11 w-14 max-w-14 rounded-lg flex flex-col items-center justify-center p-1 font-bold text-white text-xs shrink-0 shadow border ${
                        idx === 0 
                          ? 'bg-gradient-to-b from-indigo-600 to-blue-600 border-indigo-400 ring-2 ring-indigo-400/50' 
                          : 'bg-slate-800 border-slate-700 text-slate-300'
                      }`}
                    >
                      <span className="text-[8px] text-slate-400 leading-none">
                        {idx === 0 ? '★ FRONT' : idx === queue.length - 1 ? 'REAR' : `idx [${idx}]`}
                      </span>
                      <span className="text-xs font-black mt-0.5">{item.value}</span>
                    </motion.div>
                  ))}
                </AnimatePresence>
                {queue.length === 0 && (
                  <div className="flex flex-col items-center justify-center w-full gap-1 text-slate-600 text-xs" id="empty-queue-guide">
                    <Database className="w-5 h-5 opacity-40 animate-pulse" />
                    <span>큐가 비어 있습니다.</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Action Logger Panel */}
        <div className="bg-slate-950 border border-slate-800/80 p-2.5 rounded-xl flex items-center gap-2 text-xs font-mono font-medium text-indigo-300" id="action-logger">
          <Info className="w-4 h-4 text-indigo-400 shrink-0" />
          <span className="line-clamp-1" id="logger-text">{lastAction}</span>
        </div>
      </div>

      {/* Button Ops Controls Area */}
      <div className="mt-4 grid grid-cols-2 gap-3" id="ds-ops-grid">
        {structureType === 'stack' ? (
          <>
            <button
              id="push-btn"
              onClick={handlePush}
              className="bg-violet-600 hover:bg-violet-500 text-white font-extrabold p-3 rounded-xl flex items-center justify-center gap-2 text-xs shadow-md transition"
            >
              <Plus className="w-4 h-4" /> Push (밀어넣기)
            </button>
            <button
              id="pop-btn"
              onClick={handlePop}
              className="bg-slate-800 hover:bg-slate-700 text-rose-400 font-extrabold p-3 rounded-xl border border-slate-700 flex items-center justify-center gap-2 text-xs transition"
            >
              <Minus className="w-4 h-4" /> Pop (꺼내기)
            </button>
          </>
        ) : (
          <>
            <button
              id="enqueue-btn"
              onClick={handleEnqueue}
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold p-3 rounded-xl flex items-center justify-center gap-2 text-xs shadow-md transition"
            >
              <Plus className="w-4 h-4" /> Enqueue (입대기)
            </button>
            <button
              id="dequeue-btn"
              onClick={handleDequeue}
              className="bg-slate-800 hover:bg-slate-700 text-amber-400 font-extrabold p-3 rounded-xl border border-slate-700 flex items-center justify-center gap-2 text-xs transition"
            >
              <Minus className="w-4 h-4" /> Dequeue (출소)
            </button>
          </>
        )}
      </div>

      {/* Conceptual Explanation Block */}
      <div className="mt-4 bg-slate-800/50 p-3.5 rounded-xl border border-slate-700/60" id="ds-desc-panel">
        <span className="text-[10px] font-semibold text-slate-300 uppercase block mb-1">💡 정보임용 기출 & 교육 핵심전략</span>
        <div className="text-[10px] text-slate-400 leading-normal gap-1 flex flex-col" id="ds-desc-content">
          <p>
            1. <b>스택 (Stack)</b>: 가장 최근에 저장한 데이터를 가장 먼저 꺼내는 구조로, <b>함수 호출 구조(Call Stack)</b>, <b>재귀함수 실행</b>, 브라우저 뒤로가기 실행 등의 핵심 구버전 알고리즘 설계에 기용됩니다.
          </p>
          <p className="mt-1">
            2. <b>큐 (Queue)</b>: 먼저 대기한 데이터를 가장 먼저 처리하는 대칭형 구조로, <b>OS 스케줄러(FIFO 선점)</b>, 네트워크 패킷 큐, 버퍼 버그 방지 처리에 기용됩니다.
          </p>
        </div>
      </div>
    </div>
  );
}
