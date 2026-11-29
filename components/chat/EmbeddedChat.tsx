"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { getVisitorFingerprint } from "@/lib/chat/fingerprint";

interface ToolEvent {
  id: string;
  name: string;
  status: "calling" | "completed";
  args?: Record<string, unknown>;
  summary?: string;
}

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  model?: string;
  isFallback?: boolean;
  toolEvents?: ToolEvent[];
}

interface EmbeddedChatProps {
  isOpen?: boolean;
  onOpen?: () => void;
  onClose?: () => void;
}

const STARTER_PROMPTS = [
  "What is Gyanendra working on?",
  "Why hire him as AI Engineer?",
  "Tell me about his DCC Tech Lead role",
  "What hackathons has he won?",
  "How can I reach him?",
];

const ERROR_MESSAGE =
  "API limits reached for Groq or AI bot is having some issues with LLM API.";

function formatToolSummary(toolName: string, result: unknown): string {
  if (!result || typeof result !== "object") return "Data retrieved successfully";

  switch (toolName) {
    case "getPersonalInfo":
      return "Retrieved bio, location, Hermes AI agent & self-hosted Linux server specs";
    case "getEducation":
      return "Retrieved education records from Bennett University & high school";
    case "getSkills": {
      const res = result as { totalSkillsCount?: number; category?: string };
      return `Loaded ${res.totalSkillsCount || "all"} skills (${res.category || "Full Stack, AI/ML & DevOps"})`;
    }
    case "getWorkExperience": {
      const res = result as { totalRoles?: number };
      return `Loaded ${res.totalRoles || 2} roles: Hypotenuse Analytics & DCC Tech Lead`;
    }
    case "getProjects": {
      const res = result as { totalProjects?: number };
      return `Retrieved ${res.totalProjects || 5} verified projects and architectures`;
    }
    case "getClubsAndLeadership": {
      return `Retrieved leadership history at DCC and ACM Student Chapter`;
    }
    case "getAchievements": {
      const res = result as { totalAchievements?: number };
      return `Retrieved ${res.totalAchievements || 6} hackathon awards and technical honors`;
    }
    case "getContactInfo":
      return "Retrieved contact endpoints, email, phone & verified social links";
    default:
      return "Portfolio database query completed";
  }
}

// Lightweight Markdown Formatter
function FormattedMessage({ content }: { content: string }) {
  const lines = content.split("\n");

  return (
    <div className="space-y-2.5 text-[13.5px] sm:text-[14px] font-mono leading-[1.7] text-foreground/85">
      {lines.map((line, idx) => {
        const trimmed = line.trim();

        if (!trimmed) {
          return <div key={idx} className="h-1" />;
        }

        if (trimmed.startsWith("###") || trimmed.startsWith("##")) {
          const headingText = trimmed.replace(/^#+\s*/, "");
          return (
            <h4
              key={idx}
              className="font-bold text-foreground pt-1.5 text-[14px] tracking-tight"
            >
              {renderInlineStyles(headingText)}
            </h4>
          );
        }

        if (/^[-*•]\s+/.test(trimmed)) {
          const itemText = trimmed.replace(/^[-*•]\s+/, "");
          return (
            <div key={idx} className="flex items-start gap-2.5 pl-1">
              <span className="w-1.5 h-1.5 rounded-full bg-accent/80 shrink-0 mt-[9px]" />
              <span className="flex-1 min-w-0 break-words leading-[1.65]">
                {renderInlineStyles(itemText)}
              </span>
            </div>
          );
        }

        const numMatch = trimmed.match(/^(\d+)\.\s+(.*)/);
        if (numMatch) {
          return (
            <div key={idx} className="flex items-start gap-2.5 pl-1">
              <span className="text-accent font-bold select-none text-xs mt-[2px] shrink-0">
                {numMatch[1]}.
              </span>
              <span className="flex-1 min-w-0 break-words leading-[1.65]">
                {renderInlineStyles(numMatch[2])}
              </span>
            </div>
          );
        }

        return (
          <p key={idx} className="break-words leading-[1.7]">
            {renderInlineStyles(line)}
          </p>
        );
      })}
    </div>
  );
}

function renderInlineStyles(text: string): React.ReactNode[] {
  const regex = /(\*\*.*?\*\*|`.*?`|\[\s*.*?\s*\]\(.*?\)|https?:\/\/[^\s)]+)/g;
  const parts = text.split(regex);

  return parts.map((part, i) => {
    if (!part) return null;

    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={i} className="font-bold text-foreground">
          {part.slice(2, -2)}
        </strong>
      );
    }

    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={i}
          className="bg-foreground/10 px-1 py-0.5 rounded text-accent font-mono text-[11px]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }

    const linkMatch = part.match(/^\[\s*(.*?)\s*\]\((.*?)\)$/);
    if (linkMatch) {
      const label = linkMatch[1];
      const href = linkMatch[2].trim();
      const isEmail = href.startsWith("mailto:");
      const isTel = href.startsWith("tel:");

      return (
        <a
          key={i}
          href={href}
          target={isEmail || isTel ? undefined : "_blank"}
          rel={isEmail || isTel ? undefined : "noopener noreferrer"}
          className="text-accent underline underline-offset-3 decoration-accent/40 hover:decoration-accent transition-colors font-semibold break-all"
        >
          {label} {!isEmail && !isTel && "↗"}
        </a>
      );
    }

    if (/^https?:\/\//.test(part)) {
      return (
        <a
          key={i}
          href={part}
          target="_blank"
          rel="noopener noreferrer"
          className="text-accent underline underline-offset-3 decoration-accent/40 hover:decoration-accent transition-colors font-semibold break-all"
        >
          {part} ↗
        </a>
      );
    }

    return part;
  });
}

export default function EmbeddedChat({ isOpen = false, onOpen, onClose }: EmbeddedChatProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [activeModel, setActiveModel] = useState<string>("Llama 3.3 70B");
  const [isFallbackActive, setIsFallbackActive] = useState<boolean>(false);
  const [activeSseStatus, setActiveSseStatus] = useState<string | null>(null);
  const [activeToolRunning, setActiveToolRunning] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [expandedTools, setExpandedTools] = useState<Record<string, boolean>>({});

  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const visitorIdRef = useRef<string>("");

  useEffect(() => {
    getVisitorFingerprint().then((id) => {
      visitorIdRef.current = id;
    });
  }, []);

  const scrollToBottom = useCallback(() => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
      // Focus input when panel opens
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [isOpen, messages, isLoading, activeToolRunning, scrollToBottom]);

  // Lock body scroll when panel is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const toggleToolExpanded = (msgId: string) => {
    setExpandedTools((prev) => ({
      ...prev,
      [msgId]: !prev[msgId],
    }));
  };

  const sendMessage = useCallback(
    async (messageText: string) => {
      const textToSend = messageText.trim();
      if (!textToSend || isLoading) return;

      setErrorMessage(null);
      const userMsgId = `user-${Date.now()}`;
      const userMsg: Message = {
        id: userMsgId,
        role: "user",
        content: textToSend,
        timestamp: "Just now",
      };

      const newMessages = [...messages, userMsg];
      setMessages(newMessages);
      setInput("");
      setIsLoading(true);
      setActiveSseStatus("Connecting to model pipeline...");
      setActiveToolRunning(null);

      const assistantMsgId = `assistant-${Date.now()}`;
      let assistantText = "";
      const toolEventsAccumulator: ToolEvent[] = [];
      let currentModel = activeModel;
      let currentIsFallback = isFallbackActive;

      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      const controller = new AbortController();
      abortControllerRef.current = controller;

      try {
        let visitorId = visitorIdRef.current;
        if (!visitorId) {
          visitorId = await getVisitorFingerprint();
          visitorIdRef.current = visitorId;
        }

        setMessages((prev) => [
          ...prev,
          {
            id: assistantMsgId,
            role: "assistant",
            content: "",
            timestamp: "Just now",
            model: currentModel,
            isFallback: currentIsFallback,
            toolEvents: [],
          },
        ]);

        const res = await fetch("/api/chat", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-visitor-id": visitorId,
          },
          body: JSON.stringify({
            messages: newMessages.map((m) => ({
              role: m.role,
              content: m.content,
            })),
            visitorId,
          }),
          signal: controller.signal,
        });

        if (!res.ok) {
          const errJson = (await res.json().catch(() => null)) as {
            error?: string;
            message?: string;
          } | null;
          const errMsg =
            errJson?.error ||
            errJson?.message ||
            (res.status === 429
              ? "hire me for higher limits"
              : res.status === 403
              ? "Forbidden: cross-origin or unauthorized request."
              : ERROR_MESSAGE);
          throw new Error(errMsg);
        }

        if (!res.body) {
          throw new Error("No response body received");
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n\n");
          buffer = lines.pop() || "";

          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed.startsWith("data:")) continue;

            const jsonStr = trimmed.replace(/^data:\s*/, "");
            if (!jsonStr) continue;

            try {
              const event = JSON.parse(jsonStr);

              switch (event.type) {
                case "model": {
                  currentModel = event.label || "Qwen 3.8 27B";
                  currentIsFallback = Boolean(event.isFallback);
                  setActiveModel(currentModel);
                  setIsFallbackActive(currentIsFallback);
                  setActiveSseStatus(
                    currentIsFallback
                      ? `Failover active: ${currentModel}`
                      : `Active model: ${currentModel}`
                  );
                  break;
                }

                case "fallback-notice": {
                  setActiveSseStatus(
                    `Failover: ${event.failedModel} -> ${event.nextModel}`
                  );
                  break;
                }

                case "tool-call": {
                  setActiveToolRunning(event.toolName);
                  setActiveSseStatus(`Calling tool: ${event.toolName}()`);
                  toolEventsAccumulator.push({
                    id: event.toolCallId || `tool-${Date.now()}`,
                    name: event.toolName,
                    status: "calling",
                    args: event.args,
                  });
                  break;
                }

                case "tool-result": {
                  setActiveToolRunning(null);
                  setActiveSseStatus(`Tool complete: ${event.toolName}`);
                  const existingIdx = toolEventsAccumulator.findIndex(
                    (t) => t.id === event.toolCallId || t.name === event.toolName
                  );
                  const summary = formatToolSummary(event.toolName, event.result);
                  if (existingIdx !== -1) {
                    toolEventsAccumulator[existingIdx].status = "completed";
                    toolEventsAccumulator[existingIdx].summary = summary;
                  } else {
                    toolEventsAccumulator.push({
                      id: event.toolCallId || `tool-${Date.now()}`,
                      name: event.toolName,
                      status: "completed",
                      summary,
                    });
                  }
                  break;
                }

                case "text-delta": {
                  assistantText += event.text;
                  setActiveSseStatus(null);
                  break;
                }

                case "finish": {
                  setActiveSseStatus(null);
                  setActiveToolRunning(null);
                  break;
                }

                case "error": {
                  throw new Error(event.message || ERROR_MESSAGE);
                }
              }

              setMessages((prev) =>
                prev.map((msg) =>
                  msg.id === assistantMsgId
                    ? {
                        ...msg,
                        content: assistantText,
                        model: currentModel,
                        isFallback: currentIsFallback,
                        toolEvents: [...toolEventsAccumulator],
                      }
                    : msg
                )
              );
            } catch (jsonErr) {
              if ((jsonErr as Error)?.message?.includes("hire me")) {
                throw jsonErr;
              }
            }
          }
        }

        if (!assistantText && toolEventsAccumulator.length === 0) {
          // Graceful fallback: inject a helpful inline message instead of a red error banner
          const fallbackText =
            "I wasn't able to generate a response for that — the query may be outside my scope or the model hit a content boundary.\n\n" +
            "I'm wired up to **8 portfolio data sources** covering everything about Gyanendra. " +
            "Try rephrasing your question or ask about his skills, projects, experience, or how to reach him.";

          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === assistantMsgId
                ? { ...msg, content: fallbackText, model: currentModel }
                : msg
            )
          );
          return;
        }
      } catch (err: unknown) {
        const errObj = err as { name?: string; message?: string };
        if (errObj?.name === "AbortError") return;

        console.error("Chat Agent Error:", err);
        setErrorMessage(errObj?.message || ERROR_MESSAGE);
        setMessages((prev) =>
          prev.filter((m) => m.id !== assistantMsgId || m.content.length > 0)
        );
      } finally {
        setIsLoading(false);
        setActiveToolRunning(null);
        setActiveSseStatus(null);
        abortControllerRef.current = null;
      }
    },
    [activeModel, isFallbackActive, isLoading, messages]
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  const handleClearChat = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    setMessages([]);
    setErrorMessage(null);
    setIsLoading(false);
    setActiveToolRunning(null);
    setActiveSseStatus(null);
  };

  return (
    <>
      {/* Backdrop overlay */}
      <div
        className={`fixed inset-0 z-[998] bg-black/25 backdrop-blur-[2px] transition-opacity duration-300 ${
          isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Bottom-Right Floating INTJ Avatar Launcher (when chat is closed) */}
      <button
        type="button"
        onClick={onOpen}
        aria-label="Open AI Chat"
        className={`fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-[997] group flex flex-col items-end gap-1.5 cursor-pointer transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
          isOpen
            ? "opacity-0 scale-75 translate-y-4 pointer-events-none"
            : "opacity-100 scale-100 translate-y-0 pointer-events-auto"
        }`}
      >
        <span className="opacity-0 group-hover:opacity-100 translate-y-1 group-hover:translate-y-0 transition-all duration-200 px-2.5 py-1 rounded-full bg-foreground text-background text-[10px] font-mono font-bold uppercase tracking-wider shadow-md">
          Ask AI · INTJ
        </span>
        <div className="relative w-16 h-18 sm:w-20 sm:h-22 animate-[intjFloat_3.4s_ease-in-out_infinite] group-hover:scale-110 group-hover:-rotate-3 transition-transform duration-300 drop-shadow-[0_10px_20px_rgba(0,0,0,0.18)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/intj-avatar.png"
            alt="INTJ AI Assistant"
            className="w-full h-full object-contain select-none"
          />
          <span className="absolute top-1 right-1 w-2.5 h-2.5 rounded-full bg-accent ring-2 ring-background animate-pulse" />
        </div>
      </button>

      {/* Floating Rounded Chat Window Wrapper (overflow-visible so avatar can hang from top-left) */}
      <div
        id="agent-chat"
        role="dialog"
        aria-modal="true"
        aria-label="AI Chat with Gyanendra"
        className={`fixed inset-x-3 bottom-3 sm:inset-x-auto sm:bottom-6 sm:right-6 z-[999] sm:w-[440px] md:w-[480px] h-[85dvh] sm:h-[min(82vh,680px)] transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] origin-bottom-right font-mono ${
          isOpen
            ? "opacity-100 scale-100 translate-y-0 pointer-events-auto"
            : "opacity-0 scale-90 translate-y-6 pointer-events-none"
        }`}
      >
        {/* Hanging INTJ Avatar perched on the Top-Left Corner of the Open Chat Window */}
        <button
          type="button"
          onClick={onClose}
          title="Minimize chat"
          aria-label="Minimize chat"
          className={`absolute -top-8 -left-3 sm:-top-11 sm:-left-7 z-20 w-16 h-18 sm:w-20 sm:h-22 cursor-pointer transition-all duration-500 delay-100 ease-[cubic-bezier(0.34,1.56,0.64,1)] origin-top animate-[intjHang_4.2s_ease-in-out_infinite] hover:scale-105 drop-shadow-[0_12px_20px_rgba(0,0,0,0.2)] ${
            isOpen ? "opacity-100 scale-100" : "opacity-0 scale-50"
          }`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/intj-avatar.png"
            alt="INTJ AI Assistant Hanging"
            className="w-full h-full object-contain select-none"
          />
        </button>

        {/* Inner Rounded Chat Card */}
        <div className="w-full h-full flex flex-col bg-[#FAF9F6] border border-[#E2E0DA] rounded-3xl shadow-[0_24px_64px_rgba(0,0,0,0.14)] overflow-hidden">
          {/* ── MINIMAL TOP BAR ── */}
          <div className="flex items-center justify-between pl-12 sm:pl-14 pr-4 py-3 border-b border-[#ECEAE4] bg-[#FAF9F6]/90 backdrop-blur-md shrink-0">
          {/* New / Clear session button */}
          <button
            onClick={handleClearChat}
            title="New conversation"
            className="w-8 h-8 rounded-lg border border-[#E7E5E0] bg-white hover:border-foreground/30 flex items-center justify-center text-foreground/70 hover:text-foreground transition-colors cursor-pointer"
            aria-label="New conversation"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 5v14" /><path d="M5 12h14" />
            </svg>
          </button>

          {/* Center Pill */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F1F0EC] border border-[#E7E5E0] text-xs text-foreground/80">
            <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
            <span className="font-semibold text-foreground">Gyanendra AI</span>
            <span className="text-muted">·</span>
            <span className="text-muted text-[11px]">{activeModel}{isFallbackActive ? " (Failover)" : ""}</span>
          </div>

          {/* Close button */}
          <button
            onClick={onClose}
            title="Close chat"
            className="w-8 h-8 rounded-lg border border-[#E7E5E0] bg-white hover:border-foreground/30 flex items-center justify-center text-foreground/70 hover:text-foreground transition-colors cursor-pointer"
            aria-label="Close chat"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 6 6 18" /><path d="m6 6 12 12" />
            </svg>
          </button>
        </div>

        {/* ── MESSAGE THREAD / CENTERED WELCOME STATE ── */}
        <div
          ref={messagesContainerRef}
          data-lenis-prevent="true"
          onWheel={(e) => e.stopPropagation()}
          onTouchMove={(e) => e.stopPropagation()}
          className="flex-1 overflow-y-auto px-5 sm:px-6 py-4 space-y-6 overscroll-contain flex flex-col"
          style={{
            scrollbarWidth: "thin",
            scrollbarColor: "#D6D3CD transparent",
          }}
        >
          {messages.length === 0 ? (
            /* Centered Minimal Welcome State (matching reference) */
            <div className="my-auto flex flex-col items-center text-center gap-4 py-4">
              {/* Minimalist Geometric Mark */}
              <div className="w-9 h-9 flex items-center justify-center text-foreground">
                <svg width="28" height="28" viewBox="0 0 32 32" fill="currentColor">
                  <path d="M8 6h6v12h10v6H8V6z" />
                  <path d="M18 6h8v6h-8V6z" opacity="0.75" />
                </svg>
              </div>

              <div className="space-y-1.5">
                <h3 className="font-serif text-xl sm:text-2xl tracking-tight text-foreground">
                  Ask about Gyanendra.
                </h3>
                <p className="text-[11px] sm:text-xs text-muted max-w-xs mx-auto leading-relaxed">
                  Explore his AI engineering work, full-stack architecture, hackathon wins, or availability.
                </p>
              </div>

              {/* Clean Starter Prompt Pills */}
              <div className="flex flex-wrap items-center justify-center gap-1.5 max-w-sm pt-1">
                {STARTER_PROMPTS.map((prompt, i) => (
                  <button
                    key={i}
                    onClick={() => sendMessage(prompt)}
                    disabled={isLoading}
                    className="px-3 py-1.5 rounded-xl border border-[#E7E5E0] bg-white hover:border-accent hover:text-accent transition-colors text-foreground/80 cursor-pointer text-[11px] disabled:opacity-40 shadow-[0_1px_2px_rgba(0,0,0,0.02)]"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"}`}
              >
                {/* Tool events */}
                {msg.role === "assistant" && msg.toolEvents && msg.toolEvents.length > 0 && (
                  <div className="mb-2">
                    <button
                      onClick={() => toggleToolExpanded(msg.id)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[#E7E5E0] bg-white hover:border-accent/60 text-[11px] text-muted hover:text-foreground transition-colors cursor-pointer"
                    >
                      <span className="text-accent font-bold">⚙</span>
                      <span>Checked {msg.toolEvents.length} portfolio source{msg.toolEvents.length > 1 ? "s" : ""}</span>
                      <span className="text-[10px] text-muted">{expandedTools[msg.id] ? "▲" : "▼"}</span>
                    </button>

                    {expandedTools[msg.id] && (
                      <div className="mt-1.5 p-2.5 rounded-xl border border-[#E7E5E0] bg-white space-y-1.5 text-xs max-w-full">
                        <div className="text-[10px] text-muted uppercase font-bold tracking-wider border-b border-[#E7E5E0] pb-1 flex justify-between gap-4">
                          <span>PORTFOLIO TOOL TRACE</span>
                          <span className="text-accent">{msg.model || activeModel}</span>
                        </div>
                        {msg.toolEvents.map((toolEv) => (
                          <div key={toolEv.id} className="flex items-start gap-1.5 leading-relaxed">
                            <span className="text-accent font-bold mt-0.5">✓</span>
                            <div>
                              <span className="font-semibold text-foreground">{toolEv.name}()</span>
                              {toolEv.summary && (
                                <p className="text-muted text-[10px] mt-0.5">{toolEv.summary}</p>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Message content */}
                {msg.role === "user" ? (
                  <div className="max-w-[85%] bg-[#ECEBE6] text-foreground rounded-2xl rounded-br-sm px-4 py-2.5">
                    <p className="text-[14px] text-foreground font-mono leading-relaxed whitespace-pre-wrap">
                      {msg.content}
                    </p>
                  </div>
                ) : (
                  <div className="max-w-full">
                    <FormattedMessage content={msg.content} />
                  </div>
                )}

                {/* Assistant actions */}
                {msg.role === "assistant" && msg.content && (
                  <div className="flex items-center gap-2 pt-1.5 text-muted">
                    <button
                      onClick={() => copyToClipboard(msg.content, msg.id)}
                      className="hover:text-foreground transition-colors cursor-pointer p-0.5 rounded"
                      title="Copy response"
                    >
                      {copiedId === msg.id ? (
                        <span className="text-accent text-[11px] font-bold">✓ Copied</span>
                      ) : (
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                        </svg>
                      )}
                    </button>
                  </div>
                )}
              </div>
            ))
          )}

          {/* Active tool running */}
          {isLoading && activeToolRunning && (
            <div className="flex items-center gap-2 text-xs text-muted">
              <span className="text-accent animate-spin">⚙</span>
              <span>Reading {activeToolRunning}()...</span>
            </div>
          )}

          {/* SSE Status */}
          {isLoading && !activeToolRunning && (
            <div className="flex items-center gap-2 text-xs text-muted">
              <span>{activeSseStatus || "Thinking..."}</span>
              <span className="flex space-x-0.5">
                <span className="w-1 h-1 bg-accent rounded-full animate-bounce" />
                <span className="w-1 h-1 bg-accent rounded-full animate-bounce [animation-delay:0.15s]" />
                <span className="w-1 h-1 bg-accent rounded-full animate-bounce [animation-delay:0.3s]" />
              </span>
            </div>
          )}

          {/* Error Notice */}
          {errorMessage && (
            <div className="p-3 rounded-xl border border-accent/40 bg-accent/5 text-xs space-y-1.5">
              <div className="flex items-center justify-between font-bold text-accent">
                <span>SYSTEM NOTICE</span>
                <span className="text-[10px] text-muted">HTTP 429</span>
              </div>
              <p className="font-semibold text-accent">{errorMessage}</p>
              {errorMessage.toLowerCase().includes("hire me") && (
                <div className="pt-1 flex items-center gap-2">
                  <a
                    href="#contact"
                    onClick={onClose}
                    className="px-2.5 py-1 rounded bg-accent text-white font-bold text-[10px] hover:opacity-90 transition-opacity"
                  >
                    Contact Gyanendra →
                  </a>
                </div>
              )}
            </div>
          )}
        </div>

        {/* ── ELEVATED COMPOSER CARD (matching reference) ── */}
        <div className="px-4 pb-4 pt-2 shrink-0">
          <div className="rounded-2xl border border-[#E7E5E0] bg-white shadow-[0_2px_10px_rgba(0,0,0,0.03)] focus-within:border-foreground/30 transition-all p-3 space-y-3">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="How can I help you today?"
              rows={1}
              disabled={isLoading}
              className="w-full max-h-28 bg-transparent resize-none text-[14px] text-foreground placeholder:text-muted/70 focus:outline-none leading-relaxed px-1 font-mono"
            />

            <div className="flex items-center justify-between pt-0.5">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleClearChat}
                  title="Reset chat"
                  className="w-7 h-7 rounded-full border border-[#E7E5E0] hover:border-foreground/30 flex items-center justify-center text-muted hover:text-foreground transition-colors cursor-pointer"
                  aria-label="Reset chat"
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 5v14" /><path d="M5 12h14" />
                  </svg>
                </button>
                <span className="text-[11px] text-muted font-mono">
                  {activeModel}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                {isLoading ? (
                  <button
                    onClick={() => abortControllerRef.current?.abort()}
                    className="px-3 py-1.5 rounded-full bg-foreground text-background text-xs font-bold transition-opacity hover:opacity-85 cursor-pointer"
                  >
                    Stop
                  </button>
                ) : (
                  <button
                    onClick={() => sendMessage(input)}
                    disabled={!input.trim()}
                    className="w-8 h-8 rounded-full bg-foreground text-background hover:bg-accent flex items-center justify-center disabled:opacity-30 transition-colors cursor-pointer disabled:cursor-not-allowed"
                    aria-label="Send message"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 19V5" /><path d="m5 12 7-7 7 7" />
                    </svg>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
        </div>
      </div>
    </>
  );
}
