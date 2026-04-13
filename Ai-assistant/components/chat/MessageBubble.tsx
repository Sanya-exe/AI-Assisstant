import ReactMarkdown from "react-markdown";
import { Message } from "@/hooks/useMessages";
import { StepIndicator } from "./StepIndicator";

interface Props {
  message: Message;
  userName?: string;
}

export function MessageBubble({ message, userName }: Props) {
  const isUser = message.role === "user";

  return (
    <div
      className={`flex gap-3 ${isUser ? "flex-row-reverse" : "flex-row"}`}
      data-testid="message-bubble"
      data-role={message.role}
    >
      {/* Avatar */}
      <div
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ${
          isUser ? "bg-blue-500" : "bg-purple-600"
        }`}
      >
        {isUser ? (userName?.[0]?.toUpperCase() ?? "U") : "AI"}
      </div>

      <div className={`flex max-w-[75%] flex-col gap-1 ${isUser ? "items-end" : "items-start"}`}>
        {/* Steps (only for assistant) */}
        {!isUser && message.steps.length > 0 && (
          <StepIndicator steps={message.steps} completed={true} />
        )}

        {/* Bubble */}
        <div
          className={`rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
            isUser
              ? "rounded-tr-sm bg-blue-600 text-white"
              : "rounded-tl-sm bg-white text-gray-800 shadow-sm ring-1 ring-gray-100"
          }`}
        >
          {isUser ? (
            <p className="whitespace-pre-wrap">{message.content}</p>
          ) : (
            <ReactMarkdown
              components={{
                p: ({ children }) => <p className="mb-1 last:mb-0">{children}</p>,
                strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
                em: ({ children }) => <em className="italic">{children}</em>,
                ul: ({ children }) => <ul className="ml-4 list-disc mb-1">{children}</ul>,
                ol: ({ children }) => <ol className="ml-4 list-decimal mb-1">{children}</ol>,
                li: ({ children }) => <li className="mb-0.5">{children}</li>,
                code: ({ children }) => <code className="bg-gray-100 rounded px-1 text-xs font-mono">{children}</code>,
              }}
            >
              {message.content}
            </ReactMarkdown>
          )}
        </div>

        <span className="text-xs text-gray-400">
          {new Date(message.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
        </span>
      </div>
    </div>
  );
}
