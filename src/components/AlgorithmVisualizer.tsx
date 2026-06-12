import { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, ChevronRight, ChevronLeft, Shuffle, Code2, GraduationCap } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { SortAlgorithm, SortStep } from '../types';

export default function AlgorithmVisualizer() {
  const [algorithm, setAlgorithm] = useState<SortAlgorithm>('bubble');
  const [arraySize, setArraySize] = useState<number>(8);
  const [initialArray, setInitialArray] = useState<number[]>([]);
  const [steps, setSteps] = useState<SortStep[]>([]);
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [delay, setDelay] = useState<number>(800);
  const [showCode, setShowCode] = useState<boolean>(false);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Generate initial random array
  const generateArray = () => {
    setIsPlaying(false);
    const newArray = [];
    for (let i = 0; i < arraySize; i++) {
      newArray.push(Math.floor(Math.random() * 85) + 15); // values between 15 and 100
    }
    setInitialArray(newArray);
    setCurrentStepIndex(0);
  };

  useEffect(() => {
    generateArray();
  }, [arraySize]);

  // Recalculate steps when algorithm or initialArray changes
  useEffect(() => {
    if (initialArray.length === 0) return;

    let generatedSteps: SortStep[] = [];
    if (algorithm === 'bubble') {
      generatedSteps = solveBubble(initialArray);
    } else if (algorithm === 'selection') {
      generatedSteps = solveSelection(initialArray);
    } else if (algorithm === 'insertion') {
      generatedSteps = solveInsertion(initialArray);
    }

    setSteps(generatedSteps);
    setCurrentStepIndex(0);
    setIsPlaying(false);
  }, [algorithm, initialArray]);

  // Handle Autoplay timer
  useEffect(() => {
    if (isPlaying) {
      timerRef.current = setTimeout(() => {
        if (currentStepIndex < steps.length - 1) {
          setCurrentStepIndex((prev) => prev + 1);
        } else {
          setIsPlaying(false);
        }
      }, delay);
    } else {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    }

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [isPlaying, currentStepIndex, steps, delay]);

  // --- BUBBLE SORT CORE ---
  const solveBubble = (arr: number[]): SortStep[] => {
    const list: SortStep[] = [];
    let tempArr = [...arr];
    let n = tempArr.length;
    let sorted: number[] = [];

    list.push({
      array: [...tempArr],
      comparing: null,
      swapping: null,
      sorted: [],
      description: "인접한 두 요소를 비교하며 무거운 요소를 뒤로 보내는 버블 정렬을 준비합니다."
    });

    for (let i = 0; i < n - 1; i++) {
      for (let j = 0; j < n - i - 1; j++) {
        list.push({
          array: [...tempArr],
          comparing: [j, j + 1],
          swapping: null,
          sorted: [...sorted],
          description: `인덱스 [${j}](${tempArr[j]})와 [${j + 1}](${tempArr[j + 1]})의 크기를 서로 대조합니다.`
        });

        if (tempArr[j] > tempArr[j + 1]) {
          // Swap
          const t = tempArr[j];
          tempArr[j] = tempArr[j + 1];
          tempArr[j + 1] = t;

          list.push({
            array: [...tempArr],
            comparing: null,
            swapping: [j, j + 1],
            sorted: [...sorted],
            description: `${tempArr[j + 1]}이 ${tempArr[j]}보다 큽니다. 오름차순에 어긋나므로 둘의 순서를 바꿉니다.`
          });
        }
      }
      sorted.push(n - i - 1);
      list.push({
        array: [...tempArr],
        comparing: null,
        swapping: null,
        sorted: [...sorted],
        description: `패스(Pass) ${i + 1} 종료: 가장 큰 값이 배열 끝 인덱스 [${n - i - 1}]에 안착하여 최종 고정되었습니다.`
      });
    }
    sorted.push(0);
    list.push({
      array: [...tempArr],
      comparing: null,
      swapping: null,
      sorted: [...sorted],
      description: "🎉 모든 자리가 확정되었습니다! 버블 정렬 완료."
    });
    return list;
  };

  // --- SELECTION SORT CORE ---
  const solveSelection = (arr: number[]): SortStep[] => {
    const list: SortStep[] = [];
    let tempArr = [...arr];
    let n = tempArr.length;
    let sorted: number[] = [];

    list.push({
      array: [...tempArr],
      comparing: null,
      swapping: null,
      sorted: [],
      description: "정렬되지 않은 영역에서 최솟값을 찾아 맨 앞으로 보내는 선택 정렬을 정의합니다."
    });

    for (let i = 0; i < n; i++) {
      let minIdx = i;
      list.push({
        array: [...tempArr],
        comparing: [i, i],
        swapping: null,
        sorted: [...sorted],
        description: `기준점 인덱스 [${i}](${tempArr[i]})를 현재 최솟값(Min)으로 가정합니다.`
      });

      for (let j = i + 1; j < n; j++) {
        list.push({
          array: [...tempArr],
          comparing: [minIdx, j],
          swapping: null,
          sorted: [...sorted],
          description: `현재의 최솟값과 인덱스 [${j}] (${tempArr[j]})의 값을 비교하며 스캔합니다.`
        });

        if (tempArr[j] < tempArr[minIdx]) {
          minIdx = j;
          list.push({
            array: [...tempArr],
            comparing: [i, minIdx],
            swapping: null,
            sorted: [...sorted],
            description: `더 작거나 같은 값 발견! 새로운 임시 최솟값은 인덱스 [${minIdx}](${tempArr[minIdx]})가 됩니다.`
          });
        }
      }

      if (minIdx !== i) {
        const t = tempArr[i];
        tempArr[i] = tempArr[minIdx];
        tempArr[minIdx] = t;

        list.push({
          array: [...tempArr],
          comparing: null,
          swapping: [i, minIdx],
          sorted: [...sorted],
          description: `스캔 완료. 최솟값 인덱스 [${minIdx}](${tempArr[i]})과 기준점 [${i}](${tempArr[minIdx]})을 서로 교환합니다.`
        });
      }

      sorted.push(i);
      list.push({
        array: [...tempArr],
        comparing: null,
        swapping: null,
        sorted: [...sorted],
        description: `인덱스 [${i}] 자리에 오름차순 최솟값이 완전히 고정되어 정렬 완료 영역이 확장되었습니다.`
      });
    }

    list.push({
      array: [...tempArr],
      comparing: null,
      swapping: null,
      sorted: [...sorted],
      description: "🎉 모든 자리가 올바르게 채워졌습니다! 선택 정렬 완료."
    });
    return list;
  };

  // --- INSERTION SORT CORE ---
  const solveInsertion = (arr: number[]): SortStep[] => {
    const list: SortStep[] = [];
    let tempArr = [...arr];
    let n = tempArr.length;
    let sorted: number[] = [0];

    list.push({
      array: [...tempArr],
      comparing: null,
      swapping: null,
      sorted: [0],
      description: "첫 가상 영역을 정렬된 것으로 기용하고, 두 번째 값부터 자기 자리를 찾아 끼워넣는 삽입 정렬을 시작합니다."
    });

    for (let i = 1; i < n; i++) {
      let key = tempArr[i];
      let j = i - 1;

      list.push({
        array: [...tempArr],
        comparing: [i, j],
        swapping: null,
        sorted: [...Array.from({ length: i }, (_, k) => k)],
        description: `슬쩍 뽑은 인덱스 [${i}] 카드의 값 (${key})을 왼편의 정렬 정돈 영역에 삽입할 준비를 합니다.`
      });

      while (j >= 0 && tempArr[j] > key) {
        tempArr[j + 1] = tempArr[j];
        list.push({
          array: [...tempArr],
          comparing: [j, j + 1],
          swapping: null,
          sorted: [...Array.from({ length: i + 1 }, (_, k) => k).filter(x => x !== j)],
          description: `정렬 부위 [${j}](${tempArr[j]})이 삽입 카드(${key})보다 크므로 오른편으로 빈칸을 밀어냅니다.`
        });
        j--;
      }
      tempArr[j + 1] = key;
      
      const newlySorted = Array.from({ length: i + 1 }, (_, k) => k);
      list.push({
        array: [...tempArr],
        comparing: null,
        swapping: [j + 1, j + 1],
        sorted: newlySorted,
        description: `적합한 구멍을 발견했습니다. 인덱스 [${j + 1}] 칸에 카드(${key})를 안정적으로 정돈해 끼워넣었습니다.`
      });
    }

    list.push({
      array: [...tempArr],
      comparing: null,
      swapping: null,
      sorted: Array.from({ length: n }, (_, k) => k),
      description: "🎉 빈틈없는 정렬이 확보되었습니다! 삽입 정렬 완료."
    });
    return list;
  };

  const currentStep = steps[currentStepIndex] || {
    array: initialArray,
    comparing: null,
    swapping: null,
    sorted: [],
    description: "초기화 중입니다."
  };

  // Get color for element based on visual state
  const getElementColor = (idx: number) => {
    if (currentStep.swapping && (currentStep.swapping[0] === idx || currentStep.swapping[1] === idx)) {
      return 'bg-emerald-500 shadow-md ring-2 ring-emerald-300 scale-105'; // Swap state
    }
    if (currentStep.comparing && (currentStep.comparing[0] === idx || currentStep.comparing[1] === idx)) {
      return 'bg-rose-500 shadow-lg ring-2 ring-rose-400 scale-102'; // Comparison target
    }
    if (currentStep.sorted.includes(idx)) {
      return 'bg-violet-600 border border-violet-400 opacity-90'; // Fully sorted state
    }
    return 'bg-slate-700 hover:bg-slate-600 transition-colors duration-150'; // Default
  };

  // Python and pseudocode equivalent
  const codeSnippets = {
    bubble: `def bubble_sort(arr):
    n = len(arr)
    # n-1회 동안 전체를 반복 순회합니다.
    for i in range(n - 1):
        # 뒤쪽은 i회 이후 이미 최고 값으로 확정됩니다.
        for j in range(0, n - i - 1):
            # 옆 카드와 일일이 값을 비교하여 Swap
            if arr[j] > arr[j + 1]:
                arr[j], arr[j + 1] = arr[j + 1], arr[j]`,
    selection: `def selection_sort(arr):
    n = len(arr)
    for i in range(n):
        min_idx = i # 현재 위치를 임시 최솟값 지정
        for j in range(i + 1, n):
            # 후보 최적값을 계속 찾아 나갑니다.
            if arr[j] < arr[min_idx]:
                min_idx = j
        # 최종 확인된 최솟값과 자리 바꿈
        arr[i], arr[min_idx] = arr[min_idx], arr[i]`,
    insertion: `def insertion_sort(arr):
    n = len(arr)
    for i in range(1, n):
        key = arr[i] # 임시 백업할 삽입 카드
        j = i - 1
        # key 보다 자신보다 왼편이 큰 한 무작정 밀기
        while j >= 0 and arr[j] > key:
            arr[j + 1] = arr[j]
            j -= 1
        arr[j + 1] = key # 확보된 정돈 지점에 밀어 넣기`
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 text-slate-100 px-4 pb-20 justify-start overflow-y-auto" id="algo-vis-root">
      {/* Tab Selectors */}
      <div className="mt-4 flex flex-col gap-2">
        <label className="text-sm font-semibold text-slate-400" id="algo-label">🔄 알고리즘 분석 선택</label>
        <div className="grid grid-cols-3 bg-slate-800 p-1 rounded-xl" id="algo-grid">
          {(['bubble', 'selection', 'insertion'] as SortAlgorithm[]).map((alg) => (
            <button
              key={alg}
              id={`alg-btn-${alg}`}
              onClick={() => setAlgorithm(alg)}
              className={`py-2 px-1 text-xs font-bold rounded-lg transition-all ${
                algorithm === alg
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {alg === 'bubble' ? '버블 정렬' : alg === 'selection' ? '선택 정렬' : '삽입 정렬'}
            </button>
          ))}
        </div>
      </div>

      {/* Array Size & Speed Controls */}
      <div className="mt-4 grid grid-cols-2 gap-3" id="ctrls-container">
        <div className="bg-slate-800 p-3 rounded-xl flex flex-col justify-center" id="array-ctrl">
          <div className="flex justify-between items-center mb-1">
            <span className="text-[11px] text-slate-400">데이터 개수</span>
            <span className="text-xs font-bold text-indigo-400">{arraySize}개</span>
          </div>
          <input
            id="size-range"
            type="range"
            min={5}
            max={12}
            value={arraySize}
            onChange={(e) => setArraySize(Number(e.target.value))}
            className="w-full accent-indigo-500 cursor-pointer h-1 bg-slate-700 rounded-lg appearance-none"
          />
        </div>
        <div className="bg-slate-800 p-3 rounded-xl flex flex-col justify-center" id="speed-ctrl">
          <div className="flex justify-between items-center mb-1">
            <span className="text-[11px] text-slate-400">작동 시간 간격</span>
            <span className="text-xs font-bold text-teal-400">{delay}ms</span>
          </div>
          <input
            id="delay-range"
            type="range"
            min={100}
            max={1500}
            step={100}
            value={delay}
            onChange={(e) => setDelay(Number(e.target.value))}
            className="w-full accent-teal-500 cursor-pointer h-1 bg-slate-700 rounded-lg appearance-none"
          />
        </div>
      </div>

      {/* Visualizer Canvas Card */}
      <div className="mt-4 bg-slate-800/95 rounded-2xl p-4 border border-slate-700 shadow-inner flex flex-col h-[280px]" id="canvas-card">
        {/* Status Indicators */}
        <div className="flex justify-between items-center text-[10px] text-slate-400 border-b border-slate-700 pb-2 mb-3" id="vis-stats">
          <div className="flex gap-2">
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-rose-500 rounded-sm inline-block"></span>비교</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-emerald-500 rounded-sm inline-block"></span>스왑/이동</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-violet-600 rounded-sm inline-block"></span>확정</span>
          </div>
          <span>단계: <b>{currentStepIndex + 1}</b> / {steps.length || 1}</span>
        </div>

        {/* Dynamic Bars Canvas */}
        <div className="flex-1 flex items-end justify-center gap-2 px-2" id="bars-stage">
          {currentStep.array.map((val, idx) => (
            <div key={idx} className="flex-1 flex flex-col items-center" id={`bar-item-${idx}`}>
              {/* Floating Value Labels */}
              <span className={`text-[10px] font-bold mb-1 shadow-sm px-1.5 py-0.5 rounded ${
                (currentStep.comparing && currentStep.comparing.includes(idx)) ? 'text-rose-400 scale-110 font-black' : 'text-slate-300'
              }`}>
                {val}
              </span>
              <motion.div
                layout
                id={`bar-geom-${idx}`}
                style={{ height: `${(val / 100) * 140 + 10}px` }}
                className={`w-full rounded-t-lg transition-all duration-300 ease-out flex items-end justify-center ${getElementColor(idx)}`}
              >
                {/* Index marker inside the bar base */}
                <span className="text-[9px] font-bold text-white opacity-40 mb-1">
                  [{idx}]
                </span>
              </motion.div>
            </div>
          ))}
        </div>
      </div>

      {/* Navigation & Controls Row */}
      <div className="mt-4 flex items-center justify-between gap-3" id="playback-bar">
        <button
          id="shuf-btn"
          onClick={generateArray}
          className="flex items-center justify-center p-3 rounded-lg bg-slate-800 border border-slate-700 hover:bg-slate-700 transition"
          title="데이터 무작위 섞기"
        >
          <Shuffle className="w-4 h-4 text-slate-200" />
        </button>

        <div className="flex items-center gap-2 bg-slate-800 p-1.5 rounded-xl border border-slate-700 flex-1 justify-center" id="nav-group">
          <button
            id="prev-btn"
            disabled={currentStepIndex === 0}
            onClick={() => { setIsPlaying(false); setCurrentStepIndex((prev) => Math.max(0, prev - 1)); }}
            className="p-2 disabled:opacity-30 text-white disabled:cursor-not-allowed hover:bg-slate-700 rounded-lg"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <button
            id="play-pause-btn"
            onClick={() => setIsPlaying(!isPlaying)}
            className={`px-5 py-2.5 rounded-lg flex items-center gap-1.5 text-xs font-bold transition-all shadow-md ${
              isPlaying 
                ? 'bg-amber-600 hover:bg-amber-500 text-white' 
                : 'bg-indigo-600 hover:bg-indigo-500 text-white'
            }`}
          >
            {isPlaying ? <Pause className="w-4 h-4 fill-white" /> : <Play className="w-4 h-4 fill-white" />}
            {isPlaying ? '일시적 정지' : '자동 실행'}
          </button>

          <button
            id="next-btn"
            disabled={currentStepIndex === steps.length - 1}
            onClick={() => { setIsPlaying(false); setCurrentStepIndex((prev) => Math.min(steps.length - 1, prev + 1)); }}
            className="p-2 disabled:opacity-30 text-white disabled:cursor-not-allowed hover:bg-slate-700 rounded-lg"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        <button
          id="reset-btn"
          onClick={() => { setIsPlaying(false); setCurrentStepIndex(0); }}
          className="flex items-center justify-center p-3 rounded-lg bg-slate-800 border border-slate-700 hover:bg-slate-700 transition"
          title="시작 상태로 리셋"
        >
          <RotateCcw className="w-4 h-4 text-slate-200" />
        </button>
      </div>

      {/* STEP DETAILED DESCRIPTION */}
      <div className="mt-4 bg-slate-800/80 border-l-4 border-indigo-500 p-3.5 rounded-r-xl rounded-l-md shadow-sm flex gap-3 items-start" id="desc-box">
        <GraduationCap className="w-5 h-5 text-indigo-400 mt-0.5 shrink-0 animate-bounce" />
        <div className="flex-1" id="desc-text-div">
          <p className="text-[10px] tracking-wider text-indigo-400 font-bold uppercase">상태 연산 안내</p>
          <p className="text-xs font-medium text-slate-200 mt-1 leading-relaxed">
            {currentStep.description}
          </p>
        </div>
      </div>

      {/* Python Source-Code Panel */}
      <div className="mt-4" id="src-panel">
        <button
          id="code-toggle-btn"
          onClick={() => setShowCode(!showCode)}
          className="w-full bg-slate-800 border border-slate-700 hover:bg-slate-755 p-3 rounded-xl flex items-center justify-between text-xs text-slate-300 font-semibold"
        >
          <span className="flex items-center gap-2"><Code2 className="w-4 h-4 text-indigo-400" /> 교재 소스 코드 확인 (Python)</span>
          <span className="text-[10px] text-slate-400">{showCode ? '접기 ▲' : '펼치기 ▼'}</span>
        </button>

        <AnimatePresence>
          {showCode && (
            <motion.div
              id="code-box-motion"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <pre className="bg-slate-950 p-3 text-[10px] font-mono text-emerald-400 leading-relaxed border border-slate-800 rounded-b-xl overflow-x-auto">
                {codeSnippets[algorithm]}
              </pre>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* CS Career Note Mini Banner */}
      <div className="mt-4 bg-gradient-to-r from-indigo-900/40 to-slate-800 p-3 rounded-xl border border-slate-700/60 flex flex-col gap-1" id="career-banner">
        <span className="text-[10px] font-bold text-slate-300">💡 정보교과 진로 한눈에 보기</span>
        <span className="text-[10px] text-slate-400 leading-normal">
          고등학교 정보교과에서 <b>버블, 선택, 삽입 정렬</b>의 작동 원리(과정)와 <b>시간 복잡도 O(N²)</b>를 파악하고 시뮬레이션할 수 있는 교육용 보조 교재 설계는 단골 수업 시연 주제입니다.
        </span>
      </div>
    </div>
  );
}
