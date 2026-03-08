import { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mic, MicOff, Trash2, Loader2, FileText, Clock, Square, Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.06, duration: 0.5, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

export default function VoiceNotesPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [recordingTime, setRecordingTime] = useState(0);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [ttsLoading, setTtsLoading] = useState<string | null>(null);
  const recognitionRef = useRef<any>(null);
  const timerRef = useRef<number | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const { data: notes, isLoading } = useQuery({
    queryKey: ["voice-notes", user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from("voice_notes")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  const deleteNote = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("voice_notes").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["voice-notes"] }),
  });

  const saveNote = useCallback(async (text: string, duration: number) => {
    if (!user || !text.trim()) return;
    const title = text.slice(0, 60) + (text.length > 60 ? "..." : "");
    const { error } = await supabase.from("voice_notes").insert({
      user_id: user.id,
      transcript: text,
      title,
      duration_seconds: duration,
    });
    if (error) { toast.error("Failed to save note"); return; }
    queryClient.invalidateQueries({ queryKey: ["voice-notes"] });
    toast.success("Voice note saved!");
  }, [user, queryClient]);

  const playTTS = async (noteId: string, text: string) => {
    // Stop current playback
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    if (playingId === noteId) {
      setPlayingId(null);
      return;
    }

    setTtsLoading(noteId);
    try {
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/elevenlabs-tts`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
            Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
          },
          body: JSON.stringify({ text, voiceId: "JBFqnCBsd6RMkjVDRZzb" }),
        }
      );

      if (!response.ok) throw new Error("TTS failed");

      const audioBlob = await response.blob();
      const audioUrl = URL.createObjectURL(audioBlob);
      const audio = new Audio(audioUrl);
      audioRef.current = audio;
      setPlayingId(noteId);

      audio.onended = () => {
        setPlayingId(null);
        audioRef.current = null;
        URL.revokeObjectURL(audioUrl);
      };

      await audio.play();
    } catch (error) {
      toast.error("Failed to play audio. Check ElevenLabs connection.");
      setPlayingId(null);
    } finally {
      setTtsLoading(null);
    }
  };

  const startRecording = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      toast.error("Speech recognition is not supported in your browser. Try Chrome.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    let finalTranscript = "";

    recognition.onresult = (event: any) => {
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript + " ";
        } else {
          interim += event.results[i][0].transcript;
        }
      }
      setTranscript(finalTranscript + interim);
    };

    recognition.onerror = (event: any) => {
      console.error("Speech recognition error:", event.error);
      if (event.error !== "no-speech") {
        toast.error("Microphone error: " + event.error);
      }
    };

    recognition.onend = () => {
      if (isRecording && recognitionRef.current) {
        try { recognitionRef.current.start(); } catch {}
      }
    };

    recognitionRef.current = recognition;
    recognition.start();
    setIsRecording(true);
    setTranscript("");
    setRecordingTime(0);

    timerRef.current = window.setInterval(() => {
      setRecordingTime(prev => prev + 1);
    }, 1000);
  };

  const stopRecording = async () => {
    setIsRecording(false);
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    if (transcript.trim()) {
      await saveNote(transcript.trim(), recordingTime);
    }
    setTranscript("");
    setRecordingTime(0);
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-chief-rose/10 flex items-center justify-center border border-chief-rose/15">
            <Mic className="h-5 w-5 text-chief-rose" />
          </div>
          <div>
            <h1 className="text-2xl font-bold font-display text-foreground">Voice Notes</h1>
            <p className="text-xs text-muted-foreground mt-0.5">Quick capture with speech-to-text • Listen back with AI voice</p>
          </div>
        </div>
      </motion.div>

      {/* Recording Widget */}
      <motion.div custom={0} variants={fadeUp} initial="hidden" animate="visible" className="glass-card rounded-xl p-6 glow-border relative overflow-hidden">
        {isRecording && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute inset-0 bg-chief-rose/5 pointer-events-none" />
        )}
        <div className="relative z-10 text-center space-y-4">
          {isRecording ? (
            <>
              <div className="flex items-center justify-center gap-3">
                <motion.div animate={{ scale: [1, 1.3, 1] }} transition={{ repeat: Infinity, duration: 1.5 }} className="h-3 w-3 rounded-full bg-chief-rose" />
                <span className="text-sm font-medium text-chief-rose">Recording</span>
                <span className="text-sm font-mono text-muted-foreground">{formatTime(recordingTime)}</span>
              </div>
              {transcript && (
                <div className="p-4 rounded-xl bg-secondary/30 border border-border/20 text-left max-h-32 overflow-y-auto">
                  <p className="text-xs text-foreground leading-relaxed">{transcript}</p>
                </div>
              )}
              <Button onClick={stopRecording} variant="destructive" className="gap-2 h-12 px-8 rounded-2xl">
                <Square className="h-4 w-4" /> Stop & Save
              </Button>
            </>
          ) : (
            <>
              <div className="h-20 w-20 rounded-3xl bg-chief-rose/10 flex items-center justify-center mx-auto border border-chief-rose/20">
                <Mic className="h-9 w-9 text-chief-rose" />
              </div>
              <p className="text-sm text-muted-foreground">Tap to start recording. Your speech will be transcribed in real-time.</p>
              <Button onClick={startRecording} className="gap-2 h-12 px-8 rounded-2xl bg-chief-rose hover:bg-chief-rose/90 text-white shadow-[0_0_20px_-5px_hsl(var(--chief-rose)/0.4)]">
                <Mic className="h-4 w-4" /> Start Recording
              </Button>
            </>
          )}
        </div>
      </motion.div>

      {/* Notes List */}
      <div className="space-y-2">
        <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-[0.15em] flex items-center gap-2">
          <FileText className="h-3 w-3" /> Your Notes ({notes?.length || 0})
        </h2>

        {isLoading ? (
          <div className="flex justify-center py-8"><Loader2 className="h-5 w-5 animate-spin text-primary" /></div>
        ) : notes?.length === 0 ? (
          <div className="glass-card rounded-xl p-10 text-center">
            <MicOff className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">No voice notes yet. Record your first one above!</p>
          </div>
        ) : (
          <AnimatePresence>
            {notes?.map((note: any, i: number) => (
              <motion.div
                key={note.id}
                custom={i + 1}
                variants={fadeUp}
                initial="hidden"
                animate="visible"
                exit={{ opacity: 0, x: 12 }}
                className="glass-card rounded-xl p-4 group hover:border-border/40 transition-all"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground">{note.title}</p>
                    {note.transcript !== note.title && (
                      <p className="text-xs text-muted-foreground mt-1.5 line-clamp-2">{note.transcript}</p>
                    )}
                    <div className="flex items-center gap-3 mt-2">
                      <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                        <Clock className="h-2.5 w-2.5" />
                        {note.duration_seconds ? formatTime(note.duration_seconds) : "—"}
                      </span>
                      <span className="text-[10px] text-muted-foreground">
                        {new Date(note.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => playTTS(note.id, note.transcript)}
                      disabled={ttsLoading === note.id}
                      className="p-1.5 rounded-lg hover:bg-primary/10 transition-colors"
                      title="Listen with AI voice"
                    >
                      {ttsLoading === note.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
                      ) : playingId === note.id ? (
                        <VolumeX className="h-3.5 w-3.5 text-primary" />
                      ) : (
                        <Volume2 className="h-3.5 w-3.5 text-muted-foreground hover:text-primary" />
                      )}
                    </button>
                    <button
                      onClick={() => deleteNote.mutate(note.id)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5"
                    >
                      <Trash2 className="h-3.5 w-3.5 text-muted-foreground hover:text-destructive" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
