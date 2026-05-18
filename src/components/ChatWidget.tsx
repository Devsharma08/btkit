import { Bot, Loader2, Maximize2, MessageCircle, Minimize2, Send, X } from "lucide-react";
import { memo, useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";

type Sender = "user" | "bot";

type ChatMessage = {
  id: string;
  message: string;
  sender: Sender;
  createdAt: string;
};

type ChatResponse = {
  success: boolean;
  usedFallback?: boolean;
  userMessage: ChatMessage;
  botMessage: ChatMessage;
};

const starterPrompts = [
  "What are the B.Tech seats?",
  "Tell me MCA eligibility",
  "What is the B.Tech fee?",
  "Admission contacts",
];

function parseSseEvent(rawEvent: string) {
  const event = rawEvent
    .split("\n")
    .find((line) => line.startsWith("event: "))
    ?.replace("event: ", "")
    .trim();
  const data = rawEvent
    .split("\n")
    .filter((line) => line.startsWith("data: "))
    .map((line) => line.replace("data: ", ""))
    .join("\n");

  if (!event || !data) return null;

  try {
    return { event, data: JSON.parse(data) as Record<string, unknown> };
  } catch {
    return null;
  }
}

function isMarkdownTable(lines: string[], index: number) {
  return (
    lines[index]?.trim().startsWith("|") &&
    lines[index + 1]?.trim().startsWith("|") &&
    /^\|\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?$/.test(lines[index + 1].trim())
  );
}

function parseTable(lines: string[], startIndex: number) {
  const tableLines: string[] = [];
  let index = startIndex;

  while (index < lines.length && lines[index].trim().startsWith("|")) {
    tableLines.push(lines[index]);
    index += 1;
  }

  const rows = tableLines
    .filter((_, rowIndex) => rowIndex !== 1)
    .map((line) =>
      line
        .trim()
        .replace(/^\|/, "")
        .replace(/\|$/, "")
        .split("|")
        .map((cell) => cell.trim()),
    );

  return { rows, nextIndex: index };
}

const MessageContent = memo(function MessageContent({ text }: { text: string }) {
  const lines = text.split("\n");
  const content = [];

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    const trimmed = line.trim();

    if (!trimmed) continue;

    if (isMarkdownTable(lines, index)) {
      const { rows, nextIndex } = parseTable(lines, index);
      const [headers, ...bodyRows] = rows;

      content.push(
        <div className="message-table-wrap" key={`table-${index}`}>
          <table className="message-table">
            <thead>
              <tr>
                {headers.map((header) => (
                  <th key={header}>{header}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {bodyRows.map((row, rowIndex) => (
                <tr key={`${row.join("-")}-${rowIndex}`}>
                  {row.map((cell, cellIndex) => (
                    <td key={`${cell}-${cellIndex}`}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      );
      index = nextIndex - 1;
      continue;
    }

    if (trimmed.startsWith("### ")) {
      content.push(<h4 key={`heading-${index}`}>{trimmed.replace(/^###\s+/, "")}</h4>);
      continue;
    }

    if (/^[-*]\s+/.test(trimmed)) {
      const items = [];
      let listIndex = index;

      while (listIndex < lines.length && /^[-*]\s+/.test(lines[listIndex].trim())) {
        items.push(lines[listIndex].trim().replace(/^[-*]\s+/, ""));
        listIndex += 1;
      }

      content.push(
        <ul key={`list-${index}`}>
          {items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>,
      );
      index = listIndex - 1;
      continue;
    }

    content.push(<p key={`paragraph-${index}`}>{line}</p>);
  }

  return <div className="message-content">{content}</div>;
});

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [isMaximized, setIsMaximized] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const messagesRef = useRef<HTMLDivElement | null>(null);
  const hasActiveStream = messages.some(
    (message) => message.sender === "bot" && message.id.startsWith("stream-"),
  );

  useEffect(() => {
    const controller = new AbortController();

    fetch("/api/messages", { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : []))
      .then((data: ChatMessage[]) => setMessages(data))
      .catch((err) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setMessages([]);
      });

    return () => controller.abort();
  }, []);

  useEffect(() => {
    messagesRef.current?.scrollTo({
      top: messagesRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, loading]);

  const sendJsonMessage = async (trimmed: string, optimisticMessage: ChatMessage) => {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: trimmed }),
    });

    const data = (await response.json()) as ChatResponse | { error?: string };

    if (!response.ok || !("botMessage" in data)) {
      const message = "error" in data && data.error ? data.error : "Unable to get a reply right now.";
      throw new Error(message);
    }

    setMessages((current) => [
      ...current.filter((message) => message.id !== optimisticMessage.id),
      data.userMessage,
      data.botMessage,
    ]);
  };

  const sendStreamingMessage = async (trimmed: string, optimisticMessage: ChatMessage) => {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: {
        Accept: "text/event-stream",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ message: trimmed, stream: true }),
    });

    if (!response.ok || !response.body) {
      await sendJsonMessage(trimmed, optimisticMessage);
      return;
    }

    const botMessageId = `stream-${Date.now()}`;
    const streamingBotMessage: ChatMessage = {
      id: botMessageId,
      message: "",
      sender: "bot",
      createdAt: new Date().toISOString(),
    };

    setMessages((current) => [...current, streamingBotMessage]);

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    let receivedFirstToken = false;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const events = buffer.split("\n\n");
      buffer = events.pop() || "";

      for (const rawEvent of events) {
        const parsed = parseSseEvent(rawEvent);
        if (!parsed) continue;

        if (parsed.event === "meta" && parsed.data.userMessage) {
          const userMessage = parsed.data.userMessage as ChatMessage;
          setMessages((current) =>
            current.map((message) => (message.id === optimisticMessage.id ? userMessage : message)),
          );
        }

        if (parsed.event === "token" && typeof parsed.data.text === "string") {
          const tokenText = parsed.data.text;
          setMessages((current) =>
            current.map((message) =>
              message.id === botMessageId
                ? { ...message, message: receivedFirstToken ? `${message.message}${tokenText}` : tokenText }
                : message,
            ),
          );
          receivedFirstToken = true;
        }

        if (parsed.event === "done" && parsed.data.botMessage) {
          const botMessage = parsed.data.botMessage as ChatMessage;
          setMessages((current) =>
            current.map((message) => (message.id === botMessageId ? botMessage : message)),
          );
        }
      }
    }

    if (buffer.trim()) {
      const parsed = parseSseEvent(buffer);
      if (parsed?.event === "done" && parsed.data.botMessage) {
        const botMessage = parsed.data.botMessage as ChatMessage;
        setMessages((current) =>
          current.map((message) => (message.id === botMessageId ? botMessage : message)),
        );
      }
    }
  };

  const sendMessage = async (messageText: string) => {
    const trimmed = messageText.trim();
    if (!trimmed || loading) return;

    setInput("");
    setError("");
    setLoading(true);

    const optimisticMessage: ChatMessage = {
      id: `local-${Date.now()}`,
      message: trimmed,
      sender: "user",
      createdAt: new Date().toISOString(),
    };

    setMessages((current) => [...current, optimisticMessage]);

    try {
      await sendStreamingMessage(trimmed, optimisticMessage);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to get a reply right now.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void sendMessage(input);
  };

  return (
    <section id="chatbot" className={`chat-shell ${open ? "open" : "closed"} ${isMaximized ? "maximized" : ""}`}>
      {open ? (
        <div className="chat-panel" aria-label="BTKIT chatbot">
          <div className="chat-header">
            <span className="chat-brand">
              <Bot size={22} aria-hidden="true" />
              <span>
                <strong>BTKIT Chatbot</strong>
                <small>By Dev Sharma · CSE third year</small>
              </span>
            </span>
            <div className="chat-actions">
              <button
                className="icon-button"
                onClick={() => setIsMaximized(!isMaximized)}
                type="button"
                aria-label={isMaximized ? "Minimize chatbot" : "Maximize chatbot"}
              >
                {isMaximized ? <Minimize2 size={16} aria-hidden="true" /> : <Maximize2 size={16} aria-hidden="true" />}
              </button>
              <button
                className="icon-button"
                onClick={() => {
                  setOpen(false);
                  setIsMaximized(false);
                }}
                type="button"
                aria-label="Close chatbot"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="chat-messages" ref={messagesRef}>
            {messages.length === 0 ? (
              <div className="empty-chat">
                <Bot size={32} aria-hidden="true" />
                <p>Ask about BTKIT admissions, fees, eligibility, seats, hostels, or contacts.</p>
              </div>
            ) : (
              messages.map((message) => (
                <article className={`message ${message.sender}`} key={message.id}>
                  <MessageContent text={message.message} />
                </article>
              ))
            )}
            {loading && !hasActiveStream ? (
              <article className="message bot typing">
                <Loader2 size={16} aria-hidden="true" />
                Thinking
              </article>
            ) : null}
          </div>

          <div className="prompt-row" aria-label="Starter prompts">
            {starterPrompts.map((prompt) => (
              <button key={prompt} type="button" onClick={() => void sendMessage(prompt)}>
                {prompt}
              </button>
            ))}
          </div>

          {error ? <p className="chat-error">{error}</p> : null}

          <form className="chat-form" onSubmit={handleSubmit}>
            <input
              aria-label="Message"
              onChange={(event) => setInput(event.target.value)}
              placeholder="Ask about admissions..."
              type="text"
              value={input}
            />
            <button className="send-button" disabled={loading || !input.trim()} type="submit">
              {loading ? <Loader2 size={18} aria-hidden="true" /> : <Send size={18} aria-hidden="true" />}
              <span>Send</span>
            </button>
          </form>
        </div>
      ) : (
        <button
          className="chat-fab"
          onClick={() => setOpen(true)}
          type="button"
          aria-label="Open BTKIT chatbot"
        >
          <MessageCircle size={24} aria-hidden="true" />
        </button>
      )}
    </section>
  );
}
