import { useState, useRef, useEffect } from 'react';
import { Send, GraduationCap, RefreshCw, MessageSquare, BookOpen, Star } from 'lucide-react';
import { motion } from 'motion/react';
import { ChatMessage, CSTopic } from '../types';

export default function AiTutor() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: '👨‍🏫 안녕 친구야! 컴퓨팅 교육의 세계에 어서 와!\n\n나는 미래의 컴퓨터 선생님을 꿈꾸는 너를 위한 **AI 정보교사 튜터**야. 고등학교 정보 교육과정 전반(알고리즘, 데이터 표현, 컴퓨터 구조)에 대해 궁금한 점이 있거나, 컴퓨터교육과 대학 전공 진로에 대해 고민이 있다면 편하게 물어봐!\n\n아래 **[추천 질문]** 목록에서 관심 주제 단추를 누르거나 직접 질문을 써서 시작해보자!',
      timestamp: new Date()
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [currentTopic, setCurrentTopic] = useState<CSTopic>('sorting');

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Auto scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  // Handle send message
  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: `m-${Date.now()}`,
      role: 'user',
      content: textToSend,
      timestamp: new Date()
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setIsLoading(true);

    try {
      // Map ChatMessage format to Gemini server expected format
      const history = [...messages, userMsg].map((m) => ({
        role: m.role,
        content: m.content
      }));

      const res = await fetch('/api/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history })
      });

      if (!res.ok) throw new Error("서버 응답 고장");

      const data = await res.json();

      setMessages((prev) => [
        ...prev,
        {
          id: `reply-${Date.now()}`,
          role: 'assistant',
          content: data.text || "답변을 가져오는 중 오류가 발생했습니다.",
          timestamp: new Date()
        }
      ]);
    } catch (err) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          content: "⚠️ 서버와의 대화 연결에 정체가 발생했습니다. 현재 오프라인 상태이거나 네트워크를 확인해주세요! (Gemini API Key 등록 상태도 확인해 보세요.)",
          timestamp: new Date()
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  // Generate Custom quiz from CS Tutor
  const handleGenerateQuiz = async (topicSelected: CSTopic) => {
    if (isLoading) return;

    let topicName = "알고리즘 및 컴퓨팅 사고력";
    if (topicSelected === 'sorting') topicName = "버블/선택/삽입 정렬 알고리즘과 컴퓨터공학 원리";
    if (topicSelected === 'logic_gates') topicName = "디지털 논리 게이트와 2진 연산 표현";
    if (topicSelected === 'stack_queue') topicName = "자료구조 중 스택(Stack)과 큐(Queue)";
    if (topicSelected === 'career') topicName = "고등학교 컴퓨터 정보교사 및 컴퓨터교육과 진학 진로";

    const localPrompt = `스페셜 미션: [${topicName}] 관련된 컴퓨팅 사고력 학습 2지 선다 또는 4지 선다 퀴즈 문제 1개를 직접 생성해서 한 줄 설명 힌트와 정답 해설을 출력해 줘.`;

    const userMsg: ChatMessage = {
      id: `m-quiz-${Date.now()}`,
      role: 'user',
      content: `📝 나의 학습 주제 [${topicName}] 에 맞는 맞춤형 컴퓨팅 수준 테스트 문제를 생성해 주세요!`,
      timestamp: new Date()
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);

    try {
      const res = await fetch('/api/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          command: "generate_quiz",
          topic: topicName,
          messages: [{ role: 'user', content: localPrompt }]
        })
      });

      if (!res.ok) throw new Error("서버 통신 실패");
      const data = await res.json();

      setMessages((prev) => [
        ...prev,
        {
          id: `quiz-reply-${Date.now()}`,
          role: 'assistant',
          content: data.text || "퀴즈를 받아오는 데 오류가 발생했습니다.",
          timestamp: new Date()
        }
      ]);
    } catch (err) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        {
          id: `quiz-err-${Date.now()}`,
          role: 'assistant',
          content: "⚠️ 맞춤형 퀴즈 출제 기능은 인터넷 연결과 Gemini API 키 활성화를 필요로 합니다. 오프라인 상태에서는 상기 탭의 ‘2진 비트 게임’을 즐기며 학습해 보세요!",
          timestamp: new Date()
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  // Simple Markdown renderer function for beautiful, legible formatting
  const renderMessageContent = (content: string) => {
    return content.split('\n').map((line, idx) => {
      // Check for markdown subheaders
      if (line.startsWith('###')) {
        return <h4 key={idx} className="text-sm font-bold text-indigo-300 mt-3 mb-1.5 border-b border-indigo-500/20 pb-0.5">{line.replace('###', '')}</h4>;
      }
      if (line.startsWith('##')) {
        return <h3 key={idx} className="text-sm font-extrabold text-teal-300 mt-4 mb-2">{line.replace('##', '')}</h3>;
      }
      if (line.startsWith('1.') || line.startsWith('2.') || line.startsWith('3.') || line.startsWith('4.')) {
        return <p key={idx} className="pl-4 mt-1 text-slate-200 text-xs font-semibold select-text">{line}</p>;
      }
      if (line.startsWith('-') || line.startsWith('*')) {
        return <p key={idx} className="pl-4 mt-1 text-slate-300 text-xs select-text">• {line.substring(1).trim()}</p>;
      }

      // Format bold markup: **text** -> <strong>text</strong>
      const boldRegex = /\*\*(.*?)\*\*/g;
      if (boldRegex.test(line)) {
        const parts = line.split(/\*\*/g);
        return (
          <p key={idx} className="mt-1 text-xs text-slate-200 leading-relaxed select-text">
            {parts.map((p, i) => i % 2 === 1 ? <strong key={i} className="text-yellow-400 font-extrabold">{p}</strong> : p)}
          </p>
        );
      }

      // Default line render
      return (
        <p key={idx} className={`text-xs leading-relaxed text-slate-300 ${line.trim() === '' ? 'h-2' : 'mt-1'} select-text`}>
          {line}
        </p>
      );
    });
  };

  const starterChips = [
    { label: "🔄 정렬 정복하는 법", topic: 'sorting' as CSTopic, prompt: "고등학교 정보 교과에서 배우는 정렬(버블, 선택, 삽입) 작동 방식과 시간복잡도가 궁금해요!" },
    { label: "🔌 2진수와 논리소자", topic: 'logic_gates' as CSTopic, prompt: "0과 1로 세상을 표현하는 디지털 2진수 가중치 방식과 AND, OR 논리회로 원리를 설명해 주세요." },
    { label: "📦 스택과 큐의 차이", topic: 'stack_queue' as CSTopic, prompt: "스택과 큐의 구조적 차이점과 컴퓨터 메모리 관리(콜스택, 버퍼)에서의 쓰임새를 알려주세요." },
    { label: "🎓 컴퓨터교육과 공부법", topic: 'career' as CSTopic, prompt: "컴퓨터교과 선생님이 되기 위해 정보교육과에 진학하면 주로 어떤 전공 과목들을 배우게 되나요?" }
  ];

  return (
    <div className="flex flex-col h-full bg-slate-900 justify-between relative overflow-hidden" id="ai-tutor-root">
      {/* Messages scrolling list */}
      <div className="flex-1 overflow-y-auto px-4 pt-4 pb-28 flex flex-col gap-4 select-text" id="messages-scroller">
        {messages.map((m) => (
          <div
            key={m.id}
            id={`msg-block-${m.id}`}
            className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
          >
            {/* Avatar & Label */}
            <div className="flex items-center gap-1.5 mb-1" id="avatar-row">
              {m.role === 'assistant' ? (
                <>
                  <div className="w-5 h-5 bg-gradient-to-tr from-indigo-500 to-indigo-600 rounded-md flex items-center justify-center shadow-inner" id="avatar-assistant-icon">
                    <GraduationCap className="w-3 h-3 text-white" />
                  </div>
                  <span className="text-[10px] font-bold text-slate-400">선배 정보교사 Tutor</span>
                </>
              ) : (
                <span className="text-[10px] font-bold text-slate-400">나 (예비 컴퓨터 교사)</span>
              )}
            </div>

            {/* Content Bubble */}
            <div
              id={`bubble-inner-${m.id}`}
              className={`max-w-[85%] rounded-2xl p-3 shadow-md select-text ${
                m.role === 'user'
                  ? 'bg-indigo-600 border border-indigo-500/80 rounded-tr-none text-white'
                  : 'bg-slate-800 border border-slate-700/80 rounded-tl-none text-slate-100'
              }`}
            >
              {m.role === 'assistant' ? (
                <div className="space-y-1" id={`render-body-${m.id}`}>
                  {renderMessageContent(m.content)}
                </div>
              ) : (
                <p className="text-xs font-semibold select-text leading-relaxed">{m.content}</p>
              )}
            </div>

            <span className="text-[8px] text-slate-600 mt-1 pl-1">
              {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
        ))}

        {/* Gemini Loading Skeleton */}
        {isLoading && (
          <div className="flex flex-col items-start" id="ai-loading-block">
            <div className="flex items-center gap-1.5 mb-1">
              <div className="w-5 h-5 bg-indigo-600 rounded-md flex items-center justify-center animate-spin">
                <RefreshCw className="w-3 h-3 text-white" />
              </div>
              <span className="text-[10px] font-bold text-slate-400">Tutor 선생님 답변 작성 중...</span>
            </div>
            <div className="bg-slate-800 border border-slate-700 p-3 rounded-2xl rounded-tl-none max-w-[80%] flex flex-col gap-2 w-48">
              <div className="h-3 bg-slate-700 rounded w-full animate-pulse" />
              <div className="h-3 bg-slate-700 rounded w-5/6 animate-pulse" />
              <div className="h-3 bg-slate-700 rounded w-2/3 animate-pulse" />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* FIXED FOOTER CONTROLS COOPERATING PANELS */}
      <div className="absolute bottom-0 left-0 right-0 bg-slate-900/95 backdrop-blur-md border-t border-slate-800 p-3 flex flex-col gap-2" id="footer-controls-container">
        {/* Tutor dynamic action buttons */}
        <div className="flex flex-col gap-1.5" id="dynamic-bar">
          <div className="flex justify-between items-center text-[9px] text-slate-500 font-bold" id="rec-label">
            <span>💡 전공 탐구 추천 활동</span>
            <span>원하는 주제를 골라보세요</span>
          </div>

          <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none" id="starter-chips-container">
            {starterChips.map((chip, idx) => (
              <button
                key={idx}
                id={`starter-chip-${idx}`}
                onClick={() => {
                  setCurrentTopic(chip.topic);
                  handleSendMessage(chip.prompt);
                }}
                className="shrink-0 bg-slate-800 hover:bg-slate-700 border border-slate-700/60 rounded-full px-3 py-1 text-[10px] text-indigo-300 font-semibold transition"
              >
                {chip.label}
              </button>
            ))}
          </div>

          {/* AI Custom Quiz Trigger */}
          <div className="flex items-center justify-between bg-indigo-950/40 border border-indigo-500/30 rounded-xl p-2.5 mt-1" id="quiz-trigger-box">
            <span className="text-[10px] text-indigo-300 font-bold flex items-center gap-1">
              <Star className="w-3.5 h-3.5 text-yellow-400 shrink-0 fill-yellow-400" />
              <span>실시간 AI 맞춤형 퀴즈 출제</span>
            </span>
            <button
              id="quiz-gen-btn"
              disabled={isLoading}
              onClick={() => handleGenerateQuiz(currentTopic)}
              className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white font-extrabold text-[10px] px-3.5 py-1.5 rounded-lg shadow-sm flex items-center gap-1 transition"
            >
              <BookOpen className="w-3 h-3" /> 퀴즈 풀기
            </button>
          </div>
        </div>

        {/* TextInput Box */}
        <form
          id="chat-form"
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage(inputText);
          }}
          className="flex items-center gap-2 mt-1"
        >
          <input
            id="chat-input-text"
            type="text"
            placeholder="선생님에게 컴퓨터 전공에 대해 물어보세요..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            disabled={isLoading}
            className="flex-1 bg-slate-950 text-slate-100 placeholder-slate-500 px-3.5 py-2.5 rounded-xl border border-slate-800 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
          <button
            id="send-btn"
            type="submit"
            disabled={!inputText.trim() || isLoading}
            className="bg-indigo-600 hover:bg-indigo-500 p-2.5 disabled:opacity-30 disabled:cursor-not-allowed rounded-xl text-white shadow transition flex items-center justify-center shrink-0"
          >
            <Send className="w-4 h-4 fill-white" />
          </button>
        </form>
      </div>
    </div>
  );
}
