import { cn } from "@/lib/utils";
import { Bot, User, Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState, useEffect, useRef } from "react";

interface Message {
  role: "user" | "assistant";
  content: string;
  image?: string;
}

interface MessageBubbleProps {
  message: Message;
}

const MessageBubble = ({ message }: MessageBubbleProps) => {
  const isUser = message.role === "user";
  const [isSpeaking, setIsSpeaking] = useState(false);
  const utteranceQueueRef = useRef<SpeechSynthesisUtterance[]>([]);
  const currentIndexRef = useRef(0);

  useEffect(() => {
    // Cleanup function to stop speech when component unmounts
    return () => {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const chunkText = (text: string, maxLength: number = 200): string[] => {
    // Split text into chunks at sentence boundaries to avoid cutting mid-sentence
    const sentences = text.match(/[^.!?]+[.!?]+/g) || [text];
    const chunks: string[] = [];
    let currentChunk = '';

    for (const sentence of sentences) {
      if ((currentChunk + sentence).length <= maxLength) {
        currentChunk += sentence;
      } else {
        if (currentChunk) chunks.push(currentChunk.trim());
        currentChunk = sentence;
      }
    }
    
    if (currentChunk) chunks.push(currentChunk.trim());
    return chunks;
  };

  const stopSpeaking = () => {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
      utteranceQueueRef.current = [];
      currentIndexRef.current = 0;
      setIsSpeaking(false);
    }
  };

  const speakChunk = (chunks: string[], index: number) => {
    if (index >= chunks.length) {
      setIsSpeaking(false);
      currentIndexRef.current = 0;
      return;
    }

    const utterance = new SpeechSynthesisUtterance(chunks[index]);
    
    // Configure voice settings for clarity
    utterance.rate = 0.85; // Slightly slower for better comprehension
    utterance.pitch = 1;
    utterance.volume = 1;
    utterance.lang = 'en-IN'; // Indian English for agriculture context

    // Try to use a good quality voice if available
    const voices = window.speechSynthesis.getVoices();
    const preferredVoice = voices.find(voice => 
      voice.lang.includes('en') && (voice.name.includes('Google') || voice.name.includes('Female'))
    );
    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }

    utterance.onend = () => {
      currentIndexRef.current++;
      // Small delay between chunks for natural speech
      setTimeout(() => speakChunk(chunks, currentIndexRef.current), 100);
    };

    utterance.onerror = (event) => {
      console.error('Speech synthesis error:', event);
      setIsSpeaking(false);
      currentIndexRef.current = 0;
    };

    window.speechSynthesis.speak(utterance);
  };

  const speakMessage = () => {
    if (!('speechSynthesis' in window)) {
      console.error('Speech synthesis not supported');
      return;
    }

    // If already speaking, stop it
    if (isSpeaking) {
      stopSpeaking();
      return;
    }

    // Cancel any ongoing speech first
    window.speechSynthesis.cancel();
    
    // Wait a bit for cancel to process (critical for Android Chrome)
    setTimeout(() => {
      setIsSpeaking(true);
      currentIndexRef.current = 0;
      
      // Ensure voices are loaded
      const voices = window.speechSynthesis.getVoices();
      
      if (voices.length === 0) {
        // Voices not loaded yet, wait for them
        window.speechSynthesis.onvoiceschanged = () => {
          const chunks = chunkText(message.content);
          speakChunk(chunks, 0);
        };
      } else {
        const chunks = chunkText(message.content);
        speakChunk(chunks, 0);
      }
    }, 100);
  };

  return (
    <div className={cn("flex gap-3 animate-in fade-in slide-in-from-bottom-2", isUser ? "flex-row-reverse" : "flex-row")}>
      <div className={cn("flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center", isUser ? "bg-secondary" : "bg-primary")}>
        {isUser ? <User className="h-5 w-5 text-secondary-foreground" /> : <Bot className="h-5 w-5 text-primary-foreground" />}
      </div>
      <div className={cn("flex flex-col gap-2 max-w-[80%]", isUser ? "items-end" : "items-start")}>
        {message.image && (
          <img src={message.image} alt="Uploaded plant" className="rounded-lg max-w-xs border-2 border-border shadow-md" />
        )}
        <div className={cn("rounded-2xl px-4 py-3 shadow-sm", isUser ? "bg-secondary text-secondary-foreground" : "bg-card border border-border")}>
          <p className="text-sm whitespace-pre-wrap leading-relaxed">{message.content}</p>
        </div>
        {!isUser && (
          <Button
            variant="ghost"
            size="sm"
            onClick={speakMessage}
            className={cn(
              "h-8 px-3 rounded-full text-xs shadow-sm hover:shadow-md transition-all",
              isSpeaking && "bg-primary/10"
            )}
            title={isSpeaking ? "Stop Speaking" : "Listen to Response"}
          >
            {isSpeaking ? (
              <VolumeX className="h-4 w-4 mr-1 text-primary animate-pulse" />
            ) : (
              <Volume2 className="h-4 w-4 mr-1" />
            )}
            {isSpeaking ? "Stop" : "🔊 Listen"}
          </Button>
        )}
      </div>
    </div>
  );
};

export default MessageBubble;
