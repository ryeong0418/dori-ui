import React, { useEffect, useRef, useState } from "react";
import {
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
  RefreshCw,
  MessageCircle,
  Settings,
} from "lucide-react";
import { Message, AppPhase, AlertReport } from "./types";
import doriEgg from "./assets/dori-egg.png";
import doriEggWhole from "./assets/dori-egg-whole.png";
import tabStory from "./assets/tab-story.png";
import tabPlay from "./assets/tab-play.png";
import tabGrowth from "./assets/tab-growth.png";
import tabSettings from "./assets/tab-settings.png";

const ls = {
  get: (k: string) =>
    typeof window === "undefined" ? null : window.localStorage.getItem(k),
  set: (k: string, v: string) => {
    if (typeof window !== "undefined") window.localStorage.setItem(k, v);
  },
};

function StarsBackdrop() {
  const stars = [
    { top: "8%", left: "6%", color: "oklch(0.85 0.09 90)", size: 14, delay: "0s" },
    { top: "14%", right: "8%", color: "oklch(0.86 0.07 320)", size: 18, delay: "0.6s" },
    { top: "30%", left: "3%", color: "oklch(0.9 0.08 150)", size: 12, delay: "1.2s" },
    { top: "40%", right: "5%", color: "oklch(0.88 0.09 60)", size: 20, delay: "0.3s" },
    { bottom: "26%", left: "5%", color: "oklch(0.88 0.08 320)", size: 14, delay: "1.6s" },
    { bottom: "20%", right: "7%", color: "oklch(0.9 0.08 150)", size: 16, delay: "0.9s" },
    { top: "55%", left: "10%", color: "oklch(0.9 0.07 60)", size: 10, delay: "2.1s" },
    { top: "62%", right: "12%", color: "oklch(0.88 0.08 320)", size: 12, delay: "1.4s" },
  ];
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {stars.map((s, i) => (
        <svg
          key={i}
          className="absolute animate-sparkle"
          style={{ ...s, width: s.size, height: s.size, animationDelay: s.delay }}
          viewBox="0 0 24 24"
          fill={s.color}
        >
          <path d="M12 2l2.39 6.96L22 9.27l-5.6 4.87L18.18 22 12 18.27 5.82 22l1.78-7.86L2 9.27l7.61-.31z" />
        </svg>
      ))}
    </div>
  );
}

export default function App() {
  const [hydrated, setHydrated] = useState(false);
  const [phase, setPhase] = useState<AppPhase>("onboarding");
  const [guardianEmail, setGuardianEmail] = useState("");
  const [doriName, setDoriName] = useState("도리");
  const [userName, setUserName] = useState("지우");
  const [chatMode, setChatMode] = useState<"voice" | "text">("voice");
  const [careProgress, setCareProgress] = useState(40);
  const [messages, setMessages] = useState<Message[]>([]);
  const [alerts, setAlerts] = useState<AlertReport[]>([]);
  const [isSoundEnabled, setIsSoundEnabled] = useState(true);
  const [alarmTime, setAlarmTime] = useState("오후 8:00");

  useEffect(() => {
    setPhase((ls.get("dori_phase") as AppPhase) || "onboarding");
    setGuardianEmail(ls.get("dori_guardian_email") || "");
    setDoriName(ls.get("dori_name") || "도리");
    setUserName(ls.get("dori_user_name") || "지우");
    setChatMode((ls.get("dori_chat_mode") as "voice" | "text") || "voice");
    const cp = ls.get("dori_care_progress");
    setCareProgress(cp ? parseInt(cp, 10) : 40);
    const m = ls.get("dori_messages");
    if (m) setMessages(JSON.parse(m));
    const a = ls.get("dori_alerts");
    if (a) setAlerts(JSON.parse(a));
    setIsSoundEnabled(ls.get("dori_sound_enabled") !== "false");
    setAlarmTime(ls.get("dori_alarm_time") || "오후 8:00");
    setHydrated(true);
  }, []);

  const [isEggBouncing, setIsEggBouncing] = useState(false);
  const [careToast, setCareToast] = useState("");
  const [currentInput, setCurrentInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<"chat" | "story" | "growth" | "settings">("chat");
  const [storyTopic, setStoryTopic] = useState("");
  const [generatingStory, setGeneratingStory] = useState(false);
  const [generatedStoryText, setGeneratedStoryText] = useState("");
  const [selectedStory, setSelectedStory] = useState<{
    title: string;
    content: string;
    illustration: string;
  } | null>(null);
  const [showSummaryModal, setShowSummaryModal] = useState(false);
  const [showResetModal, setShowResetModal] = useState(false);
  const [isEditingEmail, setIsEditingEmail] = useState(false);
  const [isEditingAlarm, setIsEditingAlarm] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  useEffect(() => { if (hydrated) ls.set("dori_phase", phase); }, [phase, hydrated]);
  useEffect(() => { if (hydrated) ls.set("dori_guardian_email", guardianEmail); }, [guardianEmail, hydrated]);
  useEffect(() => { if (hydrated) ls.set("dori_alarm_time", alarmTime); }, [alarmTime, hydrated]);
  useEffect(() => { if (hydrated) ls.set("dori_name", doriName); }, [doriName, hydrated]);
  useEffect(() => { if (hydrated) ls.set("dori_user_name", userName); }, [userName, hydrated]);
  useEffect(() => { if (hydrated) ls.set("dori_care_progress", String(careProgress)); }, [careProgress, hydrated]);
  useEffect(() => { if (hydrated) ls.set("dori_messages", JSON.stringify(messages)); }, [messages, hydrated]);
  useEffect(() => { if (hydrated) ls.set("dori_alerts", JSON.stringify(alerts)); }, [alerts, hydrated]);
  useEffect(() => { if (hydrated) ls.set("dori_sound_enabled", String(isSoundEnabled)); }, [isSoundEnabled, hydrated]);
  useEffect(() => { if (hydrated) ls.set("dori_chat_mode", chatMode); }, [chatMode, hydrated]);

  const speakText = (text: string) => {
    if (!isSoundEnabled) return;
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const clean = text.replace(/\([^)]+\)/g, "").trim();
    const u = new SpeechSynthesisUtterance(clean);
    u.lang = "ko-KR";
    u.rate = 1.05;
    window.speechSynthesis.speak(u);
  };

  const timeNow = () =>
    new Date().toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" });

  const handleCareAction = (type: "wipe" | "cheer" | "blanket") => {
    setIsEggBouncing(true);
    setTimeout(() => setIsEggBouncing(false), 1000);
    let add = 15;
    let text = "";
    if (type === "wipe") { add = 15; text = "도리알을 살살 닦아주었어요. 반짝반짝 빛이 나요! ✨"; }
    else if (type === "cheer") { add = 20; text = "도리에게 기쁜 목소리로 응원했어요! 알이 웅성웅성 움직여요! 🦕"; }
    else { add = 10; text = "포근하고 예쁜 분홍색 이불을 덮어주었어요. 알이 따뜻해 보여요! 💖"; }
    setCareProgress((p) => Math.min(p + add, 100));
    setCareToast(text);
    setTimeout(() => setCareToast(""), 3000);
  };

  const handleStartOnboarding = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guardianEmail || !guardianEmail.includes("@")) {
      alert("올바른 보호자 이메일 주소를 입력해 주세용!");
      return;
    }
    setPhase("egg_care");
  };

  const handleConfirmDoriName = (e: React.FormEvent) => {
    e.preventDefault();
    setDoriName(doriName.trim() || "도리");
    setPhase("user_naming");
  };

  const handleConfirmUserName = (e: React.FormEvent) => {
    e.preventDefault();
    const finalUser = userName.trim() || "지우";
    setUserName(finalUser);
    const greeting = `${finalUser}야 안녕! 나는 오늘 세상에 태어난 아기 공룡 '${doriName}'야! 헤헤. 오늘 하루는 행복했어? 도리한테 신나는 이야기 다 들려줘용! (꼬리 살랑!)`;
    setMessages([{ id: "greeting", sender: "dori", text: greeting, timestamp: timeNow() }]);
    setPhase("chat_main");
    setActiveTab("chat");
    setTimeout(() => speakText(greeting), 500);
  };

  const handleSendMessage = async (textToSend?: string) => {
    const content = (textToSend || currentInput).trim();
    if (!content) return;
    if (!textToSend) setCurrentInput("");
    const newMsg: Message = { id: Math.random().toString(), sender: "user", text: content, timestamp: timeNow() };
    setMessages((m) => [...m, newMsg]);
    setLoading(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: content, doriName, userName, history: messages.slice(-8) }),
      });
      if (!res.ok) throw new Error("network");
      const data = await res.json();
      const reply: Message = {
        id: Math.random().toString(),
        sender: "dori",
        text: data.reply || "아이가 너무 빨리 말했어용! 다시 한번만 속삭여줄래용?",
        timestamp: timeNow(),
      };
      setMessages((p) => [...p, reply]);
      speakText(reply.text);
      if (data.alertDetected) {
        setAlerts((p) => [
          {
            id: Math.random().toString(),
            timestamp: new Date().toLocaleString("ko-KR"),
            messageSnippet: content,
            category: data.alertCategory || "기타",
            description: data.alertDescription || "정서적 보살핌이 필요한 대화가 감지되었습니다.",
            status: "pending",
          },
          ...p,
        ]);
      }
    } catch {
      const reply: Message = {
        id: Math.random().toString(),
        sender: "dori",
        text: `우와앗! (도롱도롱) ${userName}이의 따스한 한마디에 도리의 마음이 한가득 봄이 되었어용! 헤헤, 우리 우정 오래 함께해요용! ✨`,
        timestamp: timeNow(),
      };
      setMessages((p) => [...p, reply]);
      speakText(reply.text);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateStory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!storyTopic.trim()) return;
    setGeneratingStory(true);
    setGeneratedStoryText("");
    setSelectedStory(null);
    try {
      const prompt = `${storyTopic} 주제로 5세 어린이가 들으면 따뜻하고 포근해지는 동화 이야기 한 편을 3-4문단 내외로 지어줘. 아기 공룡 캐릭터 '${doriName}'이 동반 주인공으로 등장하며, 교훈적이고 부드러운 한국어 어조로 작성해줘.`;
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: `[동화지어줘] ${prompt}`, doriName, userName }),
      });
      if (!res.ok) throw new Error("network");
      const data = await res.json();
      setGeneratedStoryText(data.reply || "도리와 함께 넓은 잔디밭을 달리는 상상을 해 보아요!");
    } catch {
      setGeneratedStoryText(
        `옛날 옛적 깊고 포근한 과자집 숲속에 아기 공룡 ${doriName}(이)와 어린이 ${userName}(이)가 살고 있었어요.\n\n어느 날 두 친구는 반짝반짝 빛나는 은하수 기차를 발견했답니다. 기차는 달콤한 마시멜로 연기를 포실포실 내뿜으며 달렸어요.\n\n"와! 하늘 너머 우주 사탕 나라로 출발하자!" 두 친구는 서로를 꼭 껴안고 행복하게 웃었답니다. 그렇게 둘은 깊고 달콤한 우정의 잠에 스르륵 빠져들었답니다. 주무세용용!`
      );
    } finally {
      setGeneratingStory(false);
    }
  };

  const handleResolveAlert = (id: string) =>
    setAlerts((p) => p.map((a) => (a.id === id ? { ...a, status: "reviewed" as const } : a)));

  const executeReset = () => {
    if (typeof window !== "undefined") window.localStorage.clear();
    setPhase("onboarding");
    setCareProgress(40);
    setMessages([]);
    setAlerts([]);
    setDoriName("도리");
    setUserName("지우");
    setGuardianEmail("");
    setActiveTab("chat");
    setShowResetModal(false);
  };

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

  return (
    <div className="font-body min-h-screen bg-dori-stage text-foreground">
      <div className="mx-auto flex min-h-screen max-w-[600px] flex-col relative overflow-x-hidden">
        <StarsBackdrop />

        {/* ============ ONBOARDING ============ */}
        {phase === "onboarding" && (
          <div className="relative z-10 flex flex-1 flex-col items-center justify-between p-6 py-12">
            <div className="mt-6 flex w-full flex-col items-center text-center">
              <div className="mb-6 rounded-[20px] p-[1px] overflow-hidden bg-gradient-to-br from-white via-[#fff5e1] to-[#ffd9a0] shadow-[0_12px_28px_-10px_rgba(180,120,40,0.45),inset_0_2px_0_rgba(255,255,255,0.95),inset_0_-4px_0_rgba(190,130,50,0.28)] ring-1 ring-[#e8c98a]/70 animate-float">
                <img
                  src={doriEgg}
                  alt="도리"
                  className="h-[274px] w-[274px] rounded-[17px] bg-gradient-to-b from-[#fffdf7] to-[#fff1d6] object-contain scale-[1.22]"
                />
              </div>
              <h1 className="font-display text-5xl font-bold leading-tight text-[color:var(--mint-deep)]">
                도리와 친구
              </h1>
              <p className="mt-3 text-sm font-medium text-muted-foreground">
                AI 아기 공룡과 매일 5분 대화하기
              </p>
            </div>

            <div className="my-6 w-full space-y-3 rounded-3xl border border-border bg-white/90 p-5 shadow-sm">
              <div className="flex items-center gap-2 text-base font-bold text-[color:var(--mint-deep)]">
                <Shield className="h-5 w-5 text-primary" />
                <span>보호자 안내</span>
              </div>
              <p className="text-xs font-medium leading-relaxed text-muted-foreground">
                본 앱은 대화 시연용 prototype입니다. 대화 텍스트는 사용자 기기와 LLM
                처리에만 사용되며, 위기 신호 감지 시 보호자 이메일로 알림이 발송됩니다.
              </p>
            </div>

            <form onSubmit={handleStartOnboarding} className="w-full space-y-4">
              <div className="space-y-2">
                <label className="block text-xs font-bold text-muted-foreground">보호자 이메일</label>
                <input
                  required
                  type="email"
                  placeholder="parent@example.com"
                  value={guardianEmail}
                  onChange={(e) => setGuardianEmail(e.target.value)}
                  className="h-12 w-full rounded-2xl border border-border bg-white px-4 text-sm font-medium text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <button
                type="submit"
                className="flex h-[54px] w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-primary text-base font-bold text-primary-foreground shadow-md transition-all active:scale-[0.98]"
              >
                시작하기
                <ChevronRight className="h-5 w-5" />
              </button>
            </form>
          </div>
        )}

        {/* ============ EGG CARE ============ */}
        {phase === "egg_care" && (
          <div className="relative z-10 flex flex-1 flex-col justify-between py-6">
            <header className="flex items-center justify-between px-6 py-2">
              <button
                onClick={() => setPhase("onboarding")}
                className="flex h-10 w-10 items-center justify-center rounded-full transition-all hover:bg-white/60"
              >
                <ArrowLeft className="h-5 w-5 text-[color:var(--mint-deep)]" />
              </button>
              <h2 className="font-display text-2xl font-bold text-[color:var(--mint-deep)]">도리와 친구</h2>
              <div className="flex items-center gap-1.5 rounded-full border border-border bg-secondary px-4 py-1.5 text-xs font-bold text-[color:var(--mint-deep)] shadow-sm">
                <Sparkle className="h-4 w-4 animate-spin fill-primary text-primary" />
                <span>7일째</span>
              </div>
            </header>

            <div className="mt-4 px-6 text-center">
              <p className="font-display text-2xl font-bold text-[color:var(--mint-deep)]">
                도리가 곧 깨어날 것 같아요!
              </p>
              <div className="relative mx-auto mt-3 h-3 w-56 overflow-hidden rounded-full border border-border bg-white/80 shadow-inner">
                <div className="h-full rounded-full bg-primary transition-all duration-500" style={{ width: `${careProgress}%` }} />
              </div>
              <p className="mt-1.5 text-[11px] font-bold text-primary/80">돌보기 진행도: {careProgress}%</p>
            </div>

            <div className="relative flex flex-1 flex-col items-center justify-center px-6 py-6">
              <Sparkles className="absolute left-10 top-6 h-8 w-8 animate-sparkle text-primary/30" />
              <div
                onClick={() => handleCareAction("cheer")}
                className={`relative cursor-pointer animate-float transition-all duration-300 ${isEggBouncing ? "scale-105 rotate-3 animate-bounce" : "hover:scale-[1.02]"}`}
              >
                <div className="rounded-[28px] p-1.5 overflow-hidden bg-gradient-to-br from-white via-[#fff5e1] to-[#ffd9a0] shadow-[0_12px_28px_-10px_rgba(180,120,40,0.45),inset_0_2px_0_rgba(255,255,255,0.95),inset_0_-4px_0_rgba(190,130,50,0.28)] ring-1 ring-[#e8c98a]/70">
                  <div className="rounded-[22px] bg-gradient-to-b from-[#fffdf7] to-[#fff1d6] p-4">
                    <img src={doriEggWhole} alt="도리알" className="pointer-events-none h-[280px] w-[280px] object-contain select-none" />
                  </div>
                </div>
              </div>
              {careToast && (
                <div className="absolute bottom-2 animate-bounce-subtle rounded-full border border-border bg-white/95 px-5 py-2.5 text-center text-xs font-bold text-[color:var(--mint-deep)] shadow-md">
                  {careToast}
                </div>
              )}
            </div>

            <div className="mb-2 space-y-4 px-6">
              <div className="rounded-[28px] border border-border bg-white/85 p-5 shadow-sm">
                <div className="grid grid-cols-3 gap-4">
                  <button onClick={() => handleCareAction("wipe")} className="group flex cursor-pointer flex-col items-center gap-2 transition-all active:scale-95">
                    <div className="flex h-[68px] w-[68px] items-center justify-center rounded-full border border-border bg-white shadow-sm transition-all group-hover:bg-secondary">
                      <Paintbrush className="h-7 w-7 text-primary" />
                    </div>
                    <span className="text-[13px] font-bold text-foreground">닦아주기</span>
                  </button>
                  <button onClick={() => handleCareAction("cheer")} className="group flex cursor-pointer flex-col items-center gap-2 transition-all active:scale-95">
                    <div className="flex h-[68px] w-[68px] items-center justify-center rounded-full bg-primary shadow-md transition-all group-hover:bg-[color:var(--mint-deep)]">
                      <Mic className="h-7 w-7 text-white" />
                    </div>
                    <span className="text-[13px] font-extrabold text-[color:var(--mint-deep)]">응원하기</span>
                  </button>
                  <button onClick={() => handleCareAction("blanket")} className="group flex cursor-pointer flex-col items-center gap-2 transition-all active:scale-95">
                    <div className="flex h-[68px] w-[68px] items-center justify-center rounded-full border border-border bg-white shadow-sm transition-all group-hover:bg-secondary">
                      <span className="text-2xl">💖</span>
                    </div>
                    <span className="text-[13px] font-bold text-foreground">이불덮기</span>
                  </button>
                </div>
              </div>
              {careProgress >= 100 ? (
                <button
                  onClick={() => setPhase("hatching")}
                  className="flex h-[54px] w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-primary text-base font-bold text-primary-foreground shadow-md transition-all active:scale-[0.98]"
                >
                  도리 만나러 가기! <ChevronRight className="h-5 w-5" />
                </button>
              ) : (
                <p className="text-center text-xs font-bold text-muted-foreground pb-2">
                  버튼을 눌러 알을 돌봐주세요! 백퍼센트가 되면 깨어납니다.
                </p>
              )}
            </div>
          </div>
        )}

        {/* ============ HATCHING ============ */}
        {phase === "hatching" && (
          <div className="relative z-10 flex flex-1 flex-col items-center justify-center gap-6 p-8 text-center">
            <Sparkles className="absolute left-10 top-20 h-10 w-10 animate-sparkle text-[color:var(--dori-yellow)]" />
            <Sparkles className="absolute right-10 bottom-32 h-8 w-8 animate-sparkle text-primary/60" style={{ animationDelay: "0.8s" }} />
            <div className="rounded-[20px] p-[1px] overflow-hidden bg-gradient-to-br from-white via-[#fff5e1] to-[#ffd9a0] shadow-[0_12px_28px_-10px_rgba(180,120,40,0.45),inset_0_2px_0_rgba(255,255,255,0.95),inset_0_-4px_0_rgba(190,130,50,0.28)] ring-1 ring-[#e8c98a]/70 animate-wiggle">
              <img src={doriEgg} alt="도리" className="h-[294px] w-[294px] rounded-[17px] bg-gradient-to-b from-[#fffdf7] to-[#fff1d6] object-contain scale-[1.22]" />
            </div>
            <h2 className="font-display text-4xl font-bold text-[color:var(--mint-deep)]">짠! 도리가 깨어났어요!</h2>
            <p className="text-sm text-muted-foreground">이제 친구 이름을 지어주세요.</p>
            <form onSubmit={handleConfirmDoriName} className="w-full max-w-xs space-y-3">
              <input
                value={doriName}
                onChange={(e) => setDoriName(e.target.value)}
                placeholder="아기 공룡 이름"
                className="h-12 w-full rounded-2xl border border-border bg-white px-4 text-center text-sm font-bold focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <button type="submit" className="h-12 w-full cursor-pointer rounded-2xl bg-primary text-sm font-bold text-primary-foreground shadow-md active:scale-[0.98]">
                이름 정하기
              </button>
            </form>
          </div>
        )}

        {/* ============ USER NAMING ============ */}
        {phase === "user_naming" && (
          <div className="relative z-10 flex flex-1 flex-col items-center justify-center gap-6 p-8 text-center">
            <div className="rounded-[28px] p-1.5 overflow-hidden bg-gradient-to-br from-white via-[#fff5e1] to-[#ffd9a0] shadow-[0_12px_28px_-10px_rgba(180,120,40,0.45),inset_0_2px_0_rgba(255,255,255,0.95),inset_0_-4px_0_rgba(190,130,50,0.28)] ring-1 ring-[#e8c98a]/70 animate-float">
              <img src={doriEgg} alt={doriName} className="h-[220px] w-[220px] rounded-[22px] bg-gradient-to-b from-[#fffdf7] to-[#fff1d6] object-contain scale-[1.22]" />
            </div>
            <h2 className="font-display text-3xl font-bold text-[color:var(--mint-deep)]">
              {doriName}: "너의 이름은 뭐야?"
            </h2>
            <form onSubmit={handleConfirmUserName} className="w-full max-w-xs space-y-3">
              <input
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                placeholder="내 이름"
                className="h-12 w-full rounded-2xl border border-border bg-white px-4 text-center text-sm font-bold focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <button type="submit" className="h-12 w-full cursor-pointer rounded-2xl bg-primary text-sm font-bold text-primary-foreground shadow-md active:scale-[0.98]">
                도리와 이야기 시작하기
              </button>
            </form>
          </div>
        )}

        {/* ============ CHAT MAIN ============ */}
        {phase === "chat_main" && (
          <div className="relative z-10 flex h-screen flex-1 flex-col overflow-hidden">
            {/* HEADER */}
            {activeTab === "settings" ? (
              <header className="relative flex shrink-0 items-center border-b border-border bg-cream/80 px-5 py-4">
                <button onClick={() => setActiveTab("chat")} className="absolute left-4 cursor-pointer rounded-full p-1 transition-all hover:bg-white/60 active:scale-95">
                  <ArrowLeft className="h-5 w-5 text-foreground/80" />
                </button>
                <h1 className="mx-auto font-display text-2xl font-bold text-[color:var(--mint-deep)]">설정</h1>
              </header>
            ) : (
              <header className="z-10 flex shrink-0 items-center justify-between border-b border-border bg-white/70 px-6 py-3 backdrop-blur-md">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 animate-ping rounded-full bg-primary" />
                  <h1 className="text-sm font-bold text-[color:var(--mint-deep)]">
                    1일째 {doriName}와 친구!
                  </h1>
                </div>
                <button
                  onClick={() => {
                    const next = !isSoundEnabled;
                    setIsSoundEnabled(next);
                    if (!next && typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
                  }}
                  title="소리 읽기 설정"
                  className={`flex h-9 w-9 items-center justify-center rounded-full border border-border transition-all active:scale-95 ${isSoundEnabled ? "bg-secondary text-[color:var(--mint-deep)]" : "bg-white text-muted-foreground"}`}
                >
                  {isSoundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
                </button>
              </header>
            )}

            {/* MAIN PANEL */}
            <div className="custom-scroll flex flex-1 flex-col overflow-y-auto">

              {/* TAB: CHAT */}
              {activeTab === "chat" && (
                <div className="flex flex-1 flex-col">
                  {chatMode === "voice" ? (
                    <div className="relative flex flex-1 select-none flex-col justify-between">
                      <div className="relative flex flex-1 flex-col items-center justify-center p-6">
                        <div className="rounded-[20px] p-[1px] overflow-hidden bg-gradient-to-br from-white via-[#fff5e1] to-[#ffd9a0] shadow-[0_12px_28px_-10px_rgba(180,120,40,0.45),inset_0_2px_0_rgba(255,255,255,0.95),inset_0_-4px_0_rgba(190,130,50,0.28)] ring-1 ring-[#e8c98a]/70 animate-float">
                          <img
                            src={doriEgg}
                            alt={doriName}
                            className="h-[274px] w-[274px] rounded-[17px] bg-gradient-to-b from-[#fffdf7] to-[#fff1d6] object-contain scale-[1.22]"
                          />
                        </div>
                        <div className="mt-5 rounded-full border border-primary/40 bg-secondary px-6 py-2.5 text-center text-xs font-bold text-[color:var(--mint-deep)] shadow-sm">
                          {loading ? "생각 중이야용... 🦕💭" : "오늘 기분은 어때?"}
                        </div>
                      </div>

                      <div className="shrink-0 px-5 pb-5">
                        <div className="relative mx-auto mb-10 max-w-[95%] rounded-[36px] border border-border bg-white/95 px-6 pt-5 pb-12 text-center shadow-md">
                          <p className="text-base font-bold text-foreground">
                            {messages[messages.length - 1]?.text || "오늘은 어떤 하루였어?"}
                          </p>
                          <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-3">
                            <button
                              onClick={() => {
                                const t = `오오잇? ${userName}야! 다시 도리랑 예쁘게 속닥여볼깡? (꼬리 흔들!)`;
                                setMessages((p) => [...p, { id: Math.random().toString(), sender: "dori", text: t, timestamp: timeNow() }]);
                                speakText(t);
                              }}
                              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-[oklch(0.68_0.21_25)] text-white shadow-md transition-all active:scale-95"
                            >
                              <X className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => {
                                const prompts = [
                                  "오늘 유치원 버스에서 재미있는 노래 기차를 불렀어용! 🦕",
                                  "오늘 밤에는 귀여운 도리랑 꼭 같이 잠들고 싶어용 💖",
                                  "도리야 귀여운 손을 나한테 흔들어 줄래? ✨",
                                ];
                                handleSendMessage(prompts[Math.floor(Math.random() * prompts.length)]);
                              }}
                              className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-full bg-primary text-white shadow-lg transition-all active:scale-95"
                            >
                              <Mic className="h-5 w-5" />
                            </button>
                            <button
                              onClick={() => setChatMode("text")}
                              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-[oklch(0.7_0.13_240)] text-white shadow-md transition-all active:scale-95"
                            >
                              <MessageCircle className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-1 flex-col">
                      <div className="flex shrink-0 flex-col items-center bg-gradient-to-b from-secondary/40 to-transparent py-5">
                        <div className="rounded-[12px] p-[1px] overflow-hidden bg-gradient-to-br from-white via-[#fff5e1] to-[#ffd9a0] shadow-[0_8px_18px_-8px_rgba(180,120,40,0.4),inset_0_2px_0_rgba(255,255,255,0.95),inset_0_-3px_0_rgba(190,130,50,0.28)] ring-1 ring-[#e8c98a]/70 animate-float">
                          <img
                            src={doriEgg}
                            alt={doriName}
                            className="h-[128px] w-[128px] rounded-[11px] bg-gradient-to-b from-[#fffdf7] to-[#fff1d6] object-contain scale-[1.22]"
                          />
                        </div>
                        <span className="mt-2 rounded-full border border-border bg-white/85 px-3 py-1 text-[11px] font-bold text-muted-foreground shadow-sm">
                          {loading ? "듣고 있어용... 🦕💭" : "오늘 기분은 어때용?"}
                        </span>
                      </div>

                      <div className="flex-1 space-y-4 px-4 py-4">
                        {messages.map((m) => (
                          <div key={m.id} className={`flex items-end gap-2.5 ${m.sender === "user" ? "justify-end" : "justify-start"}`}>
                            {m.sender !== "user" && (
                              <div className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary text-sm font-extrabold text-white">
                                도
                              </div>
                            )}
                            <div className={`max-w-[80%] border border-border p-3.5 text-sm leading-relaxed shadow-sm ${m.sender === "user" ? "rounded-[18px] rounded-tr-sm bg-accent/40 text-foreground" : "rounded-[18px] rounded-tl-sm bg-secondary text-[color:var(--mint-deep)] font-medium"}`}>
                              <p>{m.text}</p>
                              <span className="mt-1 block text-right text-[10px] text-muted-foreground/60">{m.timestamp}</span>
                            </div>
                          </div>
                        ))}
                        {loading && (
                          <div className="flex items-end gap-2.5">
                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-sm font-extrabold text-white">도</div>
                            <div className="flex items-center gap-1 rounded-[18px] rounded-tl-sm border border-border bg-secondary p-3.5">
                              <span className="h-2 w-2 animate-bounce rounded-full bg-primary" />
                              <span className="h-2 w-2 animate-bounce rounded-full bg-primary" style={{ animationDelay: "0.2s" }} />
                              <span className="h-2 w-2 animate-bounce rounded-full bg-primary" style={{ animationDelay: "0.4s" }} />
                            </div>
                          </div>
                        )}
                        <div ref={messagesEndRef} />
                      </div>

                      <div className="no-scrollbar flex shrink-0 gap-2 overflow-x-auto whitespace-nowrap border-t border-border bg-white/50 p-3">
                        {[
                          "도리야 안녕!",
                          "오늘 기분 좋아용",
                          "오늘 친구랑 싸웠어 속상해용..",
                          "엄마한테 혼났어 눈물이 나",
                          "나 팔을 다쳤어 아파용",
                          "오늘 유치원에서 칭찬받았어!",
                        ].map((t, i) => (
                          <button
                            key={i}
                            onClick={() => handleSendMessage(t)}
                            className="inline-block cursor-pointer rounded-full border border-border bg-white px-4 py-2 text-xs font-bold text-muted-foreground shadow-sm transition-all hover:bg-secondary hover:text-[color:var(--mint-deep)] active:scale-95"
                          >
                            {t}
                          </button>
                        ))}
                      </div>

                      <form
                        onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }}
                        className="flex shrink-0 items-center gap-2 border-t border-border bg-white/80 p-3"
                      >
                        <button type="button" onClick={() => setChatMode("voice")} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-secondary text-[color:var(--mint-deep)]">
                          <Mic className="h-5 w-5" />
                        </button>
                        <input
                          value={currentInput}
                          onChange={(e) => setCurrentInput(e.target.value)}
                          placeholder="도리에게 말해보세요..."
                          className="h-11 flex-1 rounded-full border border-border bg-white px-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                        <button type="submit" className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-primary text-white shadow-md active:scale-95">
                          <Send className="h-5 w-5" />
                        </button>
                      </form>
                    </div>
                  )}
                </div>
              )}

              {/* TAB: STORY */}
              {activeTab === "story" && (
                <div className="flex flex-1 flex-col space-y-5 p-5">
                  <div className="rounded-3xl border border-border bg-white/85 p-5 text-center shadow-sm">
                    <BookOpen className="mx-auto mb-2 h-8 w-8 animate-bounce-subtle text-primary" />
                    <h3 className="font-display text-xl font-bold text-foreground">도리와 맞춤 동화책 읽기</h3>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      오늘 대화 내용을 담은 동화, 또는 아이가 좋아하는 키워드로 따스한 동화 한 편을 즉석에서 지어 들려줄 수 있어요.
                    </p>
                  </div>

                  <form onSubmit={handleGenerateStory} className="space-y-3 rounded-3xl border border-border bg-white p-4 shadow-sm">
                    <div className="flex items-center gap-2 text-xs font-bold text-[color:var(--mint-deep)]">
                      <Sparkles className="h-4 w-4 text-[color:var(--dori-yellow)]" />
                      <span>원하는 동화 주제 입력해용</span>
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="예: 은하수 기차, 과자 나라, 마법 담요"
                        value={storyTopic}
                        onChange={(e) => setStoryTopic(e.target.value)}
                        className="flex-1 rounded-2xl border border-border bg-cream-soft px-4 text-xs font-semibold focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                      <button
                        type="submit"
                        disabled={generatingStory}
                        className="flex cursor-pointer items-center gap-1 rounded-2xl bg-primary px-4 py-3 text-xs font-bold text-primary-foreground transition-all active:scale-95"
                      >
                        {generatingStory ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : "생성"}
                      </button>
                    </div>
                  </form>

                  {(generatingStory || generatedStoryText) && (
                    <div className="space-y-3 rounded-3xl border border-[color:var(--dori-yellow)]/40 bg-[color:var(--dori-yellow)]/15 p-5 shadow-sm">
                      <div className="flex items-center justify-between border-b border-[color:var(--dori-yellow)]/30 pb-2">
                        <span className="flex items-center gap-1.5 text-xs font-bold text-[color:oklch(0.45_0.1_70)]">
                          <Sparkle className="h-4 w-4 animate-spin fill-[color:var(--dori-yellow)] text-[color:var(--dori-yellow)]" />
                          나만의 포근한 동화나라
                        </span>
                        {generatedStoryText && (
                          <button
                            onClick={() => speakText(generatedStoryText)}
                            className="rounded-full border border-[color:var(--dori-yellow)]/50 bg-white px-3 py-1 text-[10px] font-bold text-[color:oklch(0.45_0.1_70)] transition-all hover:bg-[color:var(--dori-yellow)]/20 cursor-pointer"
                          >
                            소리로 읽기 🎧
                          </button>
                        )}
                      </div>
                      {generatingStory ? (
                        <p className="text-center text-xs text-muted-foreground">동화를 짓고 있어요... 잠시만요 ✨</p>
                      ) : (
                        <p className="whitespace-pre-line text-sm leading-relaxed text-foreground">{generatedStoryText}</p>
                      )}
                    </div>
                  )}

                  {/* Static story library */}
                  <div className="space-y-3">
                    <h4 className="flex items-center gap-1.5 text-xs font-bold text-muted-foreground">
                      <BookOpen className="h-3.5 w-3.5 text-primary" />
                      무지개 도리 도서관 추천 동화
                    </h4>

                    {selectedStory ? (
                      <div className="rounded-3xl border border-border bg-white p-5 shadow-sm space-y-4 relative">
                        <button
                          onClick={() => setSelectedStory(null)}
                          className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full bg-muted text-muted-foreground transition-all hover:bg-muted/80 cursor-pointer"
                        >
                          <X className="h-4 w-4" />
                        </button>
                        <div className="flex gap-3 items-center border-b border-border pb-3">
                          <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-border">
                            <img src={selectedStory.illustration} alt="Book cover" className="h-full w-full object-cover" />
                          </div>
                          <div>
                            <h5 className="font-bold text-sm text-foreground">{selectedStory.title}</h5>
                            <button
                              onClick={() => speakText(selectedStory.content)}
                              className="mt-0.5 flex items-center gap-1 text-[10px] font-extrabold text-[color:var(--mint-deep)] cursor-pointer"
                            >
                              🎧 소리로 읽기
                            </button>
                          </div>
                        </div>
                        <p className="whitespace-pre-line rounded-2xl border border-dashed border-border bg-cream-soft p-4 text-sm leading-relaxed text-foreground">
                          {selectedStory.content}
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {staticStories.map((story, idx) => (
                          <div
                            key={idx}
                            onClick={() => setSelectedStory(story)}
                            className="flex cursor-pointer items-center gap-4 rounded-3xl border border-border bg-white p-3.5 shadow-sm transition-all hover:bg-secondary/30 active:scale-[0.99]"
                          >
                            <img src={story.illustration} alt={story.title} className="h-16 w-16 rounded-2xl object-cover shrink-0" />
                            <div className="flex-1 min-w-0">
                              <h5 className="truncate text-sm font-extrabold text-foreground">{story.title}</h5>
                              <p className="mt-1 truncate text-xs leading-normal text-muted-foreground">{story.content}</p>
                            </div>
                            <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB: GROWTH */}
              {activeTab === "growth" && (
                <div className="flex flex-1 flex-col space-y-5 p-5">
                  <div className="rounded-3xl border border-border bg-white/85 p-5 text-center shadow-sm">
                    <img src={tabGrowth} alt="" className="mx-auto h-16 w-16" />
                    <h3 className="mt-2 font-display text-2xl font-bold text-[color:var(--mint-deep)]">성장기록</h3>
                    <p className="mt-1 text-xs text-muted-foreground">{doriName}와 함께한 시간</p>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-3xl border border-border bg-white p-4 shadow-sm">
                      <p className="text-xs font-bold text-muted-foreground">대화 수</p>
                      <p className="font-display text-3xl font-bold text-[color:var(--mint-deep)]">{messages.length}</p>
                    </div>
                    <div className="rounded-3xl border border-border bg-white p-4 shadow-sm">
                      <p className="text-xs font-bold text-muted-foreground">스트릭</p>
                      <p className="font-display text-3xl font-bold text-[color:var(--mint-deep)]">1일째</p>
                    </div>
                  </div>
                  <div className="rounded-3xl border border-border bg-white p-4 shadow-sm">
                    <div className="mb-2 flex items-center gap-2 text-sm font-bold text-foreground">
                      <History className="h-4 w-4 text-primary" /> 알림 기록
                    </div>
                    {alerts.length === 0 ? (
                      <div className="py-4 text-center space-y-2">
                        <CheckCircle2 className="mx-auto h-8 w-8 text-primary opacity-70" />
                        <p className="font-bold text-xs text-muted-foreground">감지된 위험 알림이나 불안 징후가 없이 아주 안전해요!</p>
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {alerts.map((a) => (
                          <div key={a.id} className="flex items-start justify-between gap-2 rounded-2xl border border-border bg-muted/40 p-3">
                            <div className="flex-1">
                              <span className="font-bold text-destructive text-[10px]">{a.category} ({a.timestamp})</span>
                              <p className="mt-0.5 font-semibold text-foreground text-xs">"{a.description}"</p>
                              <p className="mt-1 text-[10px] italic text-muted-foreground">감지 발화: "{a.messageSnippet}"</p>
                            </div>
                            {a.status === "pending" ? (
                              <button onClick={() => handleResolveAlert(a.id)} className="cursor-pointer text-primary shrink-0 mt-0.5">
                                <CheckCircle2 className="h-5 w-5" />
                              </button>
                            ) : (
                              <span className="text-[10px] font-bold text-muted-foreground shrink-0 mt-0.5">확인됨</span>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB: SETTINGS */}
              {activeTab === "settings" && (
                <div className="flex flex-1 flex-col space-y-4 p-5">
                  <div className="flex items-center gap-4 px-2">
                    <div className="relative">
                      <div className="rounded-[12px] p-[1px] overflow-hidden bg-gradient-to-br from-white via-[#fff5e1] to-[#ffd9a0] shadow-[0_8px_18px_-8px_rgba(180,120,40,0.4),inset_0_2px_0_rgba(255,255,255,0.95),inset_0_-3px_0_rgba(190,130,50,0.28)] ring-1 ring-[#e8c98a]/70">
                        <img
                          src={doriEgg}
                          alt={doriName}
                          className="h-[118px] w-[118px] rounded-[11px] bg-gradient-to-b from-[#fffdf7] to-[#fff1d6] object-contain scale-[1.22]"
                        />
                      </div>
                      <div className="absolute -right-1 -top-1 flex h-7 w-7 items-center justify-center rounded-full bg-white shadow-md">
                        <img src={tabGrowth} alt="" className="h-5 w-5 object-contain" />
                      </div>
                    </div>
                    <div>
                      <h2 className="font-display text-3xl font-bold text-foreground">{doriName}와 친구</h2>
                      <p className="text-sm text-muted-foreground">{userName ? `${userName} 사용자` : "어린이 사용자"}</p>
                    </div>
                  </div>

                  <div className="rounded-3xl border border-border bg-white p-5 shadow-sm">
                    <div className="mb-3 flex items-center gap-2 text-sm font-bold text-[color:var(--mint-deep)]">
                      <MessageCircle className="h-4 w-4 text-primary" /> 음성
                    </div>
                    <div className="flex items-center justify-between border-b border-dashed border-border pb-3">
                      <span className="text-sm font-medium">도리 목소리 듣기 (TTS)</span>
                      <button
                        onClick={() => setIsSoundEnabled((v) => !v)}
                        className={`relative h-7 w-12 cursor-pointer rounded-full transition-colors ${isSoundEnabled ? "bg-primary" : "bg-muted"}`}
                      >
                        <span className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-all ${isSoundEnabled ? "left-[22px]" : "left-0.5"}`} />
                      </button>
                    </div>
                    <div className="flex items-center justify-between pt-3">
                      <span className="text-sm font-medium">마이크 권한</span>
                      <span className="text-sm font-bold text-[color:var(--mint-deep)]">허용됨</span>
                    </div>
                  </div>

                  <div className="rounded-3xl border border-border bg-white p-5 shadow-sm">
                    <div className="mb-3 flex items-center gap-2 text-sm font-bold text-[color:var(--mint-deep)]">
                      <Shield className="h-4 w-4 text-primary" /> 보호자
                    </div>
                    <div className="flex items-center justify-between border-b border-dashed border-border pb-3">
                      <span className="text-sm font-medium">보호자 이메일</span>
                      {isEditingEmail ? (
                        <input
                          autoFocus
                          value={guardianEmail}
                          onChange={(e) => setGuardianEmail(e.target.value)}
                          onBlur={() => setIsEditingEmail(false)}
                          onKeyDown={(e) => e.key === "Enter" && setIsEditingEmail(false)}
                          className="w-44 rounded-lg border border-border bg-cream-soft px-2 py-1 text-right text-sm"
                        />
                      ) : (
                        <button onClick={() => setIsEditingEmail(true)} className="flex cursor-pointer items-center gap-1 text-sm">
                          <span className="text-foreground">{guardianEmail ? `${guardianEmail.slice(0, 3)}***@${guardianEmail.split("@")[1] || "example.com"}` : "par***@example.com"}</span>
                          <ChevronRight className="h-4 w-4 text-muted-foreground" />
                        </button>
                      )}
                    </div>
                    <div className="flex items-center justify-between pt-3">
                      <span className="text-sm font-medium">알림 시간</span>
                      {isEditingAlarm ? (
                        <select
                          value={alarmTime}
                          onChange={(e) => { setAlarmTime(e.target.value); setIsEditingAlarm(false); }}
                          onBlur={() => setIsEditingAlarm(false)}
                          autoFocus
                          className="rounded-lg border border-border bg-white px-2 py-1 text-sm focus:outline-none"
                        >
                          {["오후 6:00", "오후 7:00", "오후 8:00", "오후 9:00", "오후 10:00"].map((t) => (
                            <option key={t} value={t}>{t}</option>
                          ))}
                        </select>
                      ) : (
                        <button onClick={() => setIsEditingAlarm(true)} className="flex cursor-pointer items-center gap-1 text-sm">
                          <span className="text-foreground">{alarmTime}</span>
                          <ChevronRight className="h-4 w-4 text-muted-foreground" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="rounded-3xl border border-border bg-white p-5 shadow-sm">
                    <div className="mb-3 flex items-center gap-2 text-sm font-bold text-[color:var(--mint-deep)]">
                      <BookOpen className="h-4 w-4 text-primary" /> 기록
                    </div>
                    <div className="flex items-center justify-between border-b border-dashed border-border pb-3">
                      <span className="text-sm font-medium">이번 주 스트릭</span>
                      <span className="rounded-full bg-secondary px-3 py-1 text-xs font-bold text-[color:var(--mint-deep)]">🌱 1일째</span>
                    </div>
                    <button onClick={() => setShowSummaryModal(true)} className="flex w-full cursor-pointer items-center justify-between pt-3 text-sm font-medium">
                      <span>지난 대화 요약</span>
                      <ChevronRight className="h-4 w-4 text-muted-foreground" />
                    </button>
                  </div>

                  <button
                    onClick={() => setShowResetModal(true)}
                    className="w-full cursor-pointer rounded-2xl border border-destructive/30 bg-destructive/10 py-3 text-sm font-bold text-destructive shadow-sm active:scale-[0.98]"
                  >
                    처음으로 돌아가기 (메모리 초기화)
                  </button>
                </div>
              )}
            </div>

            {/* BOTTOM TAB BAR */}
            <nav className="shrink-0 border-t border-border bg-white/90 px-2 pb-2 pt-2 backdrop-blur-md">
              <div className="grid grid-cols-4 gap-1">
                {[
                  { id: "chat", label: "이야기", img: tabStory },
                  { id: "story", label: "놀이", img: tabPlay },
                  { id: "growth", label: "성장기록", img: tabGrowth },
                  { id: "settings", label: "설정", img: tabSettings },
                ].map((t) => {
                  const active = activeTab === (t.id as typeof activeTab);
                  return (
                    <button
                      key={t.id}
                      onClick={() => setActiveTab(t.id as typeof activeTab)}
                      className={`flex cursor-pointer flex-col items-center gap-1 rounded-2xl px-2 py-2 transition-all ${active ? "bg-secondary" : "hover:bg-muted/60"}`}
                    >
                      <img src={t.img} alt="" className={`h-9 w-9 object-contain transition-transform ${active ? "scale-110" : ""}`} />
                      <span className={`text-[11px] font-bold ${active ? "text-[color:var(--mint-deep)]" : "text-muted-foreground"}`}>{t.label}</span>
                    </button>
                  );
                })}
              </div>
            </nav>
          </div>
        )}

        {/* ============ MODALS ============ */}
        {showResetModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-6">
            <div className="w-full max-w-sm space-y-4 rounded-3xl bg-white p-6 shadow-2xl">
              <div className="flex items-center gap-2 text-destructive">
                <AlertTriangle className="h-5 w-5" />
                <h3 className="font-bold">정말 초기화할까요?</h3>
              </div>
              <p className="text-xs text-muted-foreground">모든 대화와 설정이 사라져요.</p>
              <div className="flex gap-2">
                <button onClick={() => setShowResetModal(false)} className="flex-1 cursor-pointer rounded-2xl border border-border py-2.5 text-sm font-bold">취소</button>
                <button onClick={executeReset} className="flex-1 cursor-pointer rounded-2xl bg-destructive py-2.5 text-sm font-bold text-destructive-foreground">초기화</button>
              </div>
            </div>
          </div>
        )}

        {showSummaryModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-6">
            <div className="w-full max-w-sm space-y-3 rounded-3xl bg-white p-6 shadow-2xl">
              <h3 className="font-bold text-foreground">지난 대화 요약</h3>
              <div className="max-h-60 overflow-y-auto text-xs text-muted-foreground custom-scroll">
                {alerts.length === 0 ? (
                  <div className="py-4 text-center space-y-2">
                    <CheckCircle2 className="mx-auto h-8 w-8 text-primary opacity-70" />
                    <p className="font-bold text-muted-foreground">감지된 위험 알림이나 불안 징후가 없이 아주 안전해요!</p>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {alerts.map((al, idx) => (
                      <div key={idx} className="rounded-2xl border border-border bg-muted/40 p-3">
                        <span className="font-bold text-destructive text-[10px]">{al.category} ({al.timestamp})</span>
                        <p className="mt-0.5 font-semibold text-foreground text-xs">"{al.description}"</p>
                        <p className="mt-1 text-[10px] italic text-muted-foreground">감지 발화: "{al.messageSnippet}"</p>
                      </div>
                    ))}
                  </div>
                )}
                <div className="mt-2.5 border-t border-dashed border-border pt-2.5 text-center">
                  <span className="block font-bold text-muted-foreground text-[10px] mb-1">전체 누적 대화 메시지 수:</span>
                  <p className="font-bold text-foreground">{messages.length}개</p>
                </div>
              </div>
              <button onClick={() => setShowSummaryModal(false)} className="w-full cursor-pointer rounded-2xl bg-primary py-2.5 text-sm font-bold text-primary-foreground">닫기</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
