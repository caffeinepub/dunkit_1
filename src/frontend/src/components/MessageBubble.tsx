import { Pause, Play, Volume2 } from "lucide-react";
import { useState } from "react";
import type { Message } from "../storage";

const WAVEFORM_HEIGHTS = [
  6, 10, 8, 14, 7, 12, 5, 11, 9, 13, 6, 10, 8, 15, 7, 12, 5, 10, 8, 6,
];

interface Props {
  message: Message & { decryptedContent: string };
  isSent: boolean;
  index: number;
}

function formatTime(timestamp: number) {
  return new Date(timestamp).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDate(timestamp: number) {
  const d = new Date(timestamp);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  if (d.toDateString() === today.toDateString()) return "Today";
  if (d.toDateString() === yesterday.toDateString()) return "Yesterday";
  return d.toLocaleDateString([], {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function VoiceNote({ src }: { src: string }) {
  const [playing, setPlaying] = useState(false);
  const [audioEl] = useState(() => {
    const a = new Audio(src);
    a.onended = () => setPlaying(false);
    return a;
  });

  const togglePlay = () => {
    if (playing) {
      audioEl.pause();
      setPlaying(false);
    } else {
      audioEl.play().catch(() => {});
      setPlaying(true);
    }
  };

  return (
    <div className="flex items-center gap-2 min-w-[160px]">
      <button
        type="button"
        onClick={togglePlay}
        className="h-8 w-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors shrink-0"
      >
        {playing ? (
          <Pause className="h-3.5 w-3.5" />
        ) : (
          <Play className="h-3.5 w-3.5 ml-0.5" />
        )}
      </button>
      {/* Waveform decoration */}
      <div className="flex items-center gap-0.5 flex-1">
        {WAVEFORM_HEIGHTS.map((h, i) => (
          <div
            key={`wf-${i}-${h}`}
            className="rounded-full bg-current opacity-60"
            style={{ width: "2px", height: `${h}px` }}
          />
        ))}
      </div>
      <Volume2 className="h-3.5 w-3.5 opacity-60 shrink-0" />
    </div>
  );
}

// We track date separators externally, so this component just renders the bubble
export function DateSeparator({ timestamp }: { timestamp: number }) {
  return (
    <div className="flex items-center justify-center my-3">
      <span className="bg-white/80 backdrop-blur-sm text-muted-foreground text-xs px-3 py-1 rounded-full shadow-xs border border-border/40">
        {formatDate(timestamp)}
      </span>
    </div>
  );
}

export default function MessageBubble({ message, isSent, index }: Props) {
  const isFirst = index === 0;

  return (
    <div
      data-ocid={isFirst ? "chat.message.item.1" : undefined}
      className={`flex message-appear ${isSent ? "justify-end" : "justify-start"} mb-1`}
    >
      <div
        className={`max-w-[75%] px-3 py-2 shadow-xs ${
          isSent ? "bubble-sent" : "bubble-received"
        }`}
      >
        {/* Image */}
        {message.type === "image" && message.attachmentDataUrl && (
          <div className="mb-1">
            {/* biome-ignore lint/a11y/useKeyWithClickEvents: open image in new tab, keyboard users can use context menu */}
            <img
              src={message.attachmentDataUrl}
              alt={message.decryptedContent || "Image"}
              className="max-w-[280px] max-h-[280px] rounded-xl object-cover cursor-pointer hover:opacity-95 transition-opacity"
              onClick={() => window.open(message.attachmentDataUrl, "_blank")}
            />
          </div>
        )}

        {/* Video */}
        {message.type === "video" && message.attachmentDataUrl && (
          <div className="mb-1">
            {/* biome-ignore lint/a11y/useMediaCaption: user-generated content without captions */}
            <video
              src={message.attachmentDataUrl}
              controls
              className="max-w-[280px] max-h-[280px] rounded-xl"
            />
          </div>
        )}

        {/* Voice note */}
        {message.type === "voice" && message.attachmentDataUrl && (
          <VoiceNote src={message.attachmentDataUrl} />
        )}

        {/* Text content */}
        {message.type === "text" && (
          <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">
            {message.decryptedContent}
          </p>
        )}

        {/* Timestamp */}
        <div
          className={`flex items-center mt-1 ${isSent ? "justify-end" : "justify-start"}`}
        >
          <span
            className={`text-[10px] ${
              isSent ? "text-white/70" : "text-muted-foreground"
            }`}
          >
            {formatTime(message.timestamp)}
          </span>
          {isSent && <span className="ml-1 text-white/70 text-[10px]">✓✓</span>}
        </div>
      </div>
    </div>
  );
}
