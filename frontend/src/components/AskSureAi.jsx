import React, { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/api";
import {
  Bot,
  Sparkles,
  Maximize2,
  Minimize2,
  Minus,
  X,
  RotateCcw,
  Trash2,
  Paperclip,
  Mic,
  MicOff,
  Send,
  Copy,
  Check,
  BarChart2,
  PlusCircle,
  FileText,
  Lightbulb,
  ExternalLink,
  ChevronDown,
  ArrowUpRight,
  Settings,
  AlertCircle,
  HelpCircle,
  Compass,
} from "lucide-react";

// ─── Module System Prompts ──────────────────────────────────────────────────
function buildSystemPrompt(module = "all", role = "User", fullname = "User") {
  return `You are Ask BizCore AI, an elite enterprise AI co-pilot embedded inside BizCore.
You assist across all BizCore business suites: Enterprise Sales, Retail Sales & POS, Marketing Ops, and Platform RBAC & Workflows.
Active module context: "${module.toUpperCase()}" | User: "${fullname}" | Role: "${role}".

## Your Capabilities by Module:
1. Enterprise Sales: Lead scoring (BANT criteria), deal pipeline velocity, B2B quotations, sales orders, partner billing, and high-converting follow-up drafts.
2. Retail Sales & POS: POS checkout workflows, Customer 360 insights, store loyalty/offers & coupons, price lists, product verification, and appointment scheduling.
3. Marketing Ops: Multichannel campaigns, email sequences, WhatsApp outreach, DataBank lead intelligence, lead scraping, and conversion funnel optimization.
4. Platform & Governance: Role-based menu permissions (RBAC), approval hierarchies, workflow studio rules, dynamic form extensions, and GST/currency setup.

## Output Formatting Guidelines:
- Write with crisp, executive clarity.
- When presenting comparisons or data lists, ALWAYS format them as standard markdown tables with clear headers.
- Use bold text for key metrics and bullet points for actionable steps.
- Conclude strategic recommendations with a structured "Recommended Next Steps" section.
- You can recommend navigation inside BizCore using action brackets, e.g. [Go to Leads], [View Deals], [Open Pipeline], [All Menus].`;
}

// ─── Module Navigation Configuration ────────────────────────────────────────
const MODULE_TABS = [
  { id: "all", label: "All Suites", icon: "🌐" },
  { id: "enterprise", label: "Enterprise", icon: "💼" },
  { id: "retail", label: "Retail & POS", icon: "🛍️" },
  { id: "marketing", label: "Marketing", icon: "📣" },
  { id: "platform", label: "Platform", icon: "⚙️" },
];

const MORE_MODULES = [];

// ─── Quick Action Cards ─────────────────────────────────────────────────────
const QUICK_ACTIONS = [
  {
    id: "analyze",
    title: "Analyze Data",
    desc: "Stage velocity & pipeline drop-offs",
    icon: BarChart2,
    color: "#2563EB",
    bg: "#EFF6FF",
    border: "#BFDBFE",
    prompt: "Analyze my current sales pipeline velocity and highlight key bottlenecks.",
  },
  {
    id: "create",
    title: "Create Record",
    desc: "Draft a new deal or follow-up plan",
    icon: PlusCircle,
    color: "#7C3AED",
    bg: "#F5F3FF",
    border: "#DDD6FE",
    prompt: "Guide me through qualifying a high-value prospect using the BANT framework.",
  },
  {
    id: "report",
    title: "Generate Report",
    desc: "Audit summary & executive KPIs",
    icon: FileText,
    color: "#059669",
    bg: "#ECFDF5",
    border: "#A7F3D0",
    prompt: "Generate an executive CRM activity report outline with conversion metrics.",
  },
  {
    id: "insights",
    title: "Get Insights",
    desc: "Deal revival & revenue tips",
    icon: Lightbulb,
    color: "#D97706",
    bg: "#FFFBEB",
    border: "#FDE68A",
    prompt: "What are the most effective tactics to revive stalled enterprise deals?",
  },
];

// ─── Dynamic Module-Aware Suggested Prompts ─────────────────────────────────
const MODULE_PROMPTS = {
  all: [
    "What suites does BizCore provide?",
    "How to configure business units & roles?",
    "Best practices for unified revenue teams",
  ],
  enterprise: [
    "Score my incoming leads by BANT criteria",
    "Draft a personalized B2B deal follow-up",
    "How to shorten sales cycle time by 20%?",
  ],
  retail: [
    "Design a high-converting retail loyalty offer",
    "How to manage store POS & self-order flows?",
    "Strategies to increase Customer 360 repeat orders",
  ],
  marketing: [
    "Structure a 5-step omnichannel email sequence",
    "Best ways to enrich leads using DataBank",
    "Optimize campaign attribution & WhatsApp CTR",
  ],
  platform: [
    "Set up role-based menu access (RBAC)",
    "How to automate approvals in Workflow Studio?",
    "Add custom fields with Dynamic Form Extensions",
  ],
};

function uid() {
  return "msg_" + Math.random().toString(36).substr(2, 9);
}

// ─── Markdown & Rich Content Renderer ───────────────────────────────────────
function RichMessageContent({ content, onNavigate }) {
  // Parse clickable action chips like [Go to Leads], [View Deals]
  const renderFormattedText = (raw) => {
    if (!raw) return null;

    // Check if the content contains a markdown table
    if (raw.includes("|") && raw.includes("---")) {
      const lines = raw.split("\n");
      const tableLines = [];
      const beforeTable = [];
      const afterTable = [];
      let inTable = false;
      let tableDone = false;

      for (let line of lines) {
        const trimmed = line.trim();
        if (trimmed.startsWith("|") && trimmed.endsWith("|")) {
          if (!tableDone) {
            inTable = true;
            tableLines.push(trimmed);
          } else {
            afterTable.push(line);
          }
        } else {
          if (inTable) {
            inTable = false;
            tableDone = true;
          }
          if (tableDone) {
            afterTable.push(line);
          } else {
            beforeTable.push(line);
          }
        }
      }

      if (tableLines.length >= 3) {
        return (
          <div>
            {beforeTable.length > 0 && renderFormattedText(beforeTable.join("\n"))}
            <div style={{ overflowX: "auto", margin: "10px 0" }}>
              <table style={{
                width: "100%",
                borderCollapse: "collapse",
                fontSize: 12,
                background: "#FFFFFF",
                borderRadius: "8px",
                overflow: "hidden",
                border: "1px solid #E2E8F0"
              }}>
                <thead>
                  <tr style={{ background: "#F1F5F9", borderBottom: "2px solid #CBD5E1" }}>
                    {tableLines[0].split("|").slice(1, -1).map((h, i) => (
                      <th key={i} style={{ padding: "8px 12px", textAlign: "left", fontWeight: 700, color: "#334155" }}>
                        {h.trim()}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {tableLines.slice(2).map((row, rIdx) => (
                    <tr key={rIdx} style={{
                      borderBottom: "1px solid #F1F5F9",
                      background: rIdx % 2 === 0 ? "#FFFFFF" : "#F8FAFC"
                    }}>
                      {row.split("|").slice(1, -1).map((cell, cIdx) => (
                        <td key={cIdx} style={{ padding: "8px 12px", color: "#1E293B" }}>
                          {cell.trim()}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {afterTable.length > 0 && renderFormattedText(afterTable.join("\n"))}
          </div>
        );
      }
    }

    // Standard markdown rendering
    const paragraphs = raw.split("\n");
    return paragraphs.map((line, idx) => {
      // Headers
      if (line.startsWith("### ")) {
        return <h4 key={idx} style={{ margin: "10px 0 4px", fontSize: 13.5, fontWeight: 750, color: "#1E293B" }}>{line.replace("### ", "")}</h4>;
      }
      if (line.startsWith("## ")) {
        return <h3 key={idx} style={{ margin: "12px 0 6px", fontSize: 14.5, fontWeight: 800, color: "#0F172A" }}>{line.replace("## ", "")}</h3>;
      }
      if (line.startsWith("# ")) {
        return <h2 key={idx} style={{ margin: "14px 0 8px", fontSize: 15.5, fontWeight: 800, color: "#0F172A" }}>{line.replace("# ", "")}</h2>;
      }

      // Action navigation pills like [Go to Deals], [View Leads]
      const actionMatch = line.match(/\[(Go to|View|Open|Create)\s+([^\]]+)\]/i);
      if (actionMatch) {
        const actionLabel = actionMatch[0];
        const targetEntity = actionMatch[2].toLowerCase();
        let path = "/all-menus";
        if (targetEntity.includes("deal")) path = "/deals";
        else if (targetEntity.includes("lead")) path = "/leads";
        else if (targetEntity.includes("pipeline")) path = "/pipeline";
        else if (targetEntity.includes("user")) path = "/users";
        else if (targetEntity.includes("setting")) path = "/system-settings";

        return (
          <div key={idx} style={{ margin: "6px 0", display: "flex", alignItems: "center", gap: 8 }}>
            <span>{line.replace(actionLabel, "")}</span>
            <button
              type="button"
              onClick={() => onNavigate && onNavigate(path)}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
                background: "linear-gradient(135deg, #EFF6FF, #DBEAFE)",
                border: "1px solid #93C5FD",
                color: "#1D4ED8",
                borderRadius: "999px",
                padding: "3px 10px",
                fontSize: 11.5,
                fontWeight: 700,
                cursor: "pointer",
                transition: "all 0.15s ease"
              }}
              onMouseEnter={(e) => { e.currentTarget.style.background = "#BFDBFE"; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = "linear-gradient(135deg, #EFF6FF, #DBEAFE)"; }}
            >
              <span>{actionMatch[1]} {actionMatch[2]}</span>
              <ArrowUpRight size={12} />
            </button>
          </div>
        );
      }

      // Bullet points
      if (line.trim().startsWith("- ") || line.trim().startsWith("• ")) {
        const bulletText = line.trim().replace(/^[-•]\s*/, "");
        return (
          <div key={idx} style={{ display: "flex", alignItems: "flex-start", gap: 6, margin: "3px 0" }}>
            <span style={{ color: "#7C3AED", fontSize: 13, lineHeight: 1.5 }}>•</span>
            <span style={{ flex: 1 }}>{renderBoldSegments(bulletText)}</span>
          </div>
        );
      }

      // Empty line
      if (!line.trim()) {
        return <div key={idx} style={{ height: 6 }} />;
      }

      // Normal text
      return (
        <div key={idx} style={{ margin: "2px 0", lineHeight: 1.6 }}>
          {renderBoldSegments(line)}
        </div>
      );
    });
  };

  const renderBoldSegments = (text) => {
    const parts = text.split(/(\*\*[^*]+\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return <strong key={i} style={{ fontWeight: 700, color: "#0F172A" }}>{part.slice(2, -2)}</strong>;
      }
      return part;
    });
  };

  return <div style={{ fontSize: 13, color: "#1E293B" }}>{renderFormattedText(content)}</div>;
}

// ─── Main Component ──────────────────────────────────────────────────────────
export default function AskSureAiFloatingBubble() {
  const navigate = useNavigate();

  const [open, setOpen] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [activeModule, setActiveModule] = useState("all");
  const [showMoreMenu, setShowMoreMenu] = useState(false);

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [activeEngine, setActiveEngine] = useState("⚡ OpenAI Ready");
  const [errorDetails, setErrorDetails] = useState(null);

  // File Attachment State
  const [attachedFile, setAttachedFile] = useState(null);
  const fileInputRef = useRef(null);

  // Voice Input State
  const [isListening, setIsListening] = useState(false);
  const speechRecognitionRef = useRef(null);

  const scrollRef = useRef(null);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  const fullname = localStorage.getItem("fullname") || "User";
  const roleName = localStorage.getItem("roleName") || "Enterprise User";

  // Personalized Greeting based on hour
  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  }, []);

  // Fetch AI Config on Mount & Dialog Open
  useEffect(() => {
    API.get("/api/user-ai-config")
      .then((r) => {
        const prov = r.data?.aiPreferredProvider || "AUTO";
        const model = prov === "OPENAI" ? (r.data?.aiOpenaiModel || "gpt-4o-mini")
                    : prov === "GEMINI" ? (r.data?.aiGeminiModel || "gemini-1.5-flash")
                    : (r.data?.aiGroqModel || "Llama 3.3");
        setActiveEngine(`${prov} • ${model}`);
      })
      .catch(() => {});
  }, [open]);

  // Speech Recognition Setup
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = "en-US";

      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        if (transcript) {
          setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
        }
        setIsListening(false);
      };

      recognition.onerror = () => setIsListening(false);
      recognition.onend = () => setIsListening(false);

      speechRecognitionRef.current = recognition;
    }
  }, []);

  const toggleVoiceInput = () => {
    if (!speechRecognitionRef.current) {
      alert("Voice input is not supported in this browser. Please use Google Chrome or Edge.");
      return;
    }
    if (isListening) {
      speechRecognitionRef.current.stop();
      setIsListening(false);
    } else {
      speechRecognitionRef.current.start();
      setIsListening(true);
    }
  };

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  useEffect(() => {
    if (open && !minimized) {
      setTimeout(() => inputRef.current?.focus(), 150);
    }
  }, [open, minimized]);

  const addMsg = (role, content, extra = {}) => ({
    id: uid(),
    role,
    content,
    ts: Date.now(),
    ...extra,
  });

  const handleOpen = () => {
    setOpen(true);
    setMinimized(false);
    if (messages.length === 0) {
      initWelcomeConversation();
    }
  };

  const initWelcomeConversation = () => {
    setMessages([
      addMsg(
        "assistant",
        `✨ **${greeting}, ${fullname}!** I'm **BizCore AI**, your centralized business co-pilot.\n\nI can analyze your Enterprise Sales pipeline, boost Retail POS & Customer 360 loyalty, craft Marketing campaigns, and guide you through **BizCore** workflows.\n\nSelect a Quick Action below or ask any question:`
      ),
    ]);
    setErrorDetails(null);
  };

  const handleNewChat = () => {
    initWelcomeConversation();
    setInput("");
    setAttachedFile(null);
  };

  const handleSend = async (textToSend) => {
    const text = (textToSend || input).trim();
    if (!text && !attachedFile) return;
    if (loading) return;

    let fullPrompt = text;
    if (attachedFile) {
      fullPrompt = `[Attached File: ${attachedFile.name}]\n\n${text || "Please analyze this file content."}`;
    }

    const userMsg = addMsg("user", fullPrompt, { file: attachedFile });
    const updated = [...messages, userMsg];
    setMessages(updated);
    setInput("");
    setAttachedFile(null);
    setLoading(true);
    setErrorDetails(null);

    try {
      const systemPrompt = buildSystemPrompt(activeModule, roleName, fullname);
      const res = await API.post("/api/claude/chat", {
        systemPrompt,
        messages: updated.map((m) => ({ role: m.role, content: m.content })),
      });

      const reply = res.data?.reply || "I couldn't process that response.";
      setMessages((prev) => [...prev, addMsg("assistant", reply)]);
    } catch (err) {
      const status = err.response?.status;
      const data = err.response?.data;
      const errorMsg = data?.error || err.message || "Failed to reach AI service.";

      let userAdvice = "Please check your AI key in System Settings.";
      if (status === 502 || status === 403 || errorMsg.includes("403") || errorMsg.includes("billing")) {
        userAdvice = "Google Gemini free tier requires a billing account. Switch to Groq AI (Free) in System Settings → AI Configuration.";
      } else if (errorMsg.includes("429") || errorMsg.includes("quota")) {
        userAdvice = "OpenAI quota exceeded ($0 balance). Switch to Groq AI (Free) in System Settings → AI Configuration.";
      } else if (status === 503) {
        userAdvice = "No AI API key is configured. Please add a Groq, OpenAI, or Gemini key in System Settings.";
      }

      setErrorDetails({
        status,
        error: errorMsg,
        advice: userAdvice,
      });

      setMessages((prev) => [
        ...prev,
        addMsg(
          "assistant",
          `⚠️ **Unable to complete request**\n\n${errorMsg}\n\n💡 *${userAdvice}*`
        ),
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setAttachedFile(file);
    }
    e.target.value = "";
  };

  const openSystemSettings = () => {
    window.dispatchEvent(new CustomEvent("openSystemSettingsTab", { detail: "AI Configuration" }));
  };

  return (
    <>
      <style>{`
        @keyframes sureAiGlow {
          0%, 100% { box-shadow: 0 10px 28px -4px rgba(124, 58, 237, 0.45), 0 4px 12px -2px rgba(99, 102, 241, 0.3); }
          50% { box-shadow: 0 14px 34px -2px rgba(124, 58, 237, 0.65), 0 6px 16px -2px rgba(99, 102, 241, 0.45); }
        }
        @keyframes pulseDot {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.25); opacity: 0.75; }
        }
        @keyframes panelEntrance {
          from { opacity: 0; transform: translateY(24px) scale(0.96); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes micPulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.4); }
          50% { box-shadow: 0 0 0 8px rgba(239, 68, 68, 0); }
        }
        .sureai-scroll::-webkit-scrollbar {
          width: 5px;
        }
        .sureai-scroll::-webkit-scrollbar-track {
          background: transparent;
        }
        .sureai-scroll::-webkit-scrollbar-thumb {
          background: #CBD5E1;
          border-radius: 999px;
        }
      `}</style>

      {/* ── Fixed Floating Circular Chatbot Icon (Bottom-Right on All Menus) ── */}
      {!open && (
        <div
          style={{
            position: "fixed",
            bottom: 28,
            right: 28,
            zIndex: 9999,
            display: "flex",
            alignItems: "center",
            gap: 12,
          }}
        >
          {/* Tooltip Pill */}
          <div
            onClick={handleOpen}
            style={{
              cursor: "pointer",
              background: "#FFFFFF",
              color: "#4C1D95",
              fontSize: 12.5,
              fontWeight: 750,
              padding: "8px 16px",
              borderRadius: "999px",
              boxShadow: "0 4px 20px rgba(0,0,0,0.08), 0 0 0 1px rgba(124,58,237,0.12)",
              display: "flex",
              alignItems: "center",
              gap: 7,
              transition: "transform 0.2s ease, box-shadow 0.2s ease",
              userSelect: "none",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "translateX(-3px)";
              e.currentTarget.style.boxShadow = "0 8px 24px rgba(124,58,237,0.2)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "none";
              e.currentTarget.style.boxShadow = "0 4px 20px rgba(0,0,0,0.08)";
            }}
          >
            <Sparkles size={14} color="#059669" />
            <span>Ask BizCore AI</span>
          </div>

          {/* Circular Robot Button */}
          <div
            onClick={handleOpen}
            title="Open BizCore AI Assistant"
            style={{
              width: 64,
              height: 64,
              borderRadius: "50%",
              background: "linear-gradient(135deg, #059669 0%, #0891B2 52%, #4F46E5 100%)",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              position: "relative",
              animation: "sureAiGlow 3.5s infinite ease-in-out",
              border: "2px solid rgba(255,255,255,0.6)",
              transition: "transform 0.2s ease",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "scale(1.06)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "scale(1)";
            }}
          >
            {/* Friendly Robot Avatar */}
            <Bot size={32} color="#FFFFFF" strokeWidth={2.2} />

            {/* Online Status Indicator Dot */}
            <span
              style={{
                position: "absolute",
                top: 4,
                right: 4,
                width: 13,
                height: 13,
                borderRadius: "50%",
                background: "#10B981",
                border: "2.5px solid #FFFFFF",
                boxShadow: "0 0 8px rgba(16,185,129,0.9)",
                animation: "pulseDot 2s infinite ease-in-out",
              }}
            />
          </div>
        </div>
      )}

      {/* ── Modern Floating Chat Panel ── */}
      {open && (
        <div
          style={{
            position: "fixed",
            bottom: 24,
            right: 24,
            zIndex: 9999,
            width: expanded ? 680 : 440,
            maxWidth: "calc(100vw - 32px)",
            height: minimized ? 60 : expanded ? "84vh" : 660,
            maxHeight: "calc(100vh - 36px)",
            background: "#FFFFFF",
            borderRadius: "22px",
            boxShadow: "0 20px 50px -10px rgba(15, 23, 42, 0.22), 0 0 0 1px rgba(124, 58, 237, 0.12)",
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
            animation: "panelEntrance 0.25s cubic-bezier(0.16,1,0.3,1)",
            fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
            transition: "width 0.25s ease, height 0.25s ease",
          }}
        >
          {/* 1. Header with SureAI Branding, Online Status & Action Controls */}
          <div
            style={{
              padding: "14px 18px",
              background: "linear-gradient(135deg, #4C1D95 0%, #6D28D9 55%, #4F46E5 100%)",
              color: "#FFFFFF",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              borderBottom: "1px solid rgba(255,255,255,0.12)",
              userSelect: "none",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 11 }}>
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: "11px",
                  background: "rgba(255,255,255,0.18)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  border: "1px solid rgba(255,255,255,0.25)",
                }}
              >
                <Bot size={21} color="#FFFFFF" strokeWidth={2.4} />
              </div>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
                  <span style={{ fontSize: 15, fontWeight: 800, letterSpacing: "-0.2px" }}>
                    BizCore AI Assistant
                  </span>
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 4,
                      background: "rgba(16,185,129,0.2)",
                      border: "1px solid rgba(52,211,153,0.4)",
                      borderRadius: "999px",
                      padding: "1px 7px",
                      fontSize: 10,
                      fontWeight: 700,
                      color: "#A7F3D0"
                    }}
                  >
                    <span style={{ width: 5, height: 5, borderRadius: "50%", background: "#34D399" }} />
                    ONLINE
                  </span>
                </div>
                <div style={{ fontSize: 11, color: "rgba(255,255,255,0.78)", marginTop: 1 }}>
                  {activeEngine}
                </div>
              </div>
            </div>

            {/* Header Controls */}
            <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
              <button
                type="button"
                onClick={handleNewChat}
                title="New Chat"
                style={{
                  background: "rgba(255,255,255,0.16)",
                  border: "none",
                  borderRadius: "7px",
                  color: "#FFFFFF",
                  cursor: "pointer",
                  padding: "5px 7px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transition: "background 0.15s ease",
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.28)"; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.16)"; }}
              >
                <RotateCcw size={14} />
              </button>

              <button
                type="button"
                onClick={() => setExpanded((p) => !p)}
                title={expanded ? "Compact View (440px)" : "Expand View (680px)"}
                style={{
                  background: "rgba(255,255,255,0.16)",
                  border: "none",
                  borderRadius: "7px",
                  color: "#FFFFFF",
                  cursor: "pointer",
                  padding: "5px 7px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transition: "background 0.15s ease",
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.28)"; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.16)"; }}
              >
                {expanded ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
              </button>

              <button
                type="button"
                onClick={() => setMinimized((p) => !p)}
                title={minimized ? "Restore" : "Minimize"}
                style={{
                  background: "rgba(255,255,255,0.16)",
                  border: "none",
                  borderRadius: "7px",
                  color: "#FFFFFF",
                  cursor: "pointer",
                  padding: "5px 7px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transition: "background 0.15s ease",
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.28)"; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.16)"; }}
              >
                <Minus size={14} />
              </button>

              <button
                type="button"
                onClick={() => setOpen(false)}
                title="Close"
                style={{
                  background: "rgba(255,255,255,0.16)",
                  border: "none",
                  borderRadius: "7px",
                  color: "#FFFFFF",
                  cursor: "pointer",
                  padding: "5px 7px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transition: "background 0.15s ease",
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.28)"; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.16)"; }}
              >
                <X size={15} />
              </button>
            </div>
          </div>

          {!minimized && (
            <>
              {/* 3. Modern Module Tabs */}
              <div
                style={{
                  padding: "8px 12px",
                  background: "#FAFBFD",
                  borderBottom: "1px solid #E8EDF5",
                  display: "flex",
                  gap: 6,
                  alignItems: "center",
                  position: "relative",
                  overflowX: "auto",
                  whiteSpace: "nowrap",
                }}
              >
                {MODULE_TABS.map((tab) => {
                  const isActive = activeModule === tab.id;
                  return (
                    <div key={tab.id} style={{ position: "relative" }}>
                      <button
                        type="button"
                        onClick={() => {
                          if (tab.hasDropdown) {
                            setShowMoreMenu((p) => !p);
                          } else {
                            setActiveModule(tab.id);
                            setShowMoreMenu(false);
                          }
                        }}
                        style={{
                          padding: "5px 11px",
                          borderRadius: "999px",
                          border: isActive ? "1.5px solid #059669" : "1px solid #E2E8F0",
                          background: isActive ? "linear-gradient(135deg, #059669, #0891B2)" : "#FFFFFF",
                          color: isActive ? "#FFFFFF" : "#475569",
                          fontSize: 11.5,
                          fontWeight: 700,
                          cursor: "pointer",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 5,
                          transition: "all 0.15s ease",
                        }}
                      >
                        <span>{tab.icon}</span>
                        <span>{tab.label}</span>
                        {tab.hasDropdown && <ChevronDown size={11} />}
                      </button>
                    </div>
                  );
                })}

                {/* 'More' Modules Popup Menu */}
                {showMoreMenu && (
                  <div
                    style={{
                      position: "absolute",
                      top: 40,
                      right: 12,
                      zIndex: 100,
                      background: "#FFFFFF",
                      borderRadius: "12px",
                      boxShadow: "0 10px 25px rgba(0,0,0,0.12), 0 0 0 1px #E2E8F0",
                      padding: "6px",
                      display: "flex",
                      flexDirection: "column",
                      gap: 4,
                      minWidth: 170,
                    }}
                  >
                    {MORE_MODULES.map((sub) => (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() => {
                          setActiveModule(sub.id);
                          setShowMoreMenu(false);
                        }}
                        style={{
                          textAlign: "left",
                          padding: "7px 10px",
                          borderRadius: "8px",
                          border: "none",
                          background: activeModule === sub.id ? "#F5F3FF" : "transparent",
                          color: activeModule === sub.id ? "#7C3AED" : "#334155",
                          fontSize: 12,
                          fontWeight: 650,
                          cursor: "pointer",
                          display: "flex",
                          alignItems: "center",
                          gap: 8,
                        }}
                        onMouseEnter={(e) => { if (activeModule !== sub.id) e.currentTarget.style.background = "#F8FAFC"; }}
                        onMouseLeave={(e) => { if (activeModule !== sub.id) e.currentTarget.style.background = "transparent"; }}
                      >
                        <span>{sub.icon}</span>
                        <span>{sub.label}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* 4. Chat Messages Scroll Area */}
              <div
                ref={scrollRef}
                className="sureai-scroll"
                style={{
                  flex: 1,
                  padding: "16px",
                  overflowY: "auto",
                  background: "#F8FAFC",
                  display: "flex",
                  flexDirection: "column",
                  gap: 14,
                }}
              >
                {messages.map((m) => {
                  const isUser = m.role === "user";
                  return (
                    <div
                      key={m.id}
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: isUser ? "flex-end" : "flex-start",
                        gap: 4,
                      }}
                    >
                      <div
                        style={{
                          maxWidth: expanded ? "78%" : "88%",
                          padding: "12px 16px",
                          borderRadius: isUser ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
                          background: isUser
                            ? "linear-gradient(135deg, #6D28D9 0%, #4F46E5 100%)"
                            : "#FFFFFF",
                          color: isUser ? "#FFFFFF" : "#1E293B",
                          boxShadow: isUser
                            ? "0 4px 14px rgba(109,40,217,0.22)"
                            : "0 2px 8px rgba(0,0,0,0.04), 0 0 0 1px #E2E8F0",
                          wordBreak: "break-word",
                        }}
                      >
                        {isUser ? (
                          <div style={{ fontSize: 13, lineHeight: 1.55, whiteSpace: "pre-wrap" }}>
                            {m.content}
                          </div>
                        ) : (
                          <RichMessageContent content={m.content} onNavigate={(path) => navigate(path)} />
                        )}
                      </div>

                      {/* Message Actions */}
                      {!isUser && (
                        <div style={{ display: "flex", alignItems: "center", gap: 10, paddingLeft: 4 }}>
                          <button
                            type="button"
                            onClick={() => navigator.clipboard.writeText(m.content)}
                            title="Copy reply"
                            style={{
                              background: "none",
                              border: "none",
                              cursor: "pointer",
                              fontSize: 11,
                              color: "#94A3B8",
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 4,
                              padding: "2px 4px",
                            }}
                          >
                            <Copy size={11} />
                            <span>Copy</span>
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}

                {/* Loading Wave Indicator */}
                {loading && (
                  <div
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 9,
                      padding: "10px 15px",
                      borderRadius: "14px",
                      background: "#FFFFFF",
                      border: "1px solid #E2E8F0",
                      width: "fit-content",
                      fontSize: 12.5,
                      color: "#64748B",
                      fontWeight: 600,
                      boxShadow: "0 2px 6px rgba(0,0,0,0.03)",
                    }}
                  >
                    <Sparkles size={16} color="#059669" />
                    <span>BizCore AI is analyzing {activeModule.toUpperCase()}...</span>
                  </div>
                )}

                {/* Error Banner with Direct System Settings CTA */}
                {errorDetails && (
                  <div
                    style={{
                      background: "#FEF2F2",
                      border: "1.5px solid #FCA5A5",
                      borderRadius: "14px",
                      padding: "14px",
                      fontSize: 12,
                      color: "#991B1B",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 6, fontWeight: 800, marginBottom: 4 }}>
                      <AlertCircle size={15} color="#DC2626" />
                      <span>AI Configuration Notice</span>
                    </div>
                    <div style={{ color: "#7F1D1D", lineHeight: 1.5 }}>
                      {errorDetails.advice}
                    </div>
                    <div style={{ marginTop: 10 }}>
                      <button
                        type="button"
                        onClick={openSystemSettings}
                        style={{
                          background: "#DC2626",
                          color: "#FFFFFF",
                          border: "none",
                          borderRadius: "8px",
                          padding: "6px 14px",
                          fontSize: 11.5,
                          fontWeight: 700,
                          cursor: "pointer",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 6,
                        }}
                      >
                        <Settings size={13} />
                        <span>Open AI Configuration</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* 5. Attractive Quick Action Cards (Shown in initial welcome state) */}
                {messages.length <= 1 && (
                  <div style={{ marginTop: 8 }}>
                    <div style={{
                      fontSize: 11.5,
                      fontWeight: 800,
                      color: "#64748B",
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                      marginBottom: 10,
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                    }}>
                      <Compass size={13} color="#7C3AED" />
                      <span>Quick Actions</span>
                    </div>

                    <div style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: 8,
                    }}>
                      {QUICK_ACTIONS.map((action) => {
                        const IconComponent = action.icon;
                        return (
                          <div
                            key={action.id}
                            onClick={() => handleSend(action.prompt)}
                            style={{
                              background: "#FFFFFF",
                              border: `1.5px solid ${action.border}`,
                              borderRadius: "12px",
                              padding: "11px 12px",
                              cursor: "pointer",
                              transition: "all 0.18s ease",
                              boxShadow: "0 2px 5px rgba(0,0,0,0.02)",
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.transform = "translateY(-2px)";
                              e.currentTarget.style.boxShadow = "0 6px 14px rgba(124,58,237,0.1)";
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.transform = "none";
                              e.currentTarget.style.boxShadow = "0 2px 5px rgba(0,0,0,0.02)";
                            }}
                          >
                            <div style={{
                              width: 28,
                              height: 28,
                              borderRadius: "8px",
                              background: action.bg,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              marginBottom: 6,
                            }}>
                              <IconComponent size={15} color={action.color} />
                            </div>
                            <div style={{ fontSize: 12.5, fontWeight: 750, color: "#1E293B" }}>
                              {action.title}
                            </div>
                            <div style={{ fontSize: 10.5, color: "#64748B", marginTop: 2, lineHeight: 1.35 }}>
                              {action.desc}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div ref={bottomRef} />
              </div>

              {/* 6. Dynamic Module-Aware Suggested Prompts */}
              {messages.length <= 2 && (
                <div
                  style={{
                    padding: "8px 14px",
                    background: "#FAFBFD",
                    borderTop: "1px solid #E8EDF5",
                    display: "flex",
                    flexDirection: "column",
                    gap: 5,
                  }}
                >
                  <div style={{ fontSize: 11, fontWeight: 750, color: "#94A3B8", textTransform: "uppercase" }}>
                    Suggested for {activeModule.toUpperCase()}
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    {(MODULE_PROMPTS[activeModule] || MODULE_PROMPTS.all).map((p, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => handleSend(p)}
                        style={{
                          background: "#FFFFFF",
                          border: "1px solid #E2E8F0",
                          borderRadius: "8px",
                          padding: "5px 10px",
                          fontSize: 11.5,
                          color: "#334155",
                          fontWeight: 600,
                          cursor: "pointer",
                          transition: "all 0.15s ease",
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.borderColor = "#7C3AED";
                          e.currentTarget.style.color = "#7C3AED";
                          e.currentTarget.style.background = "#F5F3FF";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.borderColor = "#E2E8F0";
                          e.currentTarget.style.color = "#334155";
                          e.currentTarget.style.background = "#FFFFFF";
                        }}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Attached File Preview Badge */}
              {attachedFile && (
                <div
                  style={{
                    padding: "6px 14px",
                    background: "#EFF6FF",
                    borderTop: "1px solid #BFDBFE",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    fontSize: 11.5,
                    color: "#1D4ED8",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <Paperclip size={13} />
                    <span style={{ fontWeight: 650 }}>{attachedFile.name}</span>
                    <span style={{ color: "#64748B" }}>({(attachedFile.size / 1024).toFixed(1)} KB)</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAttachedFile(null)}
                    style={{ background: "none", border: "none", cursor: "pointer", color: "#DC2626", fontWeight: 700 }}
                  >
                    ✕
                  </button>
                </div>
              )}

              {/* 7. Enhanced Chat Input with Attachment, Voice Input & Send Controls */}
              <div
                style={{
                  padding: "10px 14px",
                  background: "#FFFFFF",
                  borderTop: "1px solid #E2E8F0",
                  display: "flex",
                  gap: 8,
                  alignItems: "center",
                }}
              >
                {/* Hidden File Input */}
                <input
                  type="file"
                  ref={fileInputRef}
                  style={{ display: "none" }}
                  onChange={handleFileSelect}
                  accept=".pdf,.txt,.csv,.doc,.docx,image/*"
                />

                {/* Attachment Button */}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  title="Attach file (PDF, CSV, doc, image)"
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: "9px",
                    border: "1.5px solid #E2E8F0",
                    background: "#FAFBFD",
                    color: "#64748B",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    transition: "all 0.15s ease",
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.borderColor = "#7C3AED"; e.currentTarget.style.color = "#7C3AED"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.borderColor = "#E2E8F0"; e.currentTarget.style.color = "#64748B"; }}
                >
                  <Paperclip size={16} />
                </button>

                {/* Voice Input Button */}
                <button
                  type="button"
                  onClick={toggleVoiceInput}
                  title={isListening ? "Listening... click to stop" : "Voice input (Speech to text)"}
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: "9px",
                    border: isListening ? "1.5px solid #EF4444" : "1.5px solid #E2E8F0",
                    background: isListening ? "#FEF2F2" : "#FAFBFD",
                    color: isListening ? "#EF4444" : "#64748B",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    animation: isListening ? "micPulse 1.5s infinite" : "none",
                    transition: "all 0.15s ease",
                  }}
                  onMouseEnter={(e) => { if (!isListening) { e.currentTarget.style.borderColor = "#7C3AED"; e.currentTarget.style.color = "#7C3AED"; } }}
                  onMouseLeave={(e) => { if (!isListening) { e.currentTarget.style.borderColor = "#E2E8F0"; e.currentTarget.style.color = "#64748B"; } }}
                >
                  {isListening ? <MicOff size={16} /> : <Mic size={16} />}
                </button>

                {/* Text Input */}
                <input
                  ref={inputRef}
                  type="text"
                  placeholder={isListening ? "Listening to your voice..." : `Ask BizCore AI about ${activeModule.toUpperCase()}...`}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSend();
                    }
                  }}
                  style={{
                    flex: 1,
                    padding: "9px 13px",
                    borderRadius: "10px",
                    border: "1.5px solid #E2E8F0",
                    fontSize: 13,
                    outline: "none",
                    color: "#1E293B",
                    background: "#FAFBFD",
                    fontFamily: "inherit",
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = "#7C3AED";
                    e.target.style.background = "#FFFFFF";
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = "#E2E8F0";
                    e.target.style.background = "#FAFBFD";
                  }}
                />

                {/* Send Button */}
                <button
                  type="button"
                  onClick={() => handleSend()}
                  disabled={loading || (!input.trim() && !attachedFile)}
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: "10px",
                    border: "none",
                    background: (!input.trim() && !attachedFile) || loading
                      ? "#E2E8F0"
                      : "linear-gradient(135deg, #7C3AED 0%, #6366F1 100%)",
                    color: (!input.trim() && !attachedFile) || loading ? "#94A3B8" : "#FFFFFF",
                    cursor: (!input.trim() && !attachedFile) || loading ? "not-allowed" : "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    boxShadow: (!input.trim() && !attachedFile) || loading ? "none" : "0 4px 12px rgba(124,58,237,0.3)",
                    transition: "all 0.18s ease",
                  }}
                >
                  <Send size={16} />
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
}

// Keep export for backward compatibility
export const AskSureAiButton = AskSureAiFloatingBubble;
