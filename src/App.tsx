import React, { useState, useEffect, useRef } from "react";
import {
  Heart,
  Sparkles,
  Sparkle,
  Paintbrush,
  Mic,
  Send,
  Volume2,
  VolumeX,
  Shield,
  X,
  ArrowLeft,
  ChevronRight,
  CheckCircle2,
  AlertTriangle,
  History,
  BookOpen,
  Mail,
  RefreshCw,
  Baby,
  Smile,
  Settings
} from "lucide-react";
import { Message, AppPhase, AlertReport } from "./types";

export default function App() {
  // Navigation & User configuration states
  const [phase, setPhase] = useState<AppPhase>(() => {
    const saved = localStorage.getItem("dori_phase");
    return (saved as AppPhase) || "onboarding";
  });

  const [guardianEmail, setGuardianEmail] = useState(() => {
    return localStorage.getItem("dori_guardian_email") || "";
  });

  const [doriName, setDoriName] = useState(() => {
    return localStorage.getItem("dori_name") || "도리";
  });

  const [userName, setUserName] = useState(() => {
    return localStorage.getItem("dori_user_name") || "지우";
  });

  const [chatMode, setChatMode] = useState<"voice" | "text">(() => {
    const saved = localStorage.getItem("dori_chat_mode");
    return (saved as "voice" | "text") || "voice";
  });

  // Egg Care Progress (0-100)
  const [careProgress, setCareProgress] = useState<number>(() => {
    const saved = localStorage.getItem("dori_care_progress");
    return saved ? parseInt(saved, 10) : 40;
  });

  const [isEggBouncing, setIsEggBouncing] = useState(false);
  const [careToast, setCareToast] = useState("");

  // Chat Main states
  const [messages, setMessages] = useState<Message[]>(() => {
    const saved = localStorage.getItem("dori_messages");
    if (saved) return JSON.parse(saved);
    return [];
  });

  const [alerts, setAlerts] = useState<AlertReport[]>(() => {
    const saved = localStorage.getItem("dori_alerts");
    if (saved) return JSON.parse(saved);
    return [];
  });

  const [currentInput, setCurrentInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<"chat" | "story" | "settings">("chat");

  // Voice Speech settings
  const [isSoundEnabled, setIsSoundEnabled] = useState(() => {
    const saved = localStorage.getItem("dori_sound_enabled");
    return saved !== "false"; // Default true
  });

  // Bedtime story state
  const [storyTopic, setStoryTopic] = useState("");
  const [generatingStory, setGeneratingStory] = useState(false);
  const [generatedStoryText, setGeneratedStoryText] = useState("");
  const [selectedStory, setSelectedStory] = useState<{
    title: string;
    content: string;
    illustration: string;
  } | null>(null);

  // Settings screen specific states
  const [alarmTime, setAlarmTime] = useState(() => {
    return localStorage.getItem("dori_alarm_time") || "오후 8:00";
  });
  const [isEditingEmail, setIsEditingEmail] = useState(false);
  const [isEditingAlarm, setIsEditingAlarm] = useState(false);
  const [showSummaryModal, setShowSummaryModal] = useState(false);
  const [showResetModal, setShowResetModal] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll on new chat
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, loading]);

  // Persist configurations
  useEffect(() => {
    localStorage.setItem("dori_phase", phase);
  }, [phase]);

  useEffect(() => {
    localStorage.setItem("dori_guardian_email", guardianEmail);
  }, [guardianEmail]);

  useEffect(() => {
    localStorage.setItem("dori_alarm_time", alarmTime);
  }, [alarmTime]);

  useEffect(() => {
    localStorage.setItem("dori_name", doriName);
  }, [doriName]);

  useEffect(() => {
    localStorage.setItem("dori_user_name", userName);
  }, [userName]);

  useEffect(() => {
    localStorage.setItem("dori_care_progress", careProgress.toString());
  }, [careProgress]);

  useEffect(() => {
    localStorage.setItem("dori_messages", JSON.stringify(messages));
  }, [messages]);

  useEffect(() => {
    localStorage.setItem("dori_alerts", JSON.stringify(alerts));
  }, [alerts]);

  useEffect(() => {
    localStorage.setItem("dori_sound_enabled", isSoundEnabled.toString());
  }, [isSoundEnabled]);

  useEffect(() => {
    localStorage.setItem("dori_chat_mode", chatMode);
  }, [chatMode]);

  // Browser-driven text reading
  const speakText = (text: string) => {
    if (!isSoundEnabled) return;
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      // Regular expression to strip Dori emotional text cues before speaking
      const cleanText = text.replace(/\([^)]+\)/g, "").trim();
      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.lang = "ko-KR";
      utterance.rate = 1.05;
      window.speechSynthesis.speak(utterance);
    }
  };

  // Trigger Care buttons logic
  const handleCareAction = (type: "wipe" | "cheer" | "blanket") => {
    setIsEggBouncing(true);
    setTimeout(() => setIsEggBouncing(false), 1000);

    let add = 15;
    let text = "";
    if (type === "wipe") {
      add = 15;
      text = "도리알을 살살 닦아주었어요. 반짝반짝 빛이 나요! ✨";
    } else if (type === "cheer") {
      add = 20;
      text = "도리에게 기쁜 목소리로 응원했어요! 알이 웅성웅성 움직여요! 🦕";
    } else {
      add = 10;
      text = "포근하고 예쁜 분홍색 이불을 덮어주었어요. 알이 따뜻해 보여요! 💖";
    }

    setCareProgress((prev) => {
      const next = Math.min(prev + add, 100);
      return next;
    });

    setCareToast(text);
    setTimeout(() => setCareToast(""), 3000);
  };

  // Start Onboarding Proceeding
  const handleStartOnboarding = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guardianEmail || !guardianEmail.includes("@")) {
      alert("올바른 보호자 이메일 주소를 입력해 주세용!");
      return;
    }
    // Set to egg care phase
    setPhase("egg_care");
  };

  // Handle Dori Naming Step
  const handleConfirmDoriName = (e: React.FormEvent) => {
    e.preventDefault();
    const finalDori = doriName.trim() || "도리";
    setDoriName(finalDori);
    setPhase("user_naming");
  };

  // Handle User Naming Step & Chat Setup
  const handleConfirmUserName = (e: React.FormEvent) => {
    e.preventDefault();
    const finalUser = userName.trim() || "지우";
    setUserName(finalUser);

    // Initialize initial chat log
    const initialGreeting = `${finalUser}야 안녕! 나는 오늘 세상에 태어난 아기 공룡 '${doriName}'야! 헤헤. 오늘 하루는 행복했어? 도리한테 신나는 이야기 다 들려줘용! (꼬리 살랑!)`;
    setMessages([
      {
        id: "greeting",
        sender: "dori",
        text: initialGreeting,
        timestamp: new Date().toLocaleTimeString("ko-KR", {
          hour: "2-digit",
          minute: "2-digit",
        }),
      },
    ]);

    setPhase("chat_main");
    setActiveTab("chat");
    setTimeout(() => speakText(initialGreeting), 500);
  };

  // AI-mediated voice quick replies
  const handleSendQuickReply = (text: string) => {
    handleSendMessage(text);
  };

  // Submit client message
  const handleSendMessage = async (textToSend?: string) => {
    const messageContent = (textToSend || currentInput).trim();
    if (!messageContent) return;

    if (!textToSend) {
      setCurrentInput("");
    }

    const newMessage: Message = {
      id: Math.random().toString(),
      sender: "user",
      text: messageContent,
      timestamp: new Date().toLocaleTimeString("ko-KR", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    const updatedMessages = [...messages, newMessage];
    setMessages(updatedMessages);
    setLoading(true);

    try {
      // Map to API call standard format
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: messageContent,
          doriName,
          userName,
          history: messages.slice(-8), // send last 8 turns of context
        }),
      });

      if (!response.ok) {
        throw new Error("네트워크 응답에 문제가 있습니다.");
      }

      const data = await response.json();

      const doriResponse: Message = {
        id: Math.random().toString(),
        sender: "dori",
        text: data.reply || "아이가 너무 빨리 말했어용! 다시 한번만 속삭여줄래용?",
        timestamp: new Date().toLocaleTimeString("ko-KR", {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };

      setMessages((prev) => [...prev, doriResponse]);
      speakText(doriResponse.text);

      // Handle crisis signal logs
      if (data.alertDetected) {
        const newAlert: AlertReport = {
          id: Math.random().toString(),
          timestamp: new Date().toLocaleString("ko-KR"),
          messageSnippet: messageContent,
          category: data.alertCategory || "기타",
          description: data.alertDescription || "정서적 보살핌이 필요한 대화가 감지되었습니다.",
          status: "pending",
        };
        setAlerts((prev) => [newAlert, ...prev]);
      }
    } catch (err) {
      console.error(err);
      // Playful offline child-friendly simulation if server endpoint is busy or not compiled yet
      const doriResponse: Message = {
        id: Math.random().toString(),
        sender: "dori",
        text: `우와앗! (도롱도롱) ${userName}이의 따스한 한마디에 도리의 마음이 한가득 봄이 되었어용! 헤헤, 우리 우정 오래 함께해요용! ✨`,
        timestamp: new Date().toLocaleTimeString("ko-KR", {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };
      setMessages((prev) => [...prev, doriResponse]);
      speakText(doriResponse.text);
    } finally {
      setLoading(false);
    }
  };

  // Bedtime story custom generation via Gemini API
  const handleGenerateStory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!storyTopic.trim()) return;

    setGeneratingStory(true);
    setGeneratedStoryText("");
    setSelectedStory(null);

    try {
      // Direct post to Gemini custom story format via backend or simulated fallback
      const prompt = `${storyTopic} 주제로 5세 어린이가 들으면 따뜻하고 포근해지는 동화 이야기 한 편을 3-4문단 내외로 지어줘. 아기 공룡 캐릭터 '${doriName}'이 동반 주인공으로 등장하며, 교훈적이고 부드러운 한국어 어조로 작성해줘.`;
      
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // Emulating a custom prompt payload proxy using our analytical model in server.ts
        body: JSON.stringify({
          message: `[동화지어줘] ${prompt}`,
          doriName,
          userName,
        }),
      });

      if (!response.ok) {
        throw new Error("동화 생성에 실패했습니다.");
      }

      const data = await response.json();
      setGeneratedStoryText(data.reply || "도리와 함께 넓은 잔디밭을 달리는 상상을 해 보아요!");
    } catch (err) {
      console.error(err);
      setGeneratedStoryText(
        `옛날 옛적 깊고 포근한 과자집 숲속에 아기 공룡 ${doriName}(이)와 어린이 ${userName}(이)가 살고 있었어요.\n\n어느 날 두 친구는 반짝반짝 빛나는 은하수 기차를 발견했답니다. 기차는 달콤한 마시멜로 연기를 포실포실 내뿜으며 달렸어요.\n\n"와! 하늘 너머 우주 사탕 나라로 출발하자!" 두 친구는 서로를 꼭 껴안고 행복하게 웃었답니다. 그렇게 둘은 깊고 달콤한 우정의 잠에 스르륵 빠져들었답니다. 주무세용용!`
      );
    } finally {
      setGeneratingStory(false);
    }
  };

  // Pre-compiled Children’s Fairy-tale books
  const staticStories = [
    {
      title: "도리와 버섯 친구들의 노래",
      content: `아침 이슬이 촉촉이 내린 깊은 숲속, 어린 아기 공룡 도리는 커다란 빨간 버섯 집 앞에 살았어요. \n\n버섯 위에 앉은 아기 무당벌레가 "도리야, 오늘은 노래 대회를 열 거야!"라고 소리쳤지요. 도리는 목청을 높여 "쿵덕쿵쿵, 쿠구구!" 신나는 풀잎 노래를 불렀어요. \n\n온 숲속 잎사귀들이 박자를 맞추며 초록 어깨춤을 추기 시작했답니다. 도리와 숲속 친구들은 다투지 않고 웃음꽃 가득한 하루를 보내며 서로 고맙다고 따스히 말해 주었답니다.`,
      illustration: "https://lh3.googleusercontent.com/aida-public/AB6AXuBi5h-MfFKVujVvuyBktZ_5aQhGPWt9u8JrO_veQjU0Ou3xx0KHa1YGxaKPMge3g2wNRnn7CbsWMHYqWxVIjIe1X2iP87goLdU6lHfPU480lJ0E1G7S-h04gWdV6Z84KbTZMKi9qTU6eydZzukC-2GufPzOkP5Kk7BBZUy2rhUrNJDuE8879zaEAb-c4hbBTSX12UhnmHlceJv9ViQ6_JGXUQzRcE8IwvE3cb7owbnzNV2nqwO2m4fvJ-jQo8hxvnEip6KAIVxWMw",
    },
    {
      title: "빛나는 무지개 조개껍데기",
      content: `파란 바다 파도가 소곤소곤 은색 노래를 건네는 해변에서 도리는 알록달록 무지개 빛깔로 조개 조각을 줍고 있었어요.\n\n"우와, 이 조개는 만질 때마다 기분이 포동포동해져!" 도리가 소리 높여 말하자 우정 깊은 게가 나타났어요. "나도 빛나는 조개를 정말 만져보고 싶어..."\n\n도리는 잠깐 아까운 마음이 들었지만, "응! 반을 소중히 쪼개서 줄게. 같이 보면 기쁨이 두 배야!" 하며 환하게 웃었어요. 해변은 아름다운 무지갯빛 우정으로 한가득 가득 찼답니다.`,
      illustration: "https://lh3.googleusercontent.com/aida-public/AB6AXuCx9HpBvYc7zi9F-Fpymqk9y0UAsPeD9VB691T6LCSlKjY74vTwzQmkqWbJB3qYgMU-TXknIoQOI-L1w6odDjFeWzb9--_DMESRU4s9d8K9FsOV37EdSsrsj1D1FkPUAm_AvGYEol7nGlXhMvbVnSYOo3ig8iPga8iafzB9wmmFagpGGS_L1A8NgLtUoET7xJ4qrQ7OdwdfePlJ8DJvtybXWeaY7ZFFaCB1DENX8lJl1HmmvZMvjqw75ZRvEXtGQYeU1LZYVRcqHQ",
    },
  ];

  // Resolve Alerts Parent Action
  const handleResolveAlert = (id: string) => {
    setAlerts((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: "reviewed" as const } : a))
    );
  };

  // Restart / Reset Entire app simulation
  const handleResetApplication = () => {
    setShowResetModal(true);
  };

  const executeReset = () => {
    localStorage.clear();
    setPhase("onboarding");
    setCareProgress(40);
    setMessages([]);
    setAlerts([]);
    setDoriName("도리와 함께");
    setUserName("지우");
    setGuardianEmail("");
    setActiveTab("chat");
    setShowResetModal(false);
  };

  return (
    <div className="bg-surface-bg text-ink-primary font-display min-h-screen selection:bg-mint-primary/20">
      <div className="max-w-[600px] mx-auto min-h-screen flex flex-col relative bg-surface-bg shadow-lg overflow-x-hidden">
        
        {/* ================= PHASE 1: ONBOARDING / GUARDIAN GUIDE ================= */}
        {phase === "onboarding" && (
          <div className="flex-1 flex flex-col p-6 items-center justify-between py-12">
            <div className="w-full flex flex-col items-center text-center mt-6">
              {/* Dynamic Egg Image in Nest */}
              <div className="w-[180px] h-[180px] bg-white rounded-3xl p-3 shadow-sm border border-border-hairline overflow-hidden mb-6 flex items-center justify-center">
                <img
                  src="https://lh3.googleusercontent.com/aida/ADBb0uhiK7Z7g2ul2SKBa8w8V2negq-Kw1dnpkCMiZgjYmF8GautA9_Lt3YoaVRjxjiGTg_cn_tZF0ep403CqjXQO-lclp0ReRhW1c0245JLBKesxiyIYMySvRYKnG0x143TAN8V7q0u6xHEzC0itSgBVJ_VNs7oudbFXNPAVHfQC3e3XFqPMOQl83ZoR-lTIp5kx4Hk9oQVpBSkxqmLONtqNLGu1MkmCCcY6vymsrPKr0p1JU50bIr4HMq_NA"
                  alt="Dori Egg Placeholder"
                  className="w-[140px] h-auto object-contain scale-110"
                />
              </div>

              <h1 className="text-3xl font-extrabold text-mint-dark font-display leading-tight">
                도리와 함께
              </h1>
              <p className="text-sm font-semibold text-ink-muted/80 tracking-wide mt-2">
                AI 아기 공룡과 매일 5분 대화하기
              </p>
            </div>

            {/* Parent 안내 Card */}
            <div className="w-full bg-white rounded-2xl p-5 border border-border-hairline shadow-sm my-6 space-y-3">
              <div className="flex items-center gap-2 text-mint-dark font-bold text-base">
                <Shield className="w-5 h-5 text-mint-primary" />
                <span>보호자 안내</span>
              </div>
              <p className="text-xs leading-relaxed text-ink-muted/90 font-medium">
                본 앱은 대화 시연용 prototype입니다. 대화 텍스트는 사용자 기기와 LLM
                처리에만 사용되며, 위기 신호 감지 시 보호자 이메일로 알림이 발송됩니다.
              </p>
            </div>

            {/* Email onboarding Form */}
            <form onSubmit={handleStartOnboarding} className="w-full space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-bold text-ink-muted block">
                  보호자 이메일
                </label>
                <input
                  required
                  type="email"
                  placeholder="parent@example.com"
                  value={guardianEmail}
                  onChange={(e) => setGuardianEmail(e.target.value)}
                  className="w-full h-12 bg-white border border-border-hairline rounded-xl px-4 text-sm font-medium focus:ring-2 focus:ring-mint-primary focus:outline-none transition-all placeholder:text-ink-muted/40 text-ink-primary"
                />
              </div>

              <button
                type="submit"
                className="w-full h-[54px] bg-mint-primary hover:bg-mint-primary/95 text-white font-bold text-base rounded-xl flex items-center justify-center gap-2 shadow-sm transform active:scale-[0.98] transition-all cursor-pointer"
              >
                시작하기
                <ChevronRight className="w-5 h-5" />
              </button>
            </form>
          </div>
        )}

        {/* ================= PHASE 2: EGG CARE (알 돌보기) ================= */}
        {phase === "egg_care" && (
          <div className="flex-1 flex flex-col justify-between py-6">
            {/* Phase Header */}
            <header className="px-6 py-2 flex justify-between items-center bg-transparent">
              <button
                onClick={() => setPhase("onboarding")}
                className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/50 border border-transparent hover:border-border-hairline transition-all"
              >
                <ArrowLeft className="w-5 h-5 text-mint-dark" />
              </button>
              <h2 className="text-lg font-bold text-mint-dark">도리와 함께</h2>
              <div className="bg-mint-bg text-mint-dark border border-border-hairline px-4 py-1.5 rounded-full font-semibold text-xs flex items-center gap-1.5 shadow-sm">
                <Sparkle className="w-4 h-4 fill-mint-primary text-mint-primary animate-spin" />
                <span>7일째</span>
              </div>
            </header>

            {/* Subtile Header */}
            <div className="text-center px-6 mt-4">
              <p className="text-mint-dark font-extrabold text-lg">
                도리가 곧 깨어날 것 같아요!
              </p>
              {/* Care Progress Bar */}
              <div className="w-48 h-3 bg-white/70 rounded-full mx-auto mt-3 overflow-hidden border border-border-hairline shadow-inner relative">
                <div
                  className="h-full bg-mint-primary rounded-full transition-all duration-500 shadow-md"
                  style={{ width: `${careProgress}%` }}
                ></div>
              </div>
              <p className="text-[11px] font-bold text-mint-primary/80 mt-1.5">
                돌보기 진행도: {careProgress}%
              </p>
            </div>

            {/* Interactive Big Egg Center Stage */}
            <div className="flex-1 flex flex-col justify-center items-center px-6 py-6 relative">
              {/* Floating Backdrops particles */}
              <Sparkles className="absolute left-12 top-10 text-mint-primary/30 w-8 h-8 animate-sparkle" />
              <Heart className="absolute right-12 bottom-12 text-mint-primary/25 w-6 h-6 animate-sparkle" style={{ animationDelay: "1s" }} />

              <div
                onClick={() => handleCareAction("cheer")}
                className={`relative cursor-pointer transition-all duration-300 ${isEggBouncing ? "scale-105 rotate-3 animate-bounce" : "hover:scale-[1.02]"} animate-float`}
              >
                {/* Big Dinosaur Egg Art */}
                <img
                  src="https://lh3.googleusercontent.com/aida/ADBb0uhiK7Z7g2ul2SKBa8w8V2negq-Kw1dnpkCMiZgjYmF8GautA9_Lt3YoaVRjxjiGTg_cn_tZF0ep403CqjXQO-lclp0ReRhW1c0245JLBKesxiyIYMySvRYKnG0x143TAN8V7q0u6xHEzC0itSgBVJ_VNs7oudbFXNPAVHfQC3e3XFqPMOQl83ZoR-lTIp5kx4Hk9oQVpBSkxqmLONtqNLGu1MkmCCcY6vymsrPKr0p1JU50bIr4HMq_NA"
                  alt="Dinosaur speckled egg in nests"
                  className="w-[300px] h-auto pointer-events-none drop-shadow-md select-none"
                />
              </div>

              {/* Toast response message inside egg care */}
              {careToast && (
                <div className="absolute bottom-4 bg-white/95 border border-border-hairline font-bold text-xs text-mint-dark text-center px-5 py-2.5 rounded-full shadow-md animate-bounce-subtle">
                  {careToast}
                </div>
              )}
            </div>

            {/* Care Interactive Footer */}
            <div className="px-6 space-y-4 mb-2">
              <div className="bg-white/75 border border-border-hairline p-5 rounded-3xl shadow-sm">
                <div className="grid grid-cols-3 gap-4">
                  {/* Wipe Action */}
                  <button
                    onClick={() => handleCareAction("wipe")}
                    className="flex flex-col items-center gap-2 group cursor-pointer active:scale-95 transition-all"
                  >
                    <div className="w-[68px] h-[68px] rounded-full bg-white border border-border-hairline flex items-center justify-center shadow-sm group-hover:bg-mint-bg hover:border-mint-primary/50 transition-all">
                      <Paintbrush className="w-7 h-7 text-mint-primary" />
                    </div>
                    <span className="text-ink-primary font-bold text-[13px]">닦아주기</span>
                  </button>

                  {/* Cheer Action (Primary) */}
                  <button
                    onClick={() => handleCareAction("cheer")}
                    className="flex flex-col items-center gap-2 group cursor-pointer active:scale-95 transition-all"
                  >
                    <div className="w-[68px] h-[68px] rounded-full bg-mint-primary flex items-center justify-center shadow-md group-hover:bg-mint-dark transition-all">
                      <Mic className="w-7 h-7 text-white fill-white/10" />
                    </div>
                    <span className="text-mint-dark font-extrabold text-[13px]">응원하기</span>
                  </button>

                  {/* Blanket Action */}
                  <button
                    onClick={() => handleCareAction("blanket")}
                    className="flex flex-col items-center gap-2 group cursor-pointer active:scale-95 transition-all"
                  >
                    <div className="w-[68px] h-[68px] rounded-full bg-white border border-border-hairline flex items-center justify-center shadow-sm group-hover:bg-mint-bg hover:border-mint-primary/50 transition-all">
                      <Heart className="w-7 h-7 text-mint-primary text-red-400 fill-red-100" />
                    </div>
                    <span className="text-ink-primary font-bold text-[13px]">이불 덮기</span>
                  </button>
                </div>
              </div>

              {careProgress >= 100 ? (
                <button
                  onClick={() => setPhase("hatching")}
                  className="w-full bg-mint-dark hover:bg-mint-dark/95 text-white font-extrabold text-base py-4 rounded-xl shadow-md transition-all animate-pulse block cursor-pointer"
                >
                  호오잇! 아기 공룡 깨우기! 🦕🎉
                </button>
              ) : (
                <p className="text-center text-xs font-bold text-ink-muted/70 pb-2">
                  버튼을 눌러 알을 돌봐주세요! 백퍼센트가 되면 깨어납니다.
                </p>
              )}
            </div>
          </div>
        )}

        {/* ================= PHASE 3: HATCHING (도리 갓 태어난 이름 짓기) ================= */}
        {phase === "hatching" && (
          <div className="flex-1 flex flex-col justify-between py-6 px-6">
            <header className="py-2 flex justify-between items-center bg-transparent">
              <button
                onClick={() => setPhase("egg_care")}
                className="p-2 text-ink-muted hover:text-ink-primary"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div className="font-kid text-2xl font-bold tracking-tight text-mint-primary opacity-50">
                도리와 함께
              </div>
              <div className="w-8"></div>
            </header>

            {/* Character Hatching */}
            <div className="flex-1 flex flex-col items-center justify-center pb-8">
              <div className="relative w-[190px] h-[190px] bg-mint-bg rounded-full flex items-center justify-center border border-border-hairline shadow-sm overflow-hidden animate-bounce-subtle mb-6">
                <img
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuBi5h-MfFKVujVvuyBktZ_5aQhGPWt9u8JrO_veQjU0Ou3xx0KHa1YGxaKPMge3g2wNRnn7CbsWMHYqWxVIjIe1X2iP87goLdU6lHfPU480lJ0E1G7S-h04gWdV6Z84KbTZMKi9qTU6eydZzukC-2GufPzOkP5Kk7BBZUy2rhUrNJDuE8879zaEAb-c4hbBTSX12UhnmHlceJv9ViQ6_JGXUQzRcE8IwvE3cb7owbnzNV2nqwO2m4fvJ-jQo8hxvnEip6KAIVxWMw"
                  alt="Hatched Baby Dori"
                  className="w-[170px] h-auto object-contain scale-[1.12]"
                />
              </div>

              {/* Chat Bubble Storybook */}
              <div className="w-full relative bg-mint-bg border border-border-hairline rounded-[22px] rounded-tl-none p-4 mt-2">
                <p className="font-kid text-xl text-ink-primary font-bold leading-relaxed">
                  와~ 드디어 나왔다! 안녕! <br />
                  너랑 친구하고 싶은데... 나한테 좋은 이름을 지어줄 수 있어?
                </p>
              </div>
            </div>

            {/* Big Input Choice */}
            <form onSubmit={handleConfirmDoriName} className="space-y-4 mt-auto">
              <div className="relative">
                <input
                  required
                  type="text"
                  placeholder="예: 도리"
                  value={doriName}
                  onChange={(e) => setDoriName(e.target.value)}
                  className="w-full h-16 bg-white border border-border-hairline rounded-xl px-4 text-center text-xl font-bold focus:ring-2 focus:ring-mint-primary focus:outline-none transition-all placeholder:text-ink-muted/30"
                />
              </div>

              <button
                type="submit"
                className="w-full h-[54px] bg-mint-primary hover:bg-mint-primary/95 text-white font-bold rounded-xl flex items-center justify-center gap-2 shadow-sm transform active:scale-[0.98] transition-all cursor-pointer"
              >
                보내기
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}

        {/* ================= PHASE 4: USER NAMING (아동 이름 입력 받기) ================= */}
        {phase === "user_naming" && (
          <div className="flex-1 flex flex-col justify-between py-6 px-6">
            <header className="py-2 flex justify-between items-center bg-transparent">
              <button
                onClick={() => setPhase("hatching")}
                className="p-2 text-ink-muted hover:text-ink-primary"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div className="font-kid text-2xl font-bold tracking-tight text-mint-primary opacity-50">
                도리와 함께
              </div>
              <div className="w-8"></div>
            </header>

            {/* Character Dori baby baby */}
            <div className="flex-1 flex flex-col items-center justify-center pb-8">
              <div className="relative w-[190px] h-[190px] bg-amber-50 rounded-full flex items-center justify-center border border-border-hairline shadow-sm overflow-hidden animate-bounce-subtle mb-6">
                <img
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuCx9HpBvYc7zi9F-Fpymqk9y0UAsPeD9VB691T6LCSlKjY74vTwzQmkqWbJB3qYgMU-TXknIoQOI-L1w6odDjFeWzb9--_DMESRU4s9d8K9FsOV37EdSsrsj1D1FkPUAm_AvGYEol7nGlXhMvbVnSYOo3ig8iPga8iafzB9wmmFagpGGS_L1A8NgLtUoET7xJ4qrQ7OdwdfePlJ8DJvtybXWeaY7ZFFaCB1DENX8lJl1HmmvZMvjqw75ZRvEXtGQYeU1LZYVRcqHQ"
                  alt="Dori chosen name"
                  className="w-[170px] h-auto object-contain scale-[1.12]"
                />
              </div>

              {/* Chat Bubble Storybook */}
              <div className="w-full relative bg-mint-bg border border-border-hairline rounded-[22px] rounded-tl-none p-4 mt-2">
                <p className="font-kid text-xl text-ink-primary font-bold leading-relaxed">
                  그럼 내 새로운 이름은 <strong className="text-mint-dark text-2xl font-black">'{doriName}'</strong>이구나! <br />
                  와아 너무 예쁘당! 헤헤. 그럼 사랑스러운 너의 이름은 뭐야?
                </p>
              </div>
            </div>

            {/* Input Choice */}
            <form onSubmit={handleConfirmUserName} className="space-y-4 mt-auto">
              <div className="relative">
                <input
                  required
                  type="text"
                  placeholder="예: 지우"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  className="w-full h-16 bg-white border border-border-hairline rounded-xl px-4 text-center text-xl font-bold focus:ring-2 focus:ring-mint-primary focus:outline-none transition-all placeholder:text-ink-muted/30"
                />
              </div>

              <button
                type="submit"
                className="w-full h-[54px] bg-mint-primary hover:bg-mint-primary/95 text-white font-bold rounded-xl flex items-center justify-center gap-2 shadow-sm transform active:scale-[0.98] transition-all cursor-pointer"
              >
                도리랑 친구 맺기! ✨🦕
              </button>
            </form>
          </div>
        )}

        {/* ================= PHASE 5: CHAT MAIN VIEW (도리의 대화방) ================= */}
        {phase === "chat_main" && (
          <div className="flex-1 flex flex-col justify-between overflow-hidden h-screen">
            {/* Main Header */}
            {activeTab === "settings" ? (
              <header className="px-5 py-4 flex items-center bg-[#FAF6EE] border-b border-border-hairline shrink-0 relative">
                <button
                  onClick={() => setActiveTab("chat")}
                  className="p-1 hover:bg-zinc-100 rounded-full cursor-pointer transition-all active:scale-95 absolute left-4"
                  title="뒤로 가기"
                >
                  <ArrowLeft className="w-5 h-5 text-zinc-700" />
                </button>
                <h1 className="text-lg font-bold text-[#1E4F39] mx-auto font-sans">
                  설정
                </h1>
              </header>
            ) : (
              <header className="px-6 py-3 flex justify-between items-center bg-white/70 backdrop-blur-md border-b border-border-hairline z-10 shadow-sm shrink-0">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 bg-mint-primary rounded-full animate-ping"></span>
                  <h1 className="text-sm font-bold text-mint-dark">
                    1일째 {doriName}와 친구!
                  </h1>
                </div>

                <div className="flex items-center gap-3">
                  {/* Visual speak indicator toggle */}
                  <button
                    onClick={() => {
                      const next = !isSoundEnabled;
                      setIsSoundEnabled(next);
                      if (next && messages.length > 0) {
                        const lastMessage = messages[messages.length - 1];
                        if (lastMessage.sender === "dori") {
                          speakText(lastMessage.text);
                        }
                      } else if (!next) {
                        if ("speechSynthesis" in window) {
                          window.speechSynthesis.cancel();
                        }
                      }
                    }}
                    title="소리 읽기 설정"
                    className={`w-9 h-9 flex items-center justify-center rounded-full border border-border-hairline transition-all active:scale-95 ${isSoundEnabled ? "bg-mint-bg text-mint-dark hover:bg-mint-bg/80" : "bg-white text-ink-muted hover:bg-zinc-50"}`}
                  >
                    {isSoundEnabled ? (
                      <Volume2 className="w-4 h-4 animate-bounce-subtle" />
                    ) : (
                      <VolumeX className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </header>
            )}

            {/* MAIN TABBED PANELS CANVAS */}
            <div className="flex-1 overflow-y-auto relative bg-surface-bg custom-scroll flex flex-col">
              
              {/* TAB 1: FRIEND CHAT COMPONENT */}
              {activeTab === "chat" && (
                <div className="flex-1 flex flex-col">
                  {chatMode === "voice" ? (
                    <div className="flex-1 flex flex-col justify-between relative bg-[#FAF6EE] select-none">
                      {/* Giant character illustration view */}
                      <div className="flex-1 flex flex-col items-center justify-center p-6 relative">
                        <img
                          src="https://lh3.googleusercontent.com/aida-public/AB6AXuCx9HpBvYc7zi9F-Fpymqk9y0UAsPeD9VB691T6LCSlKjY74vTwzQmkqWbJB3qYgMU-TXknIoQOI-L1w6odDjFeWzb9--_DMESRU4s9d8K9FsOV37EdSsrsj1D1FkPUAm_AvGYEol7nGlXhMvbVnSYOo3ig8iPga8iafzB9wmmFagpGGS_L1A8NgLtUoET7xJ4qrQ7OdwdfePlJ8DJvtybXWeaY7ZFFaCB1DENX8lJl1HmmvZMvjqw75ZRvEXtGQYeU1LZYVRcqHQ"
                          alt={doriName}
                          className="w-[280px] h-auto object-contain animate-float drop-shadow-md"
                        />
                        {/* Semi-transparent capsule bubble */}
                        <div className="mt-4 bg-white/70 backdrop-blur-md border border-mint-primary/45 px-6 py-2.5 rounded-full shadow-sm text-center font-bold text-xs text-mint-dark">
                          {loading ? "생각 중이야용... 🦕💭" : "오늘 기분은 어때?"}
                        </div>
                      </div>

                      {/* White bottom sliding drawer panel */}
                      <div className="w-full bg-white rounded-t-[36px] border-t border-border-hairline shadow-[0_-8px_30px_rgba(0,0,0,0.03)] px-6 pb-6 pt-2 shrink-0">
                        {/* Upper Handle drag icon */}
                        <div className="w-12 h-1 bg-zinc-200/80 rounded-full mx-auto my-3"></div>

                        {/* Speech Bubble Card */}
                        <div className="flex justify-center mb-6">
                          <div className="bg-[#E6F2EA] border border-[#D5EADF] text-[#266A4C] px-5 py-3 rounded-2xl font-bold text-center inline-block max-w-[95%] shadow-sm text-sm">
                            {messages[messages.length - 1]?.text || "오늘은 어떤 하루였어?"}
                          </div>
                        </div>

                        {/* Three Action Interaction Buttons */}
                        <div className="flex items-center justify-center gap-8 mb-2">
                          {/* Left: gray thin circle reset button */}
                          <button
                            onClick={() => {
                              const greetingText = `오오잇? ${userName}야! 다시 도리랑 예쁘게 속닥여볼깡? (꼬리 흔들!)`;
                              setMessages((prev) => [
                                ...prev,
                                {
                                  id: Math.random().toString(),
                                  sender: "dori",
                                  text: greetingText,
                                  timestamp: new Date().toLocaleTimeString("ko-KR", {
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  }),
                                },
                              ]);
                              speakText(greetingText);
                            }}
                            className="w-12 h-12 rounded-full border border-zinc-200/85 hover:bg-zinc-50 flex items-center justify-center text-zinc-500 active:scale-95 transition-all shadow-sm bg-white cursor-pointer"
                            title="다시 시작하기"
                          >
                            <X className="w-5 h-5 text-zinc-600" />
                          </button>

                          {/* Center: Large glowing green circle Mic button */}
                          <div className="relative group">
                            <div className="absolute -inset-2 bg-mint-primary/15 rounded-full blur-md animate-pulse"></div>
                            <button
                              onClick={() => {
                                const activePrompts = [
                                  "오늘 유치원 버스에서 재미있는 노래 기차를 불렀어용! 🦕",
                                  "오늘 밤에는 귀여운 도리랑 꼭 같이 잠들고 싶어용 💖",
                                  "도리야 귀여운 손을 나한테 흔들어 줄래? ✨",
                                  "친구랑 놀이터 정글짐 도토리 나무 꼭대기까지 올라갔는데 하나도 안 무서웠어용!"
                                ];
                                const choice = activePrompts[Math.floor(Math.random() * activePrompts.length)];
                                handleSendMessage(choice);
                              }}
                              className="relative w-16 h-16 rounded-full bg-[#6FB28F] hover:bg-[#5FA27F] flex items-center justify-center text-white active:scale-95 transition-all shadow-lg cursor-pointer"
                              title="말하기 발화"
                            >
                              <Mic className="w-7 h-7 fill-white/10" />
                            </button>
                          </div>

                          {/* Right: Bubble button that pivots to Text Editor main log */}
                          <button
                            onClick={() => setChatMode("text")}
                            className="w-12 h-12 rounded-full border border-zinc-200/85 hover:bg-zinc-50 flex items-center justify-center text-zinc-500 active:scale-95 transition-all shadow-sm bg-white cursor-pointer"
                            title="텍스트 자판 대화"
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2.5"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              className="w-5 h-5 text-zinc-600"
                            >
                              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                            </svg>
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="flex-1 flex flex-col">
                      {/* Dori Character Stage Header */}
                      <div className="py-6 flex flex-col items-center bg-gradient-to-b from-mint-bg/40 to-transparent shrink-0">
                        <div className="w-[100px] h-[100px] rounded-full bg-white/60 hover:bg-mint-bg flex items-center justify-center border border-border-hairline shadow-sm relative overflow-hidden transition-all duration-300">
                          <img
                            src="https://lh3.googleusercontent.com/aida-public/AB6AXuBjiMkj_s_1NSAFXw-N8MTJvwMT0eb5NurMuvJztgAaPj-l67JXO2gEGW5UhxD2jwuA-LPp3xKt8hIbzgu-4pjZ4f6l4fwuCvcJFvgcraU9bBBE1sQVsGJQpLXhfm0ZmxZ-7BfuMR_NN92o2mp4OEaRdbJcCDWjoaio4JjpLe8bbULSuargAKDDO2v8a2sEBRnLHxAmNAfTC9kcLWOgSIcR5wZLuQd9psh73YU05J_X-nA6bhF7WXo650kBPkvu9VOeIXCG2ODtzw"
                            alt="Profile Dori"
                            className="w-[84px] h-[84px] object-contain animate-float"
                          />
                        </div>
                        
                        <span className="bg-white/80 border border-border-hairline text-[11px] text-ink-muted px-3 py-1 rounded-full font-bold mt-2 shadow-sm">
                          {loading ? "듣고 있어용... 🦕💭" : "오늘 기분은 어때용?"}
                        </span>
                      </div>

                      {/* Staggered chat dialogue stream */}
                      <div className="flex-1 px-4 py-4 space-y-4">
                        {messages.map((item) => (
                          <div
                            key={item.id}
                            className={`flex gap-2.5 items-end ${item.sender === "user" ? "justify-end" : "justify-start"}`}
                          >
                            {item.sender !== "user" && (
                              <div className="w-7 h-7 rounded-full bg-mint-primary border border-border-hairline overflow-hidden flex items-center justify-center shrink-0">
                                <span className="font-kid text-white text-[15px] font-extrabold">도</span>
                              </div>
                            )}

                            <div
                              className={`max-w-[85%] border border-border-hairline p-4 text-[15px] leading-relaxed shadow-sm ${item.sender === "user" ? "bg-user-bubble text-ink-primary rounded-[18px] rounded-tr-none" : "bg-mint-bg text-mint-dark font-medium rounded-[18px] rounded-tl-none font-sans"}`}
                            >
                              <p>{item.text}</p>
                              <span className="text-[10px] text-ink-muted/50 block mt-1 text-right">
                                {item.timestamp}
                              </span>
                            </div>
                          </div>
                        ))}

                        {loading && (
                          <div className="flex gap-2.5 items-end justify-start">
                            <div className="w-7 h-7 rounded-full bg-mint-primary overflow-hidden flex items-center justify-center shrink-0">
                              <span className="font-kid text-white text-[15px] font-extrabold animate-ping">도</span>
                            </div>
                            <div className="bg-mint-bg border border-border-hairline p-4 rounded-[18px] rounded-tl-none flex items-center gap-1">
                              <span className="w-2 h-2 bg-mint-primary rounded-full animate-bounce"></span>
                              <span className="w-2 h-2 bg-mint-primary rounded-full animate-bounce" style={{ animationDelay: "0.2s" }}></span>
                              <span className="w-2 h-2 bg-mint-primary rounded-full animate-bounce" style={{ animationDelay: "0.4s" }}></span>
                            </div>
                          </div>
                        )}

                        <div ref={messagesEndRef} />
                      </div>

                      {/* Kid-friendly Quick Replies */}
                      <div className="p-3 bg-white/40 border-t border-border-hairline overflow-x-auto whitespace-nowrap scrollbar-none shrink-0 flex gap-2">
                        {[
                          "도리야 안녕!",
                          "오늘 기분 좋아용",
                          "오늘 친구랑 싸웠어 속상해용..",
                          "엄마한테 혼났어 눈물이 나",
                          "나 팔을 다쳤어 아파용",
                          "오늘 유치원에서 칭찬받았어!"
                        ].map((replyText, i) => (
                          <button
                            key={i}
                            onClick={() => handleSendQuickReply(replyText)}
                            className="bg-white hover:bg-mint-bg hover:text-mint-dark border border-border-hairline active:scale-95 text-xs text-ink-muted font-bold px-4 py-2 rounded-full cursor-pointer transition-all inline-block shadow-sm"
                          >
                            {replyText}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2: STORYTIME TALE COMPONENT */}
              {activeTab === "story" && (
                <div className="p-5 space-y-6 flex-1 flex flex-col">
                  {/* bedtime story creator header */}
                  <div className="bg-white/70 border border-border-hairline p-5 rounded-2xl shadow-sm text-center">
                    <BookOpen className="w-8 h-8 text-mint-primary mx-auto mb-2 animate-bounce-subtle" />
                    <h3 className="font-bold text-ink-primary text-base">
                      도리와 맞춤 동화책 읽기
                    </h3>
                    <p className="text-xs text-ink-muted/80 mt-1 leading-relaxed">
                      오늘 대화 내용을 담은 동화나, 아이가 좋아하는 키워드로
                      따스한 동화 한 편을 즉석에서 지어 조용히 감상할 수 있습니다.
                    </p>
                  </div>

                  {/* Bedtime AI generator form */}
                  <form
                    onSubmit={handleGenerateStory}
                    className="bg-white border border-border-hairline p-4 rounded-2xl shadow-sm space-y-3"
                  >
                    <div className="flex items-center gap-2 text-mint-dark font-bold text-xs">
                      <Sparkles className="w-4 h-4 text-amber-400" />
                      <span>원하는 동화 주제 입력해용</span>
                    </div>

                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="예: 은하수 기차, 과자 나라, 마법 담요"
                        value={storyTopic}
                        onChange={(e) => setStoryTopic(e.target.value)}
                        className="flex-1 bg-zinc-50 border border-border-hairline rounded-xl px-4 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-mint-primary focus:bg-white text-ink-primary"
                      />
                      <button
                        type="submit"
                        disabled={generatingStory}
                        className="bg-mint-primary hover:bg-mint-primary/95 text-white active:scale-95 text-xs font-bold px-4 py-3 rounded-xl transition-all cursor-pointer flex items-center gap-1"
                      >
                        {generatingStory ? (
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          "생성"
                        )}
                      </button>
                    </div>
                  </form>

                  {/* Gen Story Response area */}
                  {(generatingStory || generatedStoryText) && (
                    <div className="bg-amber-50/70 border border-amber-100 rounded-2xl p-5 space-y-4 animate-fade-in shadow-sm">
                      <div className="flex justify-between items-center border-b border-amber-200/50 pb-2">
                        <span className="text-xs font-bold text-amber-800 flex items-center gap-1.5">
                          <Sparkle className="w-4 h-4 text-amber-500 fill-amber-300 animate-spin" />
                          나만의 포근한 동화나라
                        </span>
                        {generatedStoryText && (
                          <button
                            onClick={() => speakText(generatedStoryText)}
                            className="bg-white border border-amber-200 text-amber-700 font-bold hover:bg-amber-100/50 px-3 py-1 rounded-full text-[10px] cursor-pointer"
                          >
                            소리로 읽기 🎧
                          </button>
                        )}
                      </div>

                      {generatingStory ? (
                        <div className="space-y-2 py-4">
                          <div className="h-3 bg-amber-200/40 rounded-full animate-pulse w-full"></div>
                          <div className="h-3 bg-amber-200/40 rounded-full animate-pulse w-5/6"></div>
                          <div className="h-3 bg-amber-200/40 rounded-full animate-pulse w-4/5"></div>
                          <p className="text-[11px] font-bold text-amber-700/60 text-center pt-2">
                            도리가 과자 열차를 몰아 우주 동화를 쓰고 있어요... 🚂
                          </p>
                        </div>
                      ) : (
                        <div className="font-sans text-sm text-ink-primary leading-relaxed whitespace-pre-wrap">
                          {generatedStoryText}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Static library books stories list */}
                  <div className="space-y-4 pt-2">
                    <h4 className="text-xs font-bold text-ink-muted flex items-center gap-1">
                      <BookOpen className="w-3.5 h-3.5 text-mint-primary" />
                      <span>무지개 도리 도서관 추천 동화</span>
                    </h4>

                    {selectedStory ? (
                      <div className="bg-white border border-border-hairline rounded-2xl p-5 space-y-4 relative shadow-sm">
                        <button
                          onClick={() => setSelectedStory(null)}
                          className="absolute right-3 top-3 w-7 h-7 rounded-full bg-zinc-100 flex items-center justify-center hover:bg-zinc-200 transition-all text-ink-muted text-sm"
                        >
                          <X className="w-4 h-4" />
                        </button>

                        <div className="flex gap-3 items-center border-b border-zinc-100 pb-2">
                          <div className="w-12 h-12 rounded-lg overflow-hidden border border-border-hairline shrink-0">
                            <img
                              src={selectedStory.illustration}
                              alt="Book cover"
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div>
                            <h5 className="font-bold text-sm text-ink-primary">
                              {selectedStory.title}
                            </h5>
                            <button
                              onClick={() => speakText(selectedStory.content)}
                              className="text-mint-dark font-extrabold text-[10px] flex items-center gap-1 mt-0.5"
                            >
                              🎧 전체 직접 소리로 읽기
                            </button>
                          </div>
                        </div>

                        <p className="text-sm font-sans text-ink-primary leading-relaxed whitespace-pre-line bg-zinc-50/50 p-4 rounded-xl border border-dotted border-border-hairline">
                          {selectedStory.content}
                        </p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 gap-3">
                        {staticStories.map((story, idx) => (
                          <div
                            key={idx}
                            onClick={() => setSelectedStory(story)}
                            className="bg-white hover:bg-mint-bg/20 border border-border-hairline rounded-2xl p-3.5 flex items-center gap-4 cursor-pointer transition-all shadow-sm active:scale-[0.99]"
                          >
                            <img
                              src={story.illustration}
                              alt={story.title}
                              className="w-16 h-16 rounded-xl object-cover hairline-border"
                            />
                            <div className="flex-1 min-w-0">
                              <h5 className="font-extrabold text-sm text-ink-primary truncate">
                                {story.title}
                              </h5>
                              <p className="text-xs text-ink-muted/80 truncate mt-1 leading-normal font-sans">
                                {story.content}
                              </p>
                            </div>
                            <ChevronRight className="w-4 h-4 text-ink-muted" />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 3: SETTINGS VIEW */}
              {activeTab === "settings" && (
                <div className="flex-1 bg-[#FAF6EE] p-5 space-y-6 overflow-y-auto select-none custom-scroll">
                  {/* Profile Header */}
                  <div className="flex items-center gap-4 py-2">
                    <div className="w-[74px] h-[74px] rounded-full bg-white flex items-center justify-center border border-border-hairline shadow-sm overflow-hidden p-1">
                      <img
                        src="https://lh3.googleusercontent.com/aida-public/AB6AXuBjiMkj_s_1NSAFXw-N8MTJvwMT0eb5NurMuvJztgAaPj-l67JXO2gEGW5UhxD2jwuA-LPp3xKt8hIbzgu-4pjZ4f6l4fwuCvcJFvgcraU9bBBE1sQVsGJQpLXhfm0ZmxZ-7BfuMR_NN92o2mp4OEaRdbJcCDWjoaio4JjpLe8bbULSuargAKDDO2v8a2sEBRnLHxAmNAfTC9kcLWOgSIcR5wZLuQd9psh73YU05J_X-nA6bhF7WXo650kBPkvu9VOeIXCG2ODtzw"
                        alt={doriName}
                        className="w-[60px] h-[60px] object-contain animate-float"
                      />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-ink-primary font-sans">
                        {doriName}와 친구
                      </h2>
                      <p className="text-xs text-ink-muted mt-0.5">
                        어린이 사용자
                      </p>
                    </div>
                  </div>

                  {/* Section: 음성 */}
                  <div className="space-y-2">
                    <h3 className="text-[13px] font-bold text-ink-muted px-1">
                      음성
                    </h3>
                    <div className="bg-white rounded-2xl border border-border-hairline p-4 space-y-3 shadow-[0_2px_8px_rgba(0,0,0,0.015)]">
                      <div className="flex items-center justify-between">
                        <span className="text-[14px] font-medium text-zinc-900">
                          도리 목소리 듣기 (TTS)
                        </span>
                        {/* Toggle button */}
                        <button
                          onClick={() => {
                            const next = !isSoundEnabled;
                            setIsSoundEnabled(next);
                            if (next && messages.length > 0) {
                              const lastMessage = messages[messages.length - 1];
                              if (lastMessage.sender === "dori") {
                                speakText(lastMessage.text);
                              }
                            } else if (!next) {
                              if ("speechSynthesis" in window) {
                                window.speechSynthesis.cancel();
                              }
                            }
                          }}
                          className={`w-[50px] h-[28px] rounded-full transition-colors relative cursor-pointer outline-none ${
                            isSoundEnabled ? "bg-[#5FA27F]" : "bg-zinc-200"
                          }`}
                        >
                          <div
                            className={`w-[22px] h-[22px] bg-white rounded-full absolute top-[3px] shadow transition-all ${
                              isSoundEnabled ? "left-[25px]" : "left-[3px]"
                            }`}
                          />
                        </button>
                      </div>

                      <hr className="border-t border-zinc-100" />

                      <div className="flex items-center justify-between">
                        <span className="text-[14px] font-medium text-zinc-900">
                          마이크 권한
                        </span>
                        <span className="text-[14px] text-zinc-400">
                          허용됨
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Section: 보호자 */}
                  <div className="space-y-2">
                    <h3 className="text-[13px] font-bold text-ink-muted px-1">
                      보호자
                    </h3>
                    <div className="bg-white rounded-2xl border border-border-hairline p-4 space-y-3 shadow-[0_2px_8px_rgba(0,0,0,0.015)]">
                      <div className="flex items-center justify-between">
                        <span className="text-[14px] font-medium text-zinc-900">
                          보호자 이메일
                        </span>
                        {isEditingEmail ? (
                          <div className="flex items-center gap-1">
                            <input
                              type="email"
                              value={guardianEmail}
                              onChange={(e) => setGuardianEmail(e.target.value)}
                              onBlur={() => setIsEditingEmail(false)}
                              onKeyDown={(e) => e.key === "Enter" && setIsEditingEmail(false)}
                              autoFocus
                              className="text-xs border border-zinc-200 px-2 py-1 rounded-lg w-40 text-right focus:outline-none focus:border-mint-primary"
                              placeholder="이메일을 입력하세요"
                            />
                          </div>
                        ) : (
                          <button
                            onClick={() => setIsEditingEmail(true)}
                            className="flex items-center gap-1 group text-[14px] text-zinc-400 hover:text-[#266A4C]"
                          >
                            <span className="font-sans">
                              {guardianEmail
                                ? guardianEmail.replace(/(.{3})(.*)(@.*)/, "$1***$3")
                                : "par***@example.com"}
                            </span>
                            <ChevronRight className="w-4 h-4 text-zinc-300 group-hover:text-zinc-500" />
                          </button>
                        )}
                      </div>

                      <hr className="border-t border-zinc-100" />

                      <div className="flex items-center justify-between">
                        <span className="text-[14px] font-medium text-zinc-900">
                          알림 시간
                        </span>
                        {isEditingAlarm ? (
                          <select
                            value={alarmTime}
                            onChange={(e) => {
                              setAlarmTime(e.target.value);
                              setIsEditingAlarm(false);
                            }}
                            onBlur={() => setIsEditingAlarm(false)}
                            autoFocus
                            className="text-xs border border-zinc-200 px-2 py-1 rounded-lg text-zinc-700 bg-white focus:outline-none font-sans"
                          >
                            {["오후 6:00", "오후 7:00", "오후 8:00", "오후 9:00", "오후 10:00"].map((t) => (
                              <option key={t} value={t}>
                                {t}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <button
                            onClick={() => setIsEditingAlarm(true)}
                            className="flex items-center gap-1 group text-[14px] text-zinc-400 hover:text-[#266A4C]"
                          >
                            <span className="font-sans">{alarmTime}</span>
                            <ChevronRight className="w-4 h-4 text-zinc-300 group-hover:text-zinc-500" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Section: 기록 */}
                  <div className="space-y-2">
                    <h3 className="text-[13px] font-bold text-ink-muted px-1">
                      기록
                    </h3>
                    <div className="bg-white rounded-2xl border border-border-hairline p-4 space-y-3 shadow-[0_2px_8px_rgba(0,0,0,0.015)]">
                      <div className="flex items-center justify-between">
                        <span className="text-[14px] font-medium text-zinc-900">
                          이번 주 스트릭
                        </span>
                        <div className="bg-[#E6F2EA] text-[#266A4C] px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 self-center select-none font-sans">
                          🌱 1일째
                        </div>
                      </div>

                      <hr className="border-t border-zinc-100" />

                      <div className="flex items-center justify-between">
                        <span className="text-[14px] font-medium text-zinc-900">
                          지난 대화 요약
                        </span>
                        <button
                          onClick={() => setShowSummaryModal(true)}
                          className="flex items-center gap-1 group text-[14px] text-zinc-400 hover:text-[#266A4C]"
                        >
                          <ChevronRight className="w-4 h-4 text-zinc-300 group-hover:text-zinc-400" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* RESET BUTTON */}
                  <div className="pt-2">
                    <button
                      onClick={handleResetApplication}
                      className="w-full bg-white hover:bg-red-50 border border-zinc-200 text-red-500 font-bold text-[14px] py-4 rounded-2xl cursor-pointer transition-all flex items-center justify-center gap-1 shadow-sm active:scale-[0.98] font-sans"
                    >
                      처음으로 돌아가기 (메모리 초기화)
                    </button>
                  </div>

                  {/* Dialog modal for dialog summary */}
                  {showSummaryModal && (
                    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4 backdrop-blur-sm">
                      <div className="bg-white rounded-3xl border border-zinc-200 p-5 w-full max-w-sm space-y-4 animate-scale-up relative">
                        <button
                          onClick={() => setShowSummaryModal(false)}
                          className="absolute right-3.5 top-3.5 w-7 h-7 rounded-full bg-zinc-100 flex items-center justify-center hover:bg-zinc-200 text-zinc-500 transition-all text-xs cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                        <h4 className="font-extrabold text-[15px] text-[#1E4F39] text-center font-sans pt-1">
                          지난 대화 및 안전 진단 요약
                        </h4>
                        <div className="max-h-[300px] overflow-y-auto space-y-3 p-1 text-xs text-zinc-600 leading-relaxed font-sans scrollbar-thin">
                          {alerts.length === 0 ? (
                            <div className="text-center py-6 space-y-2">
                              <CheckCircle2 className="w-8 h-8 text-mint-primary mx-auto opacity-70" />
                              <p className="text-zinc-400 font-bold">감지된 위험 알림이나 불안 징후가 없이 아주 안전해요!</p>
                            </div>
                          ) : (
                            <div className="space-y-2.5">
                              {alerts.map((al, idx) => (
                                <div key={idx} className="bg-zinc-50 p-3 rounded-xl border border-zinc-100 flex flex-col gap-1">
                                  <span className="font-bold text-red-500 text-[10px]">{al.category} ({al.timestamp})</span>
                                  <p className="font-semibold text-zinc-800 text-xs">"{al.description}"</p>
                                  <p className="text-[10px] text-zinc-400 italic">감지 발화: "{al.messageSnippet}"</p>
                                </div>
                              ))}
                            </div>
                          )}
                          <div className="pt-2.5 border-t border-dashed border-zinc-100 text-center">
                            <span className="font-bold block text-zinc-500 text-[10px] mb-1">전체 누적 대화 메시지 수:</span>
                            <p className="text-zinc-600 font-bold">{messages.length}개</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Custom Dialog modal for resetting application */}
                  {showResetModal && (
                    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4 backdrop-blur-sm">
                      <div className="bg-white rounded-3xl border border-zinc-200 p-6 w-full max-w-sm space-y-5 animate-scale-up text-center">
                        <div className="w-12 h-12 rounded-full bg-red-50 text-red-500 mx-auto flex items-center justify-center">
                          <RefreshCw className="w-6 h-6 animate-spin-slow" />
                        </div>
                        <div className="space-y-2">
                          <h4 className="font-bold text-[16px] text-zinc-900 font-sans">
                            도리 초기화 확인
                          </h4>
                          <p className="text-xs text-zinc-500 leading-relaxed font-sans">
                            처음부터 공룡 알을 다시 부화시키겠어용?<br />
                            모든 대화 내용과 보호자 설정이 완전히 지워집니다.
                          </p>
                        </div>
                        <div className="flex gap-3">
                          <button
                            onClick={() => setShowResetModal(false)}
                            className="flex-1 py-3 bg-zinc-100 hover:bg-zinc-200/80 rounded-2xl text-xs font-bold text-zinc-700 transition-all cursor-pointer active:scale-[0.98] font-sans"
                          >
                            취소하기
                          </button>
                          <button
                            onClick={executeReset}
                            className="flex-1 py-3 bg-red-500 hover:bg-red-600 rounded-2xl text-xs font-bold text-white transition-all cursor-pointer active:scale-[0.98] font-sans"
                          >
                            초기화하기
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* TAB CONTROLS NAVIGATION BAR */}
            <footer className="h-20 bg-white border-t border-border-hairline shadow-sm shrink-0 flex items-center justify-around px-6 pb-2 z-10 select-none">
              {/* Button TAB Friend */}
              <button
                onClick={() => setActiveTab("chat")}
                className={`flex flex-col items-center gap-1 w-16 cursor-pointer transform active:scale-95 transition-all ${activeTab === "chat" ? "text-mint-primary font-boldScale" : "text-ink-muted/65"}`}
              >
                <div className={`p-1.5 rounded-xl ${activeTab === "chat" ? "bg-mint-bg text-mint-dark" : "text-ink-muted/65"}`}>
                  <Baby className="w-5 h-5" />
                </div>
                <span className="text-[11px] font-bold text-center">친구</span>
              </button>

              {/* Button TAB Story */}
              <button
                onClick={() => setActiveTab("story")}
                className={`flex flex-col items-center gap-1 w-16 cursor-pointer transform active:scale-[0.95] transition-all ${activeTab === "story" ? "text-mint-primary font-boldScale" : "text-ink-muted/65"}`}
              >
                <div className={`p-1.5 rounded-xl ${activeTab === "story" ? "bg-mint-bg text-mint-dark" : "text-ink-muted/65"}`}>
                  <BookOpen className="w-5 h-5" />
                </div>
                <span className="text-[11px] font-bold text-center">이야기</span>
              </button>

              {/* Button TAB Settings */}
              <button
                onClick={() => setActiveTab("settings")}
                id="footer-tab-settings"
                className={`flex flex-col items-center gap-1 w-16 cursor-pointer transform active:scale-[0.95] transition-all ${activeTab === "settings" ? "text-mint-primary font-boldScale" : "text-ink-muted/65"}`}
              >
                <div className={`p-1.5 rounded-xl ${activeTab === "settings" ? "bg-mint-bg text-mint-dark" : "text-ink-muted/65"}`}>
                  <Settings className="w-5 h-5" />
                </div>
                <span className="text-[11px] font-bold text-center">설정</span>
              </button>
            </footer>

            {/* BOTTOM PHYSICAL INPUT FIELD STREAM - FIXED TO BOTTOM ONLY ON CHAT PANEL TABS */}
            {activeTab === "chat" && chatMode === "text" && (
              <div className="bg-white border-t border-border-hairline px-4 justify-between items-end pt-3 pb-8 shrink-0 flex gap-3 relative z-20">
                {/* Voice simulated microphone toggle */}
                <button
                  onClick={() => {
                    setChatMode("voice");
                  }}
                  title="음성 대화 전환"
                  className="w-11 h-11 flex-shrink-0 flex items-center justify-center rounded-full border-2 border-mint-primary bg-white text-mint-primary hover:bg-mint-bg transition-all active:scale-90 shadow-sm cursor-pointer"
                >
                  <Mic className="w-5 h-5 fill-mint-primary/10" />
                </button>

                {/* Input Text box area */}
                <div className="flex-1 bg-zinc-50 text-ink-primary border border-border-hairline rounded-[22px] px-4 py-2 flex items-center min-h-[44px]">
                  <textarea
                    rows={1}
                    value={currentInput}
                    onChange={(e) => setCurrentInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        handleSendMessage();
                      }
                    }}
                    placeholder="메시지를 입력하세용"
                    className="w-full bg-transparent border-none text-ink-primary text-sm focus:ring-0 focus:outline-none resize-none placeholder:text-ink-muted/30 max-h-[100px] overflow-y-auto custom-scroll leading-normal font-sans py-1"
                  />
                </div>

                {/* Send action Button */}
                <button
                  onClick={() => handleSendMessage()}
                  disabled={loading}
                  className="bg-mint-primary hover:bg-mint-bg flex-shrink-0 hover:text-mint-dark text-white px-5 py-2.5 rounded-[12px] font-bold text-xs transition-all active:scale-95 shadow-sm select-none cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <span>보내기</span>
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
