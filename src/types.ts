// Types for Information Education Playgrounds

export type TabType = 'home' | 'sorting' | 'logic' | 'structures';

// AI Tutor Types
export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export type CSTopic = 'sorting' | 'logic_gates' | 'stack_queue' | 'binary' | 'career';

// Sorting Visualizer Types
export type SortAlgorithm = 'bubble' | 'selection' | 'insertion';

export interface VisualizerElement {
  value: number;
  id: string;
  state: 'default' | 'comparing' | 'swapping' | 'sorted';
}

export interface SortStep {
  array: number[];
  comparing: [number, number] | null;
  swapping: [number, number] | null;
  sorted: number[];
  description: string;
}

// Logic Gate Simulator Types
export type GateType = 'AND' | 'OR' | 'NOT' | 'XOR';

export interface GateInput {
  a: boolean;
  b: boolean;
}

// Interactive Quiz structures
export interface BinaryQuizQuestion {
  binary: string;
  decimal: number;
  options: number[];
}
