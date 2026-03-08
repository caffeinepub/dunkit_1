import { Button } from "@/components/ui/button";
import { Mic, Send, Square, X } from "lucide-react";
import { useCallback, useRef, useState } from "react";
import { toast } from "sonner";

const WAVEFORM_BARS = [8, 14, 10, 18, 12];

interface Props {
  onSend: (dataUrl: string, durationSec: number) => void;
}

type RecordState = "idle" | "recording" | "preview";

export default function VoiceRecorder({ onSend }: Props) {
  const [state, setState] = useState<RecordState>("idle");
  const [seconds, setSeconds] = useState(0);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [durationSec, setDurationSec] = useState(0);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const startRecording = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      mediaRecorderRef.current = mr;
      chunksRef.current = [];

      mr.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      mr.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        const url = URL.createObjectURL(blob);
        setAudioUrl(url);
        setDurationSec(seconds);
        setState("preview");
        for (const t of stream.getTracks()) {
          t.stop();
        }
      };

      mr.start(100);
      setState("recording");
      setSeconds(0);
      timerRef.current = setInterval(() => setSeconds((s) => s + 1), 1000);
    } catch {
      toast.error("Microphone access denied");
    }
  }, [seconds]);

  const stopRecording = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    mediaRecorderRef.current?.stop();
  }, []);

  const cancelRecording = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    mediaRecorderRef.current?.stop();
    setAudioUrl(null);
    setSeconds(0);
    setState("idle");
  }, []);

  const sendVoice = useCallback(async () => {
    if (!audioUrl) return;
    // Convert blob URL to base64 dataURL
    const response = await fetch(audioUrl);
    const blob = await response.blob();
    const reader = new FileReader();
    reader.onloadend = () => {
      const dataUrl = reader.result as string;
      onSend(dataUrl, durationSec);
      URL.revokeObjectURL(audioUrl);
      setAudioUrl(null);
      setSeconds(0);
      setState("idle");
    };
    reader.readAsDataURL(blob);
  }, [audioUrl, durationSec, onSend]);

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, "0")}`;
  };

  if (state === "idle") {
    return (
      <Button
        data-ocid="chat.voice_button"
        variant="ghost"
        size="icon"
        type="button"
        className="h-9 w-9 rounded-full text-muted-foreground hover:text-primary hover:bg-primary/10 shrink-0"
        onClick={startRecording}
      >
        <Mic className="h-5 w-5" />
      </Button>
    );
  }

  if (state === "recording") {
    return (
      <div className="flex items-center gap-2 px-2">
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-destructive animate-pulse" />
          <span className="text-xs font-mono text-destructive font-semibold">
            {formatTime(seconds)}
          </span>
        </div>
        <div className="flex gap-1">
          {/* Animated waveform bars */}
          {WAVEFORM_BARS.map((h, i) => (
            <div
              key={`bar-${i}-${h}`}
              className="w-1 rounded-full bg-primary animate-bounce"
              style={{ height: `${h}px`, animationDelay: `${i * 0.1}s` }}
            />
          ))}
        </div>
        <Button
          variant="ghost"
          size="icon"
          type="button"
          className="h-7 w-7 rounded-full hover:bg-destructive/10 text-destructive shrink-0"
          onClick={cancelRecording}
        >
          <X className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          type="button"
          className="h-7 w-7 rounded-full bg-destructive text-white hover:bg-destructive/90 voice-recording shrink-0"
          onClick={stopRecording}
        >
          <Square className="h-3 w-3" />
        </Button>
      </div>
    );
  }

  // Preview state
  return (
    <div className="flex items-center gap-2 px-2 flex-1">
      {/* biome-ignore lint/a11y/useMediaCaption: user-recorded voice note */}
      <audio
        src={audioUrl ?? undefined}
        controls
        className="h-8 flex-1 max-w-48"
      />
      <span className="text-xs text-muted-foreground font-mono">
        {formatTime(durationSec)}
      </span>
      <Button
        variant="ghost"
        size="icon"
        type="button"
        className="h-7 w-7 rounded-full hover:bg-destructive/10 text-destructive shrink-0"
        onClick={cancelRecording}
      >
        <X className="h-4 w-4" />
      </Button>
      <Button
        size="icon"
        type="button"
        className="h-7 w-7 rounded-full bg-primary text-white hover:bg-primary/90 shrink-0"
        onClick={sendVoice}
      >
        <Send className="h-3.5 w-3.5" />
      </Button>
    </div>
  );
}
