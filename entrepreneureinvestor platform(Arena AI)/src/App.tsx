import { useState, useEffect, useRef, useMemo } from "react";

type Role = "FOUNDER" | "INVESTOR" | "ADMIN";
type StartupStage = "PRE_SEED" | "SEED" | "SERIES_A" | "SERIES_B" | "SERIES_C" | "GROWTH" | "LATE_STAGE";
type AccessLevel = "PUBLIC" | "INVESTOR_ONLY" | "NDA_PROTECTED" | "TOP_SECRET";
type MatchStatus = "PENDING" | "MUTUAL_INTEREST" | "REJECTED" | "WITHDRAWN";
type NDAStatus = "PENDING" | "SIGNED" | "REVOKED";
type FeedbackTag = "STRONG_TEAM" | "WEAK_TEAM" | "LARGE_MARKET" | "SMALL_MARKET" | "INNOVATIVE" | "COMPETITIVE_MOAT" | "TRACTION" | "NO_TRACTION" | "CLEAR_PITCH" | "UNCLEAR_PITCH" | "FINANCIALS_SOLID" | "FINANCIALS_WEAK";

interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatar: string;
  isVerified: boolean;
}

interface FounderProfile {
  id: string;
  userId: string;
  companyName: string;
  tagline: string;
  sector: string;
  stage: StartupStage;
  askAmount: number;
  minCheckSize: number;
  website?: string;
  linkedinUrl?: string;
  pitchSummary: string;
  isPublic: boolean;
  teamSize: number;
  foundedYear: number;
}

interface InvestorProfile {
  id: string;
  userId: string;
  firmName?: string;
  ticketSizeMin: number;
  ticketSizeMax: number;
  stagesFocus: StartupStage[];
  sectorsFocus: string[];
  bio?: string;
  portfolioUrl?: string;
  isPublic: boolean;
}

interface PitchVideo {
  id: string;
  founderId: string;
  title: string;
  description?: string;
  videoUrl: string;
  thumbnailUrl: string;
  duration: number;
  accessLevel: AccessLevel;
  isActive: boolean;
  viewCount: number;
  createdAt: string;
}

interface MatchSignal {
  id: string;
  senderId: string;
  receiverId: string;
  status: MatchStatus;
  message?: string;
  createdAt: string;
}

interface NDAgreement {
  id: string;
  requesterId: string;
  granterId: string;
  videoId?: string;
  status: NDAStatus;
  signedAt?: string;
  expiresAt?: string;
}

interface StructuredFeedback {
  id: string;
  videoId: string;
  userId: string;
  tags: FeedbackTag[];
  rating: number;
  comment?: string;
  isPrivate: boolean;
  createdAt: string;
}

interface Notification {
  id: string;
  type: string;
  title: string;
  body: string;
  isRead: boolean;
  createdAt: string;
  metadata?: any;
}

const STAGE_LABELS: Record<StartupStage, string> = {
  PRE_SEED: "Pre-seed",
  SEED: "Seed",
  SERIES_A: "Series A",
  SERIES_B: "Series B",
  SERIES_C: "Series C",
  GROWTH: "Growth",
  LATE_STAGE: "Late Stage",
};

const ACCESS_CONFIG: Record<AccessLevel, { label: string; color: string; icon: string }> = {
  PUBLIC: { label: "Public", color: "emerald", icon: "◉" },
  INVESTOR_ONLY: { label: "Investors", color: "blue", icon: "◆" },
  NDA_PROTECTED: { label: "NDA Required", color: "amber", icon: "⬢" },
  TOP_SECRET: { label: "Top Secret", color: "red", icon: "⬣" },
};

const FEEDBACK_TAGS: Record<FeedbackTag, { label: string; group: "positive" | "negative" | "neutral" }> = {
  STRONG_TEAM: { label: "Strong Team", group: "positive" },
  WEAK_TEAM: { label: "Weak Team", group: "negative" },
  LARGE_MARKET: { label: "Large Market", group: "positive" },
  SMALL_MARKET: { label: "Small Market", group: "negative" },
  INNOVATIVE: { label: "Innovative", group: "positive" },
  COMPETITIVE_MOAT: { label: "Defensible Moat", group: "positive" },
  TRACTION: { label: "Strong Traction", group: "positive" },
  NO_TRACTION: { label: "No Traction", group: "negative" },
  CLEAR_PITCH: { label: "Clear Pitch", group: "positive" },
  UNCLEAR_PITCH: { label: "Unclear Pitch", group: "negative" },
  FINANCIALS_SOLID: { label: "Solid Financials", group: "positive" },
  FINANCIALS_WEAK: { label: "Weak Financials", group: "negative" },
};

function formatCurrency(amount: number): string {
  if (amount >= 1_000_000) {
    return `$${(amount / 1_000_000).toFixed(1)}M`;
  }
  if (amount >= 1_000) {
    return `$${(amount / 1_000).toFixed(0)}K`;
  }
  return `$${amount.toLocaleString()}`;
}

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export default function App() {
  const [currentRole, setCurrentRole] = useState<Role>("INVESTOR");
  const [selectedVideo, setSelectedVideo] = useState<PitchVideo | null>(null);
  const [showNDAModal, setShowNDAModal] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"discover" | "matches" | "profile">("discover");
  const [sectorFilter, setSectorFilter] = useState<string>("all");
  const [stageFilter, setStageFilter] = useState<StartupStage | "all">("all");
  const [accessFilter, setAccessFilter] = useState<AccessLevel | "all">("all");
  const [showNotifications, setShowNotifications] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const currentUser: User = useMemo(() => ({
    id: "user-investor-01",
    name: currentRole === "INVESTOR" ? "Alex Chen" : "Maya Rodriguez",
    email: currentRole === "INVESTOR" ? "alex@nextwave.vc" : "maya@aerion.ai",
    role: currentRole,
    avatar: currentRole === "INVESTOR" 
      ? "https://i.pravatar.cc/100?img=11" 
      : "https://i.pravatar.cc/100?img=32",
    isVerified: true,
  }), [currentRole]);

  const founders: FounderProfile[] = useMemo(() => [
    {
      id: "f1",
      userId: "u1",
      companyName: "Aerion Dynamics",
      tagline: "Autonomous fulfillment for urban micro-warehouses",
      sector: "Robotics",
      stage: "SERIES_A",
      askAmount: 8_500_000,
      minCheckSize: 500_000,
      website: "aerion.ai",
      linkedinUrl: "linkedin.com/company/aerion",
      pitchSummary: "Deploying swarms of AMRs to cut last-mile costs by 42%. 17 warehouses live, $2.1M ARR.",
      isPublic: true,
      teamSize: 24,
      foundedYear: 2022,
    },
    {
      id: "f2",
      userId: "u2",
      companyName: "Lumen Materials",
      tagline: "Programmable photonic crystals for optical computing",
      sector: "Deep Tech",
      stage: "SEED",
      askAmount: 3_200_000,
      minCheckSize: 250_000,
      pitchSummary: "MIT spinout. Patented meta-material cuts photonics energy use 10x. DARPA Phase II awarded.",
      isPublic: true,
      teamSize: 9,
      foundedYear: 2023,
    },
    {
      id: "f3",
      userId: "u3",
      companyName: "Census Health",
      tagline: "Federated learning for oncology diagnostics",
      sector: "HealthTech",
      stage: "PRE_SEED",
      askAmount: 1_800_000,
      minCheckSize: 100_000,
      pitchSummary: "HIPAA-native training across 34 hospital systems. FDA breakthrough designation received.",
      isPublic: true,
      teamSize: 14,
      foundedYear: 2023,
    },
    {
      id: "f4",
      userId: "u4",
      companyName: "VoltStack",
      tagline: "Vanadium flow batteries for grid-scale resilience",
      sector: "Climate",
      stage: "SERIES_B",
      askAmount: 22_000_000,
      minCheckSize: 1_000_000,
      pitchSummary: "20-year lifespan, non-flammable chemistry. Locked \$140M preorder book. Manufacturing in Nevada.",
      isPublic: false,
      teamSize: 67,
      foundedYear: 2020,
    },
  ], []);

  const investorProfile: InvestorProfile = useMemo(() => ({
    id: "inv1",
    userId: currentUser.id,
    firmName: "Next Wave Ventures",
    ticketSizeMin: 250_000,
    ticketSizeMax: 5_000_000,
    stagesFocus: ["SEED", "SERIES_A"],
    sectorsFocus: ["Robotics", "Deep Tech", "Climate"],
    bio: "Deep tech focus. Former product at SpaceX. Thesis: atoms + bits frontiers.",
    portfolioUrl: "nextwave.vc",
    isPublic: true,
  }), [currentUser.id]);

  const videos: PitchVideo[] = useMemo(() => [
    {
      id: "v1",
      founderId: "f1",
      title: "The Last-Mile Breakthrough",
      description: "Live deployment footage across 3PL partners. Unit economics deep-dive.",
      videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
      thumbnailUrl: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?q=80&w=2070&auto=format",
      duration: 347,
      accessLevel: "INVESTOR_ONLY",
      isActive: true,
      viewCount: 147,
      createdAt: "2025-05-18T14:22:00Z",
    },
    {
      id: "v2",
      founderId: "f1",
      title: "Warehouse Pilot: Day 14",
      description: "Unedited walkthrough with Datadog metrics overlay.",
      videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
      thumbnailUrl: "https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?q=80&w=2070&auto=format",
      duration: 512,
      accessLevel: "NDA_PROTECTED",
      isActive: true,
      viewCount: 23,
      createdAt: "2025-05-15T09:41:00Z",
    },
    {
      id: "v3",
      founderId: "f2",
      title: "Photonic Crystal Fabrication",
      videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
      thumbnailUrl: "https://images.unsplash.com/photo-1639322537224-f012857556c6?q=80&w=2072&auto=format",
      duration: 203,
      accessLevel: "PUBLIC",
      isActive: true,
      viewCount: 89,
      createdAt: "2025-05-20T11:05:00Z",
    },
    {
      id: "v4",
      founderId: "f3",
      title: "Multi-Hospital Validation Study",
      description: "Lung nodule detection results across 5 cancer centers.",
      videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
      thumbnailUrl: "https://images.unsplash.com/photo-1576091160550-2173dba999ef?q=80&w=2070&auto=format",
      duration: 289,
      accessLevel: "TOP_SECRET",
      isActive: true,
      viewCount: 7,
      createdAt: "2025-05-10T16:18:00Z",
    },
    {
      id: "v5",
      founderId: "f4",
      title: "Nevada Gigafactory Tour",
      videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4",
      thumbnailUrl: "https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?q=80&w=2070&auto=format",
      duration: 431,
      accessLevel: "NDA_PROTECTED",
      isActive: true,
      viewCount: 12,
      createdAt: "2025-05-08T13:30:00Z",
    },
  ], []);

  const [matchSignals, setMatchSignals] = useState<MatchSignal[]>([
    { id: "m1", senderId: currentUser.id, receiverId: "u1", status: "MUTUAL_INTEREST", message: "Impressed by the warehouse density metrics.", createdAt: "2025-05-21T08:14:00Z" },
    { id: "m2", senderId: "u2", receiverId: currentUser.id, status: "PENDING", message: "Would love to walk through the photonics roadmap.", createdAt: "2025-05-22T14:55:00Z" },
  ]);

  const [ndaAgreements, setNdaAgreements] = useState<NDAgreement[]>([
    { id: "nda1", requesterId: currentUser.id, granterId: "f1", videoId: "v2", status: "SIGNED", signedAt: "2025-05-16T10:22:00Z", expiresAt: "2026-05-16T10:22:00Z" },
    { id: "nda2", requesterId: currentUser.id, granterId: "f4", videoId: "v5", status: "PENDING", },
  ]);

  const [feedbacks, setFeedbacks] = useState<StructuredFeedback[]>([
    {
      id: "fb1",
      videoId: "v1",
      userId: "inv-02",
      tags: ["STRONG_TEAM", "LARGE_MARKET", "TRACTION", "CLEAR_PITCH"],
      rating: 5,
      comment: "Exceptional unit economics walk-through. Know your CAC payback cold.",
      isPrivate: false,
      createdAt: "2025-05-19T13:42:00Z",
    },
    {
      id: "fb2",
      videoId: "v1",
      userId: "inv-03",
      tags: ["INNOVATIVE", "FINANCIALS_SOLID"],
      rating: 4,
      comment: "Would like to see more on regulatory moat for urban deployments.",
      isPrivate: true,
      createdAt: "2025-05-20T09:15:00Z",
    },
  ]);

  const notifications: Notification[] = [
    { id: "n1", type: "MATCH_REQUEST", title: "Mutual interest", body: "Aerion Dynamics wants to connect", isRead: false, createdAt: "2025-05-21T08:14:00Z", metadata: { founderId: "f1" } },
    { id: "n2", type: "NDA_SIGNED", title: "NDA approved", body: "You can now view Aerion's deep-dive video", isRead: false, createdAt: "2025-05-16T10:22:00Z", metadata: { videoId: "v2" } },
    { id: "n3", type: "NEW_FEEDBACK", title: "Feedback received", body: "2 investors reviewed your pitch", isRead: true, createdAt: "2025-05-19T13:42:00Z", metadata: { videoId: "v1" } },
  ];

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const filteredVideos = videos.filter(v => {
    const founder = founders.find(f => f.id === v.founderId)!;
    const matchesSector = sectorFilter === "all" || founder.sector === sectorFilter;
    const matchesStage = stageFilter === "all" || founder.stage === stageFilter;
    const matchesAccess = accessFilter === "all" || v.accessLevel === accessFilter;
    if (currentRole === "FOUNDER" && v.founderId !== "f1") return false;
    return matchesSector && matchesStage && matchesAccess;
  });

  const sectors = [...new Set(founders.map(f => f.sector))];

  const hasNdaForVideo = (videoId: string) => {
    return ndaAgreements.some(nda => 
      nda.videoId === videoId && 
      nda.requesterId === currentUser.id && 
      nda.status === "SIGNED"
    );
  };

  const canViewVideo = (video: PitchVideo) => {
    if (video.accessLevel === "PUBLIC") return true;
    if (video.accessLevel === "INVESTOR_ONLY" && currentUser.role === "INVESTOR") return true;
    if (video.accessLevel === "NDA_PROTECTED") return hasNdaForVideo(video.id);
    if (video.accessLevel === "TOP_SECRET") {
      const founder = founders.find(f => f.id === video.founderId);
      const isMutual = matchSignals.some(m => 
        ((m.senderId === currentUser.id && m.receiverId === founder?.userId) || 
         (m.receiverId === currentUser.id && m.senderId === founder?.userId)) && 
        m.status === "MUTUAL_INTEREST"
      );
      return isMutual && hasNdaForVideo(video.id);
    }
    return false;
  };

  const handleVideoSelect = (video: PitchVideo) => {
    if (!canViewVideo(video) && video.accessLevel === "NDA_PROTECTED") {
      setShowNDAModal(video.id);
      return;
    }
    if (!canViewVideo(video) && video.accessLevel === "TOP_SECRET") {
      showToast("Top Secret: requires mutual interest + signed NDA");
      return;
    }
    setSelectedVideo(video);
  };

  const handleNDASign = (videoId: string) => {
    const video = videos.find(v => v.id === videoId)!;
    const founder = founders.find(f => f.id === video.founderId)!;
    const newNda: NDAgreement = {
      id: `nda-${Date.now()}`,
      requesterId: currentUser.id,
      granterId: founder.id,
      videoId,
      status: "PENDING",
    };
    setNdaAgreements(prev => [...prev, newNda]);
    setShowNDAModal(null);
    showToast("NDA request sent • Awaiting founder approval");
  };

  const handleMatchSignal = (founderUserId: string, message?: string) => {
    const existing = matchSignals.find(m => 
      m.senderId === currentUser.id && m.receiverId === founderUserId
    );
    
    if (existing && existing.status === "PENDING") {
      showToast("Already signaled • Awaiting response");
      return;
    }

    const newSignal: MatchSignal = {
      id: `m-${Date.now()}`,
      senderId: currentUser.id,
      receiverId: founderUserId,
      status: "PENDING",
      message,
      createdAt: new Date().toISOString(),
    };
    
    setMatchSignals(prev => [...prev, newSignal]);
    showToast("Interest signal sent • Discrete & encrypted");
  };

  const handleFeedback = (videoId: string, tags: FeedbackTag[], rating: number, comment: string) => {
    const newFeedback: StructuredFeedback = {
      id: `fb-${Date.now()}`,
      videoId,
      userId: currentUser.id,
      tags,
      rating,
      comment: comment || undefined,
      isPrivate: false,
      createdAt: new Date().toISOString(),
    };
    setFeedbacks(prev => [newFeedback, ...prev]);
    showToast("Feedback recorded • Helps founders refine pitch");
  };

  const showToast = (message: string) => {
    setToast(message);
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    if (selectedVideo && videoRef.current) {
      videoRef.current.play().catch(() => {});
    }
  }, [selectedVideo]);

  return (
    <div className="min-h-screen bg-[#0a0a0b] text-[#e8e8ea] selection:bg-[#f5d259]/20 selection:text-[#f5d259] antialiased" style={{ fontFamily: "Inter, system-ui, -apple-system, sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter:wght@400;500;600&display=swap');
        * { font-variant-ligatures: common-ligatures; }
        ::-webkit-scrollbar { width: 4px; height: 4px; }
        ::-webkit-scrollbar-thumb { background: #2a2a2e; border-radius: 2px; }
        ::-webkit-scrollbar-thumb:hover { background: #3a3a3e; }
      `}</style>

      {/* Navigation */}
      <header className="sticky top-0 z-40 border-b border-[#1a1a1e] bg-[#0a0a0b]/80 backdrop-blur-2xl">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-6 py-3.5 lg:px-8">
          <div className="flex items-center gap-10">
            <div className="flex items-center gap-2.5">
              <div className="relative h-7 w-7">
                <div className="absolute inset-0 rounded-[9px] bg-[#f5d259] rotate-3" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-[13px] font-[650] tracking-[-0.02em] text-[#0a0a0b]">⌖</span>
                </div>
              </div>
              <span className="tracking-[-0.02em] text-[17px] font-[550]">pilot</span>
            </div>
            
            <nav className="hidden md:flex items-center gap-[2px] rounded-full bg-[#111113] p-[2px] text-[13px] font-[500] border border-[#1a1a1e]">
              {[
                { key: "discover", label: "Discover", count: filteredVideos.length },
                { key: "matches", label: "Signals", count: matchSignals.filter(m => m.status === "PENDING" || m.status === "MUTUAL_INTEREST").length },
                { key: "profile", label: "Workspace" },
              ].map(tab => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key as any)}
                  className={`flex items-center gap-1.5 rounded-full px-3.5 py-[7px] transition-all ${
                    activeTab === tab.key
                      ? "bg-[#e8e8ea] text-[#0a0a0b]"
                      : "text-[#9a9aa0] hover:text-[#e8e8ea]"
                  }`}
                >
                  {tab.label}
                  {tab.count && tab.count > 0 && (
                    <span className={`tabular-nums text-[11px] px-1.5 py-0.5 rounded-full font-[600] ${
                      activeTab === tab.key ? "bg-[#0a0a0b]/10" : "bg-[#1a1a1e]"
                    }`}>
                      {tab.count}
                    </span>
                  )}
                </button>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="hidden lg:flex items-center gap-1.5 pr-2.5 mr-2.5 border-r border-[#1a1a1e]">
              {([
                { role: "INVESTOR" as Role, label: "Investor" },
                { role: "FOUNDER" as Role, label: "Founder" },
              ] as const).map(({ role, label }) => (
                <button
                  key={role}
                  onClick={() => setCurrentRole(role)}
                  className={`px-2.5 py-1.5 rounded-full text-[12px] font-[500] tracking-[-0.01em] transition-all ${
                    currentRole === role
                      ? "bg-[#f5d259] text-[#0a0a0b]"
                      : "text-[#66666b] hover:text-[#e8e8ea]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative p-[9px] rounded-full hover:bg-[#111113] text-[#9a9aa0] hover:text-[#e8e8ea] transition-colors"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                <path d="M13.73 21a2 2 0 0 1-3.46 0" />
              </svg>
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 h-[18px] min-w-[18px] grid place-items-center rounded-full bg-[#f5d259] text-[10px] font-[650] text-[#0a0a0b] px-1">
                  {unreadCount}
                </span>
              )}
            </button>

            <div className="flex items-center gap-2.5 pl-2.5 border-l border-[#1a1a1e]">
              <div className="text-right hidden sm:block">
                <div className="text-[13px] font-[500] tracking-[-0.01em] leading-[1.1]">{currentUser.name}</div>
                <div className="text-[11px] text-[#66666b] font-[450]">{investorProfile.firmName}</div>
              </div>
              <img src={currentUser.avatar} alt="" className="h-8 w-8 rounded-full ring-1 ring-[#1a1a1e]" />
            </div>
          </div>
        </div>

        {showNotifications && (
          <div className="absolute right-6 top-[60px] w-[360px] rounded-[20px] border border-[#1a1a1e] bg-[#111113] shadow-2xl shadow-black/60 overflow-hidden z-50">
            <div className="px-4 py-3 border-b border-[#1a1a1e] flex items-center justify-between">
              <span className="text-[13px] font-[550] tracking-[-0.01em]">Notifications</span>
              <span className="text-[11px] tabular-nums px-2 py-0.5 rounded-full bg-[#f5d259]/15 text-[#f5d259] font-[600]">{unreadCount} new</span>
            </div>
            <div className="max-h-[420px] overflow-auto">
              {notifications.map(n => (
                <div key={n.id} className={`px-4 py-3.5 hover:bg-[#0a0a0b]/50 cursor-pointer border-l-[3px] transition-colors ${!n.isRead ? "border-l-[#f5d259] bg-[#f5d259]/[0.02]" : "border-l-transparent"}`}>
                  <div className="text-[13px] font-[550] tracking-[-0.01em] leading-[1.3]">{n.title}</div>
                  <div className="text-[12px] text-[#9a9aa0] leading-[1.4] mt-[2px]">{n.body}</div>
                  <div className="text-[11px] text-[#66666b] mt-[5px] font-[450]">{new Date(n.createdAt).toLocaleDateString()}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </header>

      <main className="mx-auto max-w-[1440px] px-6 py-8 lg:px-8">
        {activeTab === "discover" && (
          <>
            {/* Hero / Intro */}
            <div className="mb-10">
              <div className="flex flex-wrap items-baseline justify-between gap-6 mb-8">
                <div>
                  <h1 className="text-[34px] leading-[1.05] tracking-[-0.03em] font-[450]" style={{ fontFamily: "Instrument Serif, Georgia, serif" }}>
                    Private market intelligence
                    <br />for deep tech capital
                  </h1>
                  <p className="mt-3 text-[15px] text-[#9a9aa0] max-w-[540px] leading-[1.5] font-[450]">
                    Watch unedited founder updates. Signal interest without noise. 
                    <span className="text-[#e8e8ea]">NDA-protected diligence rooms.</span>
                  </p>
                </div>
                <div className="hidden lg:flex items-center gap-3 text-[12px]">
                  <div className="px-3 py-2 rounded-full bg-[#111113] border border-[#1a1a1e] flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="tabular-nums font-[550]">47</span>
                    <span className="text-[#66666b]">active founders</span>
                  </div>
                  <div className="px-3 py-2 rounded-full bg-[#111113] border border-[#1a1a1e]">
                    <span className="tabular-nums font-[550]">\$4.2B</span>
                    <span className="text-[#66666b] ml-1">ask velocity</span>
                  </div>
                </div>
              </div>

              {/* Filters */}
              <div className="flex flex-wrap items-center gap-2.5 p-1.5 rounded-[16px] bg-[#111113] border border-[#1a1a1e] w-fit">
                <div className="flex items-center gap-1.5 px-3 h-[34px] rounded-[12px] bg-[#0a0a0b] border border-[#1a1a1e] text-[13px] font-[500]">
                  <span className="text-[#66666b]">Sector</span>
                  <select 
                    value={sectorFilter} 
                    onChange={e => setSectorFilter(e.target.value)}
                    className="bg-transparent outline-none pr-5 cursor-pointer tracking-[-0.01em]"
                  >
                    <option value="all" className="bg-[#0a0a0b]">All sectors</option>
                    {sectors.map(s => <option key={s} value={s} className="bg-[#0a0a0b]">{s}</option>)}
                  </select>
                </div>
                
                <div className="flex items-center gap-1.5 px-3 h-[34px] rounded-[12px] bg-[#0a0a0b] border border-[#1a1a1e] text-[13px] font-[500]">
                  <span className="text-[#66666b]">Stage</span>
                  <select 
                    value={stageFilter} 
                    onChange={e => setStageFilter(e.target.value as any)}
                    className="bg-transparent outline-none pr-5 cursor-pointer tracking-[-0.01em]"
                  >
                    <option value="all" className="bg-[#0a0a0b]">All stages</option>
                    {Object.entries(STAGE_LABELS).map(([k, v]) => <option key={k} value={k} className="bg-[#0a0a0b]">{v}</option>)}
                  </select>
                </div>

                <div className="h-6 w-px bg-[#1a1a1e] mx-1" />

                <div className="flex items-center gap-1">
                  {(["all", "PUBLIC", "INVESTOR_ONLY", "NDA_PROTECTED"] as const).map(level => (
                    <button
                      key={level}
                      onClick={() => setAccessFilter(level)}
                      className={`h-[34px] px-3 rounded-[12px] text-[13px] font-[500] transition-all flex items-center gap-1.5 ${
                        accessFilter === level
                          ? "bg-[#e8e8ea] text-[#0a0a0b]"
                          : "text-[#9a9aa0] hover:text-[#e8e8ea] hover:bg-[#0a0a0b]"
                      }`}
                    >
                      {level !== "all" && (
                        <span className={`text-[11px] ${ACCESS_CONFIG[level as AccessLevel].color === "emerald" ? "text-emerald-400" : 
                          ACCESS_CONFIG[level as AccessLevel].color === "blue" ? "text-blue-400" :
                          ACCESS_CONFIG[level as AccessLevel].color === "amber" ? "text-amber-400" : "text-red-400"}`}>
                          {ACCESS_CONFIG[level as AccessLevel].icon}
                        </span>
                      )}
                      {level === "all" ? "All access" : ACCESS_CONFIG[level as AccessLevel].label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Video Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-[22px]">
              {/* Main feed */}
              <div className="lg:col-span-8 space-y-[22px]">
                {filteredVideos.map(video => {
                  const founder = founders.find(f => f.id === video.founderId)!;
                  const access = ACCESS_CONFIG[video.accessLevel];
                  const isMutual = matchSignals.some(m => 
                    ((m.senderId === currentUser.id && m.receiverId === founder.userId) || 
                     (m.receiverId === currentUser.id && m.senderId === founder.userId)) && 
                    m.status === "MUTUAL_INTEREST"
                  );
                  const hasAccess = canViewVideo(video);

                  return (
                    <article key={video.id} className="group relative rounded-[22px] bg-[#111113] border border-[#1a1a1e] overflow-hidden hover:border-[#2a2a2e] transition-all">
                      {/* Video preview */}
                      <div className="relative aspect-[16/9] bg-[#0a0a0b] overflow-hidden cursor-pointer" onClick={() => handleVideoSelect(video)}>
                        <img 
                          src={video.thumbnailUrl} 
                          alt="" 
                          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.02] will-change-transform"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0b]/90 via-[#0a0a0b]/20 to-transparent" />

                        {/* Access badge */}
                        <div className="absolute left-3 top-3 flex items-center gap-2">
                          <div className={`flex items-center gap-[7px] rounded-full px-[11px] h-[30px] text-[12px] font-[550] tracking-[-0.01em] backdrop-blur-xl border
                            ${access.color === "emerald" ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-300" : ""}
                            ${access.color === "blue" ? "bg-blue-500/15 border-blue-500/30 text-blue-300" : ""}
                            ${access.color === "amber" ? "bg-amber-500/15 border-amber-500/30 text-amber-300" : ""}
                            ${access.color === "red" ? "bg-red-500/15 border-red-500/30 text-red-300" : ""}
                          `}>
                            <span className="text-[13px] leading-none">{access.icon}</span>
                            {access.label}
                          </div>
                          {!hasAccess && (
                            <div className="rounded-full px-2.5 h-[30px] grid place-items-center bg-[#0a0a0b]/80 border border-[#2a2a2e] backdrop-blur-xl">
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
                                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                                <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                              </svg>
                            </div>
                          )}
                        </div>

                        {/* Duration */}
                        <div className="absolute right-3 top-3 rounded-full bg-[#0a0a0b]/80 border border-[#2a2a2e] px-2 h-[30px] grid place-items-center backdrop-blur-xl">
                          <span className="text-[12px] font-[550] tabular-nums tracking-[-0.01em]">{formatDuration(video.duration)}</span>
                        </div>

                        {/* Play overlay */}
                        <div className="absolute inset-0 grid place-items-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <div className="h-16 w-16 rounded-full bg-[#e8e8ea] text-[#0a0a0b] grid place-items-center shadow-2xl shadow-black/50">
                            <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
                              <polygon points="5 3 19 12 5 21 5 3" fill="currentColor" />
                            </svg>
                          </div>
                        </div>

                        {/* Bottom meta */}
                        <div className="absolute bottom-0 inset-x-0 p-4">
                          <div className="flex items-end justify-between">
                            <div>
                              <h3 className="text-[19px] font-[550] tracking-[-0.02em] leading-[1.15] max-w-[420px]">{video.title}</h3>
                              <div className="flex items-center gap-2.5 mt-2.5">
                                <img src={`https://i.pravatar.cc/40?img=${video.founderId === "f1" ? 32 : 28}`} className="h-6 w-6 rounded-full ring-2 ring-[#0a0a0b]" />
                                <span className="text-[13px] font-[550] tracking-[-0.01em]">{founder.companyName}</span>
                                <span className="text-[#66666b]">•</span>
                                <span className="text-[12px] text-[#9a9aa0] font-[450]">{STAGE_LABELS[founder.stage]} • {founder.teamSize} people</span>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <div className="text-right">
                                <div className="text-[11px] text-[#9a9aa0] font-[450] tracking-wide uppercase">Views</div>
                                <div className="text-[13px] font-[600] tabular-nums">{video.viewCount}</div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Content */}
                      <div className="p-[22px]">
                        <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
                          <div className="space-y-1.5 min-w-0 flex-1">
                            <div className="flex items-center gap-2.5 flex-wrap">
                              <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 bg-[#0a0a0b] border border-[#1a1a1e] text-[12px] font-[500]">
                                <span className="h-1.5 w-1.5 rounded-full bg-[#f5d259]" />
                                {founder.sector}
                              </span>
                              <span className="text-[13px] font-[600] tracking-[-0.01em] tabular-nums">
                                Raising {formatCurrency(founder.askAmount)}
                              </span>
                              <span className="text-[12px] text-[#66666b] font-[450]">
                                min {formatCurrency(founder.minCheckSize)}
                              </span>
                            </div>
                            <p className="text-[14px] leading-[1.55] text-[#b9b9bf] font-[450] max-w-[520px]">
                              {founder.pitchSummary}
                            </p>
                          </div>

                          <div className="flex items-center gap-2.5">
                            {currentUser.role === "INVESTOR" && !isMutual && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleMatchSignal(founder.userId, "Your warehouse metrics stand out. Would value a deeper walkthrough.");
                                }}
                                className="h-9 px-3.5 rounded-full bg-[#f5d259] text-[#0a0a0b] text-[13px] font-[600] tracking-[-0.01em] hover:bg-[#f5d259]/90 transition-colors flex items-center gap-1.5"
                              >
                                <span className="text-[15px] leading-none">*</span>
                                Signal interest
                              </button>
                            )}
                            {isMutual && (
                              <div className="h-9 px-3.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[13px] font-[600] flex items-center gap-1.5">
                                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                                Mutual
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Feedback preview */}
                        <div className="pt-4 border-t border-[#1a1a1e]">
                          <div className="flex items-center justify-between mb-3">
                            <span className="text-[11px] font-[600] tracking-wide uppercase text-[#66666b]">Investor feedback</span>
                            <span className="text-[11px] tabular-nums text-[#9a9aa0]">
                              {feedbacks.filter(f => f.videoId === video.id).length} notes
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {Array.from(new Set(feedbacks.filter(f => f.videoId === video.id).flatMap(f => f.tags))).slice(0, 6).map(tag => {
                              const config = FEEDBACK_TAGS[tag];
                              return (
                                <span
                                  key={tag}
                                  className={`px-2.5 py-1 rounded-full text-[11px] font-[550] tracking-[-0.01em] border flex items-center gap-1 ${
                                    config.group === "positive"
                                      ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-300"
                                      : config.group === "negative"
                                      ? "bg-red-500/10 border-red-500/20 text-red-300"
                                      : "bg-[#0a0a0b] border-[#1a1a1e] text-[#9a9aa0]"
                                  }`}
                                >
                                  {config.label}
                                </span>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              {/* Sidebar */}
              <div className="lg:col-span-4 space-y-[22px]">
                {/* Your mandates */}
                <div className="rounded-[22px] bg-[#111113] border border-[#1a1a1e] p-[22px]">
                  <h2 className="text-[13px] font-[600] tracking-[-0.01em] mb-4 flex items-center gap-2">
                    Active mandate
                    <span className="h-1.5 w-1.5 rounded-full bg-[#f5d259] animate-pulse" />
                  </h2>
                  <div className="space-y-3.5">
                    <div>
                      <div className="text-[24px] font-[550] tracking-[-0.02em] leading-none tabular-nums">
                        {formatCurrency(investorProfile.ticketSizeMin)} – {formatCurrency(investorProfile.ticketSizeMax)}
                      </div>
                      <div className="text-[12px] text-[#9a9aa0] font-[450] mt-1">Check size</div>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {investorProfile.stagesFocus.map(stage => (
                        <span key={stage} className="px-2.5 py-1 rounded-full bg-[#0a0a0b] border border-[#1a1a1e] text-[12px] font-[500]">
                          {STAGE_LABELS[stage]}
                        </span>
                      ))}
                    </div>
                    <div className="pt-3 border-t border-[#1a1a1e] text-[12px] leading-[1.5] text-[#b9b9bf] font-[450]">
                      {investorProfile.bio}
                    </div>
                  </div>
                </div>

                {/* Deal flow */}
                <div className="rounded-[22px] bg-[#111113] border border-[#1a1a1e] p-[22px]">
                  <h2 className="text-[13px] font-[600] tracking-[-0.01em] mb-4">Deal flow</h2>
                  <div className="space-y-[18px]">
                    {[
                      { label: "Signals sent", value: matchSignals.filter(m => m.senderId === currentUser.id).length, change: "+3" },
                      { label: "Mutual interests", value: matchSignals.filter(m => m.status === "MUTUAL_INTEREST").length, change: "+1" },
                      { label: "NDAs executed", value: ndaAgreements.filter(n => n.status === "SIGNED").length, change: "0" },
                    ].map(stat => (
                      <div key={stat.label} className="flex items-baseline justify-between">
                        <span className="text-[13px] text-[#9a9aa0] font-[450]">{stat.label}</span>
                        <div className="flex items-baseline gap-2">
                          <span className="tabular-nums font-[600] text-[15px]">{stat.value}</span>
                          <span className="text-[11px] text-emerald-400 font-[550]">{stat.change}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Access levels legend */}
                <div className="rounded-[22px] bg-[#111113] border border-[#1a1a1e] p-[22px]">
                  <h2 className="text-[13px] font-[600] tracking-[-0.01em] mb-3.5">Access tiers</h2>
                  <div className="space-y-2.5 text-[13px]">
                    {Object.entries(ACCESS_CONFIG).map(([key, cfg]) => (
                      <div key={key} className="flex items-center gap-3">
                        <span className={`w-[18px] text-center text-[13px] leading-none ${
                          cfg.color === "emerald" ? "text-emerald-400" : 
                          cfg.color === "blue" ? "text-blue-400" :
                          cfg.color === "amber" ? "text-amber-400" : "text-red-400"
                        }`}>{cfg.icon}</span>
                        <span className="font-[500] tracking-[-0.01em]">{cfg.label}</span>
                        <span className="text-[12px] text-[#66666b] ml-auto font-[450]">
                          {key === "PUBLIC" && "Anyone"}
                          {key === "INVESTOR_ONLY" && "Verified"}
                          {key === "NDA_PROTECTED" && "NDA"}
                          {key === "TOP_SECRET" && "Mutual + NDA"}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recent activity */}
                <div className="rounded-[22px] bg-[#111113] border border-[#1a1a1e] p-[22px]">
                  <h2 className="text-[13px] font-[600] tracking-[-0.01em] mb-3.5">Recent activity</h2>
                  <div className="space-y-3 text-[13px]">
                    {[
                      { time: "12m", text: "Lumen Materials uploaded new deck" },
                      { time: "47m", text: "You viewed Aerion pitch (3:47 watched)" },
                      { time: "2h", text: "NDA signed for VoltStack factory tour" },
                    ].map((a, i) => (
                      <div key={i} className="flex gap-3">
                        <span className="text-[11px] tabular-nums font-[500] text-[#66666b] mt-[1px]">{a.time}</span>
                        <span className="text-[#b9b9bf] font-[450] leading-[1.4]">{a.text}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {activeTab === "matches" && (
          <div className="max-w-[980px]">
            <div className="mb-8">
              <h1 className="text-[28px] tracking-[-0.03em] font-[450]" style={{ fontFamily: "Instrument Serif, Georgia, serif" }}>Discrete signals</h1>
              <p className="text-[14px] text-[#9a9aa0] mt-2 font-[450]">No spam. Encrypted intros only after mutual opt-in.</p>
            </div>

            <div className="rounded-[22px] bg-[#111113] border border-[#1a1a1e] overflow-hidden">
              {matchSignals.length === 0 ? (
                <div className="p-16 text-center">
                  <div className="text-[15px] text-[#9a9aa0] font-[450]">No active conversations</div>
                </div>
              ) : (
                <div className="divide-y divide-[#1a1a1e]">
                  {matchSignals.map(signal => {
                    const founder = founders.find(f => f.userId === signal.receiverId) || founders[0];
                    const isInbound = signal.senderId !== currentUser.id;
                    
                    return (
                      <div key={signal.id} className="p-[22px] hover:bg-[#0a0a0b]/50 transition-colors">
                        <div className="flex items-start gap-4">
                          <img src={`https://i.pravatar.cc/48?img=${founder.id === "f1" ? 32 : 28}`} className="h-11 w-11 rounded-full" />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-baseline gap-2.5 flex-wrap">
                              <h3 className="text-[17px] font-[600] tracking-[-0.02em]">{founder.companyName}</h3>
                              <span className={`text-[11px] px-2.5 py-1 rounded-full font-[600] uppercase tracking-wide ${
                                signal.status === "MUTUAL_INTEREST"
                                  ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                                  : signal.status === "PENDING"
                                  ? "bg-[#f5d259]/15 text-[#f5d259] border border-[#f5d259]/30"
                                  : "bg-[#1a1a1e] text-[#66666b] border border-[#2a2a2e]"
                              }`}>
                                {signal.status.replace("_", " ").toLowerCase()}
                              </span>
                              <span className="text-[12px] text-[#66666b] font-[450] ml-auto truncate">
                                {isInbound ? "They reached out" : "You signaled"} • {new Date(signal.createdAt).toLocaleDateString()}
                              </span>
                            </div>
                            <div className="text-[13px] text-[#9a9aa0] font-[500] mt-[2px]">{founder.tagline}</div>
                            {signal.message && (
                              <div className="mt-3 p-3 rounded-[14px] bg-[#0a0a0b] border border-[#1a1a1e] text-[13px] leading-[1.5] font-[450]">
                                “{signal.message}”
                              </div>
                            )}
                            <div className="flex items-center gap-2.5 mt-3.5">
                              {signal.status === "PENDING" && isInbound && (
                                <>
                                  <button 
                                    onClick={() => {
                                      setMatchSignals(prev => prev.map(m => 
                                        m.id === signal.id ? { ...m, status: "MUTUAL_INTEREST" as MatchStatus } : m
                                      ));
                                      showToast("Mutual interest confirmed • Secure channel opened");
                                    }}
                                    className="h-8 px-3 rounded-full bg-[#e8e8ea] text-[#0a0a0b] text-[13px] font-[600] hover:bg-[#e8e8ea]/90"
                                  >
                                    Accept intro
                                  </button>
                                  <button 
                                    onClick={() => showToast("Declined • No notification sent")}
                                    className="h-8 px-3 rounded-full bg-[#0a0a0b] border border-[#2a2a2e] text-[13px] font-[500] hover:border-[#3a3a3e]"
                                  >
                                    Pass
                                  </button>
                                </>
                              )}
                              {signal.status === "MUTUAL_INTEREST" && (
                                <button className="h-8 px-3 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[13px] font-[600] flex items-center gap-1.5">
                                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                  Secure chat ready
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "profile" && currentRole === "FOUNDER" && (
          <div className="max-w-[980px]">
            <div className="mb-8">
              <h1 className="text-[28px] tracking-[-0.03em] font-[450]" style={{ fontFamily: "Instrument Serif, Georgia, serif" }}>Founder workspace</h1>
              <p className="text-[14px] text-[#9a9aa0] mt-2 font-[450]">Manage pitch artifacts, review structured feedback, track engagement.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-[22px]">
              <div className="space-y-[22px]">
                <div className="rounded-[22px] bg-[#111113] border border-[#1a1a1e] p-[22px]">
                  <h2 className="text-[15px] font-[600] tracking-[-0.01em] mb-5">Your videos • Audit trail enabled</h2>
                  <div className="space-y-3.5">
                    {videos.filter(v => v.founderId === "f1").map(video => {
                      const fb = feedbacks.filter(f => f.videoId === video.id);
                      const avgRating = fb.length ? (fb.reduce((s, f) => s + f.rating, 0) / fb.length).toFixed(1) : "—";
                      return (
                        <div key={video.id} className="group rounded-[16px] bg-[#0a0a0b] border border-[#1a1a1e] p-3.5 hover:border-[#2a2a2e] transition-colors">
                          <div className="flex items-start gap-3.5">
                            <img src={video.thumbnailUrl} className="h-[68px] w-[120px] rounded-[12px] object-cover" />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between gap-3">
                                <div className="min-w-0">
                                  <div className="font-[550] tracking-[-0.01em] truncate">{video.title}</div>
                                  <div className="text-[12px] text-[#9a9aa0] font-[450] mt-[2px] flex items-center gap-2.5">
                                    <span>{ACCESS_CONFIG[video.accessLevel].label}</span>
                                    <span>•</span>
                                    <span className="tabular-nums">{video.viewCount} views</span>
                                    <span>•</span>
                                    <span className="tabular-nums">{formatDuration(video.duration)}</span>
                                  </div>
                                </div>
                                <div className="text-right shrink-0">
                                  <div className="text-[13px] font-[600] tabular-nums">{avgRating}</div>
                                  <div className="text-[10px] text-[#66666b] uppercase tracking-wide font-[600]">rating</div>
                                </div>
                              </div>
                              <div className="flex items-center gap-1.5 mt-2.5 flex-wrap">
                                {fb.flatMap(f => f.tags).slice(0, 4).map((tag, i) => (
                                  <span key={i} className="px-2 py-0.5 rounded-full bg-[#1a1a1e] text-[11px] font-[500] text-[#b9b9bf]">
                                    {FEEDBACK_TAGS[tag].label}
                                  </span>
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="rounded-[22px] bg-[#111113] border border-[#1a1a1e] p-[22px]">
                  <h2 className="text-[15px] font-[600] tracking-[-0.01em] mb-5">Investor engagement</h2>
                  <div className="space-y-4">
                    {[
                      { inv: "Meridian Capital", viewed: "3:47", tags: ["STRONG_TEAM", "TRACTION"], note: "Asked about regulatory approach" },
                      { inv: "Prefix Ventures", viewed: "1:12", tags: ["INNOVATIVE"], note: "Wants to see unit economics sheet" },
                    ].map((item, i) => (
                      <div key={i} className="flex gap-3.5 p-3.5 rounded-[16px] bg-[#0a0a0b] border border-[#1a1a1e]">
                        <img src={`https://i.pravatar.cc/40?img=${15 + i}`} className="h-9 w-9 rounded-full" />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-baseline gap-2">
                            <span className="font-[550] tracking-[-0.01em]">{item.inv}</span>
                            <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#1a1a1e] text-[#9a9aa0] font-[500] tabular-nums">
                              watched {item.viewed}
                            </span>
                          </div>
                          <div className="flex gap-1.5 mt-2">
                            {item.tags.map(t => (
                              <span key={t} className="px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-[11px] font-[550]">
                                {FEEDBACK_TAGS[t as FeedbackTag].label}
                              </span>
                            ))}
                          </div>
                          <div className="text-[13px] text-[#b9b9bf] mt-2 leading-[1.45] font-[450]">{item.note}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-[22px]">
                <div className="rounded-[22px] bg-[#111113] border border-[#1a1a1e] p-[22px]">
                  <h2 className="text-[15px] font-[600] tracking-[-0.01em] mb-4">Raise</h2>
                  <div className="space-y-3.5">
                    <div>
                      <div className="text-[11px] uppercase tracking-wide font-[600] text-[#66666b] mb-1">Ask amount</div>
                      <div className="text-[26px] font-[550] tracking-[-0.02em] leading-none tabular-nums">$8,500,000</div>
                    </div>
                    <div className="grid grid-cols-2 gap-3 pt-3 border-t border-[#1a1a1e]">
                      <div>
                        <div className="text-[11px] uppercase tracking-wide font-[600] text-[#66666b]">Committed</div>
                        <div className="text-[17px] font-[600] tabular-nums">$2.1M</div>
                      </div>
                      <div>
                        <div className="text-[11px] uppercase tracking-wide font-[600] text-[#66666b]">In diligence</div>
                        <div className="text-[17px] font-[600] tabular-nums">$3.4M</div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="rounded-[22px] bg-[#111113] border border-[#1a1a1e] p-[22px]">
                  <h2 className="text-[15px] font-[600] tracking-[-0.01em] mb-4">Active NDAs</h2>
                  <div className="space-y-3">
                    {ndaAgreements.filter(n => n.status === "SIGNED").map(nda => (
                      <div key={nda.id} className="flex items-center justify-between p-2.5 rounded-[12px] bg-[#0a0a0b] border border-[#1a1a1e]">
                        <div>
                          <div className="font-[550] tracking-[-0.01em] text-[13px]">Next Wave Ventures</div>
                          <div className="text-[11px] text-[#66666b] font-[450]">Expires {nda.expiresAt && new Date(nda.expiresAt).toLocaleDateString()}</div>
                        </div>
                        <span className="h-2 w-2 rounded-full bg-emerald-400" />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Video modal */}
      {selectedVideo && (
        <div className="fixed inset-0 z-[100] grid place-items-center bg-[#0a0a0b]/95 backdrop-blur-[20px] p-4" onClick={() => setSelectedVideo(null)}>
          <div className="w-full max-w-[1120px] rounded-[28px] border border-[#1a1a1e] bg-[#111113] shadow-2xl overflow-hidden" onClick={e => e.stopPropagation()}>
            <div className="relative aspect-video bg-black">
              <video
                ref={videoRef}
                src={selectedVideo.videoUrl}
                controls
                className="h-full w-full"
                poster={selectedVideo.thumbnailUrl}
              />
              <button onClick={() => setSelectedVideo(null)} className="absolute right-4 top-4 h-9 w-9 grid place-items-center rounded-full bg-[#0a0a0b]/90 border border-[#2a2a2e] hover:bg-[#1a1a1e] transition-colors">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <div className="p-7">
              <div className="flex flex-wrap items-start justify-between gap-6">
                <div className="min-w-0 flex-1">
                  <h2 className="text-[24px] font-[600] tracking-[-0.025em] leading-[1.15]">{selectedVideo.title}</h2>
                  <div className="flex items-center gap-3 mt-3">
                    <img src="https://i.pravatar.cc/44?img=32" className="h-9 w-9 rounded-full" />
                    <div>
                      <div className="font-[600] tracking-[-0.01em]">Aerion Dynamics • Maya Rodriguez, CEO</div>
                      <div className="text-[13px] text-[#9a9aa0] font-[450]">{formatDuration(selectedVideo.duration)} • {selectedVideo.viewCount} views</div>
                    </div>
                  </div>
                  {selectedVideo.description && (
                    <p className="mt-5 text-[15px] leading-[1.6] text-[#c9c9cf] font-[450] max-w-[680px]">{selectedVideo.description}</p>
                  )}
                </div>

                <div className="flex items-center gap-2.5">
                  <button className="h-10 px-4 rounded-full bg-[#e8e8ea] text-[#0a0a0b] font-[600] text-[14px] tracking-[-0.01em] hover:bg-[#e8e8ea]/90 flex items-center gap-2">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                      <polyline points="7 10 12 15 17 10" />
                      <line x1="12" y1="15" x2="12" y2="3" />
                    </svg>
                    Download deck
                  </button>
                </div>
              </div>

              {/* Structured feedback */}
              <div className="mt-8 pt-7 border-t border-[#1a1a1e]">
                <h3 className="text-[14px] font-[600] tracking-[-0.01em] mb-4">Structured feedback</h3>
                
                {currentUser.role === "INVESTOR" && (
                  <div className="mb-6 rounded-[20px] bg-[#0a0a0b] border border-[#1a1a1e] p-4">
                    <div className="text-[13px] font-[550] tracking-[-0.01em] mb-3">Leave feedback (anonymous to founder)</div>
                    <FeedbackForm 
                      onSubmit={(tags, rating, comment) => {
                        handleFeedback(selectedVideo.id, tags, rating, comment);
                      }}
                    />
                  </div>
                )}

                <div className="space-y-3">
                  {feedbacks.filter(f => f.videoId === selectedVideo.id).map(fb => (
                    <div key={fb.id} className="py-3.5 px-4 rounded-[16px] bg-[#0a0a0b] border border-[#1a1a1e]">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            {fb.tags.map(tag => (
                              <span key={tag} className={`px-2 py-1 rounded-full text-[11px] font-[550] border ${
                                FEEDBACK_TAGS[tag].group === "positive"
                                  ? "bg-emerald-500/10 border-emerald-500/25 text-emerald-300"
                                  : "bg-red-500/10 border-red-500/25 text-red-300"
                              }`}>
                                {FEEDBACK_TAGS[tag].label}
                              </span>
                            ))}
                          </div>
                          {fb.comment && (
                            <div className="mt-2.5 text-[14px] leading-[1.5] text-[#c9c9cf] font-[450]">“{fb.comment}”</div>
                          )}
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          {[...Array(5)].map((_, i) => (
                            <svg key={i} width="14" height="14" viewBox="0 0 24 24" fill={i < fb.rating ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.5" className={i < fb.rating ? "text-[#f5d259]" : "text-[#2a2a2e]"}>
                              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                            </svg>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* NDA Modal */}
      {showNDAModal && (
        <div className="fixed inset-0 z-[100] grid place-items-center bg-[#0a0a0b]/95 backdrop-blur-[20px] p-4">
          <div className="w-full max-w-[480px] rounded-[28px] border border-[#1a1a1e] bg-[#111113] p-7 shadow-2xl">
            <div className="flex items-start gap-4 mb-6">
              <div className="h-12 w-12 rounded-[14px] bg-amber-500/15 border border-amber-500/30 grid place-items-center shrink-0">
                <span className="text-[18px] text-amber-300">⬢</span>
              </div>
              <div>
                <h3 className="text-[20px] font-[600] tracking-[-0.02em] leading-[1.2]">NDA-protected content</h3>
                <p className="text-[14px] text-[#b9b9bf] mt-2 leading-[1.5] font-[450]">
                  This video contains sensitive technical details. Requesting access will send an NDA for manual founder approval.
                </p>
              </div>
            </div>

            <div className="rounded-[18px] bg-[#0a0a0b] border border-[#1a1a1e] p-4 mb-6">
              <div className="text-[12px] uppercase tracking-wide font-[600] text-[#66666b] mb-2">NDA terms</div>
              <ul className="text-[13px] space-y-1.5 text-[#b9b9bf] font-[450] leading-[1.45]">
                <li className="flex gap-2"><span className="text-[#66666b]">•</span>12-month confidentiality period</li>
                <li className="flex gap-2"><span className="text-[#66666b]">•</span>No redistribution • Personal use only</li>
                <li className="flex gap-2"><span className="text-[#66666b]">•</span>Audit trail • View count tracked</li>
              </ul>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => handleNDASign(showNDAModal)}
                className="flex-1 h-11 rounded-full bg-[#f5d259] text-[#0a0a0b] font-[600] text-[14px] tracking-[-0.01em] hover:bg-[#f5d259]/90"
              >
                Request access • NDA
              </button>
              <button
                onClick={() => setShowNDAModal(null)}
                className="h-11 px-5 rounded-full bg-[#0a0a0b] border border-[#2a2a2e] font-[500] hover:border-[#3a3a3e]"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[200] pointer-events-none">
          <div className="rounded-full bg-[#e8e8ea] text-[#0a0a0b] px-[18px] h-[44px] grid place-items-center font-[550] text-[14px] tracking-[-0.01em] shadow-2xl shadow-black/50 border border-[#1a1a1e]">
            {toast}
          </div>
        </div>
      )}

      {/* Footer hint */}
      <footer className="mx-auto max-w-[1440px] px-6 lg:px-8 py-12 border-t border-[#1a1a1e] mt-16">
        <div className="flex flex-wrap items-center justify-between gap-4 text-[12px] text-[#66666b] font-[450]">
          <div className="flex items-center gap-6">
            <span className="tracking-[-0.01em] font-[550] text-[#9a9aa0]">Pilot • Venture Intelligence</span>
            <span>Prisma schema live • Full-text search • Audit logs</span>
          </div>
          <div className="flex items-center gap-5">
            <span className="tabular-nums">Viewers: 12 now</span>
            <span>SF • NY • LH</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

function FeedbackForm({ onSubmit }: { onSubmit: (tags: FeedbackTag[], rating: number, comment: string) => void }) {
  const [selectedTags, setSelectedTags] = useState<FeedbackTag[]>([]);
  const [rating, setRating] = useState(4);
  const [comment, setComment] = useState("");

  const toggleTag = (tag: FeedbackTag) => {
    setSelectedTags(prev => 
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  return (
    <div className="space-y-3.5">
      <div className="flex items-center gap-1">
        <span className="text-[12px] text-[#9a9aa0] font-[500] mr-2">Rating</span>
        {[...Array(5)].map((_, i) => (
          <button
            key={i}
            onClick={() => setRating(i + 1)}
            className="p-1"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill={i < rating ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.5" className={i < rating ? "text-[#f5d259]" : "text-[#3a3a3e]"}>
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
            </svg>
          </button>
        ))}
      </div>

      <div>
        <div className="text-[12px] text-[#9a9aa0] font-[500] mb-2">Key observations</div>
        <div className="flex flex-wrap gap-1.5">
          {(Object.keys(FEEDBACK_TAGS) as FeedbackTag[]).slice(0, 8).map(tag => {
            const active = selectedTags.includes(tag);
            return (
              <button
                key={tag}
                onClick={() => toggleTag(tag)}
                className={`px-2.5 py-1.5 rounded-full text-[12px] font-[550] border transition-all ${
                  active
                    ? "bg-[#e8e8ea] border-[#e8e8ea] text-[#0a0a0b]"
                    : "bg-[#1a1a1e] border-[#2a2a2e] text-[#9a9aa0] hover:border-[#3a3a3e] hover:text-[#e8e8ea]"
                }`}
              >
                {FEEDBACK_TAGS[tag].label}
              </button>
            );
          })}
        </div>
      </div>

      <textarea
        value={comment}
        onChange={e => setComment(e.target.value)}
        placeholder="One line that matters — unit economics, wedge, moat..."
        className="w-full h-[66px] px-3.5 py-2.5 rounded-[14px] bg-[#111113] border border-[#2a2a2e] focus:border-[#3a3a3e] focus:outline-none text-[13px] font-[450] placeholder:text-[#66666b] resize-none"
      />

      <div className="flex justify-end">
        <button
          onClick={() => {
            if (selectedTags.length > 0) {
              onSubmit(selectedTags, rating, comment);
              setSelectedTags([]);
              setComment("");
            }
          }}
          disabled={selectedTags.length === 0}
          className="h-9 px-4 rounded-full bg-[#f5d259] text-[#0a0a0b] font-[600] text-[13px] disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#f5d259]/90 transition-colors"
        >
          Submit feedback
        </button>
      </div>
    </div>
  );
}
