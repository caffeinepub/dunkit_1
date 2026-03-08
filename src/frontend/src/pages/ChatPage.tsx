import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Textarea } from "@/components/ui/textarea";
import { Image, LogOut, Paperclip, Send, Settings, Video } from "lucide-react";
import {
  type ChangeEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { toast } from "sonner";
import EmojiPicker from "../components/EmojiPicker";
import MessageBubble, { DateSeparator } from "../components/MessageBubble";
import SettingsPanel from "../components/SettingsPanel";
import VoiceRecorder from "../components/VoiceRecorder";
import { decrypt, deriveKey, encrypt } from "../crypto";
import {
  addMessage,
  clearSession,
  getUserById,
  pruneMessages,
} from "../storage";
import type { Message, User } from "../storage";

type DecryptedMessage = Message & { decryptedContent: string };

interface Props {
  userId: string;
  onLogout: () => void;
}

function sameDay(a: number, b: number) {
  const da = new Date(a);
  const db = new Date(b);
  return (
    da.getFullYear() === db.getFullYear() &&
    da.getMonth() === db.getMonth() &&
    da.getDate() === db.getDate()
  );
}

export default function ChatPage({ userId, onLogout }: Props) {
  const [messages, setMessages] = useState<DecryptedMessage[]>([]);
  const [inputText, setInputText] = useState("");
  const [sending, setSending] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [attachOpen, setAttachOpen] = useState(false);

  const cryptoKeyRef = useRef<CryptoKey | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const otherUser: User | undefined = (() => {
    const all = ["jordan", "gal"];
    const otherId = all.find((id) => id !== userId);
    return otherId ? getUserById(otherId) : undefined;
  })();

  // Init crypto key and load messages once
  // biome-ignore lint/correctness/useExhaustiveDependencies: userId is a prop (outer scope), intentionally run once
  useEffect(() => {
    (async () => {
      const key = await deriveKey();
      cryptoKeyRef.current = key;

      const fresh = pruneMessages();
      const decrypted = await decryptMessages(fresh, key);
      setMessages(decrypted);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  // Auto-scroll to bottom whenever messages change
  // biome-ignore lint/correctness/useExhaustiveDependencies: messageCount drives the scroll side effect
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  // Poll for new messages (simulating real-time between tabs)
  useEffect(() => {
    const interval = setInterval(async () => {
      if (!cryptoKeyRef.current) return;
      const fresh = pruneMessages();
      if (fresh.length !== messages.length) {
        const decrypted = await decryptMessages(fresh, cryptoKeyRef.current);
        setMessages(decrypted);
      }
    }, 2000);
    return () => clearInterval(interval);
  }, [messages.length]);

  async function decryptMessages(
    msgs: Message[],
    key: CryptoKey,
  ): Promise<DecryptedMessage[]> {
    return Promise.all(
      msgs.map(async (m) => {
        try {
          const decryptedContent =
            m.type === "text"
              ? await decrypt(key, m.encryptedContent)
              : m.encryptedContent; // non-text: content is filename/label
          return { ...m, decryptedContent };
        } catch {
          return { ...m, decryptedContent: "[encrypted]" };
        }
      }),
    );
  }

  const sendMessage = useCallback(
    async (
      content: string,
      type: Message["type"] = "text",
      attachmentDataUrl?: string,
    ) => {
      if (!cryptoKeyRef.current) return;
      if (type === "text" && !content.trim()) return;

      setSending(true);
      try {
        const encryptedContent =
          type === "text"
            ? await encrypt(cryptoKeyRef.current, content.trim())
            : content; // For non-text, content is a label/filename

        const newMsg: Message = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
          senderId: userId,
          encryptedContent,
          type,
          attachmentDataUrl,
          timestamp: Date.now(),
          deleted: false,
        };

        addMessage(newMsg);

        const decryptedContent = type === "text" ? content.trim() : content;
        setMessages((prev) => [...prev, { ...newMsg, decryptedContent }]);

        if (type === "text") setInputText("");
      } catch {
        toast.error("Failed to send message");
      } finally {
        setSending(false);
      }
    },
    [userId],
  );

  function handleSend() {
    sendMessage(inputText);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  function handleEmojiSelect(emoji: string) {
    setInputText((prev) => prev + emoji);
    textareaRef.current?.focus();
  }

  async function handleFileSelect(
    e: ChangeEvent<HTMLInputElement>,
    fileType: "image" | "video",
  ) {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check file size (100MB limit for local storage)
    if (file.size > 100 * 1024 * 1024) {
      toast.error("File too large. Maximum size is 100MB.");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const dataUrl = reader.result as string;
      sendMessage(file.name, fileType, dataUrl);
      toast.success(`${fileType === "image" ? "Image" : "Video"} sent!`);
    };
    reader.readAsDataURL(file);
    setAttachOpen(false);

    // Reset input so same file can be selected again
    e.target.value = "";
  }

  function handleVoiceSend(dataUrl: string, _durationSec: number) {
    sendMessage("Voice note", "voice", dataUrl);
    toast.success("Voice note sent!");
  }

  function handleLogout() {
    clearSession();
    onLogout();
  }

  // Render with date separators
  function renderMessages() {
    const elements: React.ReactNode[] = [];
    let lastDate: number | null = null;

    messages.forEach((msg, i) => {
      if (lastDate === null || !sameDay(lastDate, msg.timestamp)) {
        elements.push(
          <DateSeparator
            key={`sep-${msg.timestamp}`}
            timestamp={msg.timestamp}
          />,
        );
        lastDate = msg.timestamp;
      }
      elements.push(
        <MessageBubble
          key={msg.id}
          message={msg}
          isSent={msg.senderId === userId}
          index={i}
        />,
      );
    });

    return elements;
  }

  return (
    <div className="flex flex-col h-screen bg-background overflow-hidden">
      {/* ─── Header ─── */}
      <header className="chat-header flex items-center px-4 py-3 gap-3 shadow-md z-10 shrink-0">
        <div className="h-10 w-10 rounded-full bg-white/20 flex items-center justify-center text-white font-display font-bold text-lg shrink-0">
          {(otherUser?.username ?? "?").charAt(0).toUpperCase()}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-display font-bold text-white text-base leading-tight truncate">
            {otherUser?.username ?? "Unknown"}
          </p>
          <p className="text-white/70 text-xs">🔒 End-to-end encrypted</p>
        </div>
        <Button
          data-ocid="chat.settings_button"
          variant="ghost"
          size="icon"
          className="h-9 w-9 rounded-full text-white/80 hover:text-white hover:bg-white/10 shrink-0"
          onClick={() => setSettingsOpen(true)}
        >
          <Settings className="h-5 w-5" />
        </Button>
        <Button
          data-ocid="chat.logout_button"
          variant="ghost"
          size="icon"
          className="h-9 w-9 rounded-full text-white/80 hover:text-white hover:bg-white/10 shrink-0"
          onClick={handleLogout}
        >
          <LogOut className="h-5 w-5" />
        </Button>
      </header>

      {/* ─── Messages Area ─── */}
      <main
        data-ocid="chat.messages_list"
        className="flex-1 overflow-y-auto messages-scroll chat-wallpaper px-3 py-2"
      >
        {messages.length === 0 ? (
          <div
            data-ocid="chat.empty_state"
            className="flex flex-col items-center justify-center h-full text-center"
          >
            <div className="bg-white/70 backdrop-blur-sm rounded-3xl p-8 shadow-xs border border-border/30 max-w-xs">
              <div className="text-4xl mb-3">💬</div>
              <p className="font-display font-bold text-foreground/70 text-base">
                No messages yet
              </p>
              <p className="text-muted-foreground text-sm mt-1">
                Send a message to start your encrypted conversation with{" "}
                {otherUser?.username}!
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-0.5 pb-2">{renderMessages()}</div>
        )}
        <div ref={messagesEndRef} />
      </main>

      {/* ─── Input Bar ─── */}
      <footer className="bg-white border-t border-border/60 px-3 py-3 shrink-0 shadow-[0_-2px_12px_rgba(0,0,0,0.06)]">
        <div className="flex items-end gap-2">
          {/* Emoji */}
          <EmojiPicker onSelect={handleEmojiSelect} />

          {/* Attach */}
          <Popover open={attachOpen} onOpenChange={setAttachOpen}>
            <PopoverTrigger asChild>
              <Button
                data-ocid="chat.attach_button"
                variant="ghost"
                size="icon"
                type="button"
                className="h-9 w-9 rounded-full text-muted-foreground hover:text-primary hover:bg-primary/10 shrink-0"
              >
                <Paperclip className="h-5 w-5" />
              </Button>
            </PopoverTrigger>
            <PopoverContent
              className="w-40 p-2 rounded-2xl"
              side="top"
              align="start"
              data-ocid="chat.attach.popover"
            >
              <button
                type="button"
                className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-primary/10 text-sm font-body text-foreground transition-colors"
                onClick={() => fileInputRef.current?.click()}
              >
                <Image className="h-4 w-4 text-primary" />
                Photo
              </button>
              <button
                type="button"
                className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-primary/10 text-sm font-body text-foreground transition-colors"
                onClick={() => videoInputRef.current?.click()}
              >
                <Video className="h-4 w-4 text-primary" />
                Video
              </button>
            </PopoverContent>
          </Popover>

          {/* Hidden file inputs */}
          <input
            data-ocid="chat.upload_button"
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => handleFileSelect(e, "image")}
          />
          <input
            ref={videoInputRef}
            type="file"
            accept="video/*"
            className="hidden"
            onChange={(e) => handleFileSelect(e, "video")}
          />

          {/* Text input */}
          <Textarea
            ref={textareaRef}
            data-ocid="chat.message.input"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type a message…"
            rows={1}
            className="flex-1 resize-none rounded-2xl bg-background/60 border-border/60 focus:border-primary focus:ring-primary min-h-[36px] max-h-32 py-2 text-sm font-body leading-relaxed overflow-y-auto"
            style={{ height: "auto" }}
          />

          {/* Voice recorder */}
          <VoiceRecorder onSend={handleVoiceSend} />

          {/* Send */}
          {inputText.trim() && (
            <Button
              data-ocid="chat.send_button"
              size="icon"
              type="button"
              disabled={sending}
              className="h-9 w-9 rounded-full bg-primary hover:bg-primary/90 text-white shadow-md shadow-primary/30 shrink-0"
              onClick={handleSend}
            >
              <Send className="h-4 w-4" />
            </Button>
          )}
        </div>
      </footer>

      {/* ─── Settings Panel ─── */}
      <SettingsPanel
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        userId={userId}
        onLogout={() => {
          clearSession();
          onLogout();
        }}
        onUsernameChange={() => {}}
      />
    </div>
  );
}
