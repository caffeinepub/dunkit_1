import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Smile } from "lucide-react";
import { useState } from "react";

const EMOJIS = [
  "😀",
  "😂",
  "😍",
  "🥰",
  "😘",
  "😊",
  "🥲",
  "😭",
  "😤",
  "😡",
  "🤩",
  "😎",
  "🤔",
  "🤗",
  "😴",
  "🥳",
  "🤯",
  "😱",
  "🙏",
  "💪",
  "👍",
  "👎",
  "👋",
  "🤝",
  "❤️",
  "🧡",
  "💛",
  "💚",
  "💙",
  "💜",
  "🔥",
  "✨",
  "🌟",
  "💫",
  "⚡",
  "🎉",
  "🎊",
  "🎁",
  "🎂",
  "🏆",
  "🌸",
  "🌺",
  "🌻",
  "🌹",
  "🍎",
  "🍕",
  "🍔",
  "🍦",
  "☕",
  "🍷",
  "🐶",
  "🐱",
  "🐭",
  "🦊",
  "🐻",
  "🐼",
  "🐨",
  "🐸",
  "🦁",
  "🐯",
  "⚽",
  "🏀",
  "🎯",
  "🎮",
  "🎵",
  "🎶",
  "🎤",
  "📸",
  "📱",
  "💻",
  "🚀",
  "🌍",
  "🌈",
  "☀️",
  "🌙",
  "⭐",
  "🌊",
  "🏔️",
  "🏖️",
  "🌴",
];

interface Props {
  onSelect: (emoji: string) => void;
}

export default function EmojiPicker({ onSelect }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          data-ocid="chat.emoji_button"
          variant="ghost"
          size="icon"
          className="h-9 w-9 rounded-full text-muted-foreground hover:text-primary hover:bg-primary/10 shrink-0"
          type="button"
        >
          <Smile className="h-5 w-5" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-72 p-3 rounded-2xl shadow-xl"
        side="top"
        align="start"
        data-ocid="chat.emoji_picker.popover"
      >
        <div className="grid grid-cols-10 gap-1">
          {EMOJIS.map((emoji) => (
            <button
              key={emoji}
              type="button"
              className="h-7 w-7 flex items-center justify-center text-lg hover:bg-primary/10 rounded-lg transition-colors cursor-pointer"
              onClick={() => {
                onSelect(emoji);
                setOpen(false);
              }}
            >
              {emoji}
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}
