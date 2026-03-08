import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Brain, Plus, Trash2, Sparkles, ArrowRight, Loader2, Target,
  TrendingUp, AlertTriangle, CheckCircle2, Lightbulb, RotateCcw,
  BookOpen, Clock, Star, Calendar,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { useChiefAI } from "@/hooks/useChiefAI";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";

interface Option { id: string; text: string; }

interface DecisionEntry {
  id: string;
  question: string;
  options: any;
  chosen_option: string | null;
  ai_analysis: string | null;
  outcome: string | null;
  outcome_date: string | null;
  satisfaction_score: number | null;
  created_at: string;
}

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.08, duration: 0.5, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

export default function DecisionSimulator() {
  const { user } = useAuth();
  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState<Option[]>([
    { id: "1", text: "" }, { id: "2", text: "" },
  ]);
  const { isLoading, analyzeDecision } = useChiefAI();
  const [analysis, setAnalysis] = useState<any | null>(null);
  const [view, setView] = useState<"simulate" | "journal">("simulate");
  const [journal, setJournal] = useState<DecisionEntry[]>([]);
  const [journalLoading, setJournalLoading] = useState(false);
  const [editingOutcome, setEditingOutcome] = useState<string | null>(null);
  const [outcomeText, setOutcomeText] = useState("");
  const [satisfactionScore, setSatisfactionScore] = useState(3);

  useEffect(() => {
    if (user && view === "journal") loadJournal();
  }, [user, view]);

  const loadJournal = async () => {
    if (!user) return;
    setJournalLoading(true);
    const { data } = await supabase
      .from("decision_logs")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(50);
    setJournal((data as any) || []);
    setJournalLoading(false);
  };

  const addOption = () => { if (options.length < 4) setOptions([...options, { id: Date.now().toString(), text: "" }]); };
  const removeOption = (id: string) => { if (options.length > 2) setOptions(options.filter((o) => o.id !== id)); };
  const updateOption = (id: string, text: string) => { setOptions(options.map((o) => (o.id === id ? { ...o, text } : o))); };

  const handleAnalyze = async () => {
    if (!question.trim()) { toast.error("Please enter your decision question"); return; }
    const validOptions = options.filter((o) => o.text.trim());
    if (validOptions.length < 2) { toast.error("Please enter at least 2 options"); return; }
    const result = await analyzeDecision(question, validOptions.map((o) => o.text));
    if (result) {
      setAnalysis(result);
      // Save to journal
      if (user) {
        await supabase.from("decision_logs").insert({
          user_id: user.id,
          question,
          options: validOptions.map(o => o.text),
          ai_analysis: result.recommendation,
        });
      }
    }
  };

  const saveOutcome = async (id: string) => {
    await supabase.from("decision_logs").update({
      outcome: outcomeText,
      satisfaction_score: satisfactionScore,
      outcome_date: new Date().toISOString(),
    }).eq("id", id);
    setEditingOutcome(null);
    setOutcomeText("");
    loadJournal();
    toast.success("Outcome saved!");
  };

  const resetSimulator = () => {
    setQuestion("");
    setOptions([{ id: "1", text: "" }, { id: "2", text: "" }]);
    setAnalysis(null);
  };

  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto space-y-6">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-xl bg-chief-purple/10 flex items-center justify-center border border-chief-purple/15">
              <Brain className="h-5 w-5 text-chief-purple" />
            </div>
            <div>
              <h1 className="text-2xl font-bold font-display text-foreground">Decisions</h1>
              <p className="text-sm text-muted-foreground">AI analysis + outcome tracking</p>
            </div>
          </div>
          {/* Tab switcher */}
          <div className="flex rounded-xl bg-secondary/30 p-1 border border-border/30">
            <button onClick={() => setView("simulate")} className={`px-4 py-1.5 rounded-lg text-xs font-medium transition-all ${view === "simulate" ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground"}`}>
              Simulator
            </button>
            <button onClick={() => setView("journal")} className={`px-4 py-1.5 rounded-lg text-xs font-medium transition-all ${view === "journal" ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground"}`}>
              <BookOpen className="h-3 w-3 inline mr-1" />Journal
            </button>
          </div>
        </div>
      </motion.div>

      {view === "journal" ? (
        /* Decision Journal */
        <div className="space-y-3">
          {journalLoading ? (
            <div className="flex justify-center py-12"><Loader2 className="h-5 w-5 animate-spin text-primary" /></div>
          ) : journal.length === 0 ? (
            <div className="glass-card rounded-xl p-10 text-center">
              <BookOpen className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">No decisions yet. Use the Simulator to analyze your first decision!</p>
            </div>
          ) : (
            journal.map((entry, i) => (
              <motion.div key={entry.id} custom={i} variants={fadeUp} initial="hidden" animate="visible" className="glass-card rounded-xl p-5 space-y-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <p className="text-sm font-semibold font-display text-foreground">{entry.question}</p>
                    <div className="flex items-center gap-3 mt-1.5">
                      <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                        <Calendar className="h-2.5 w-2.5" />
                        {new Date(entry.created_at).toLocaleDateString()}
                      </span>
                      {entry.chosen_option && (
                        <span className="text-[10px] text-primary bg-primary/10 px-2 py-0.5 rounded-full">Chose: {entry.chosen_option}</span>
                      )}
                    </div>
                  </div>
                  {entry.satisfaction_score && (
                    <div className="flex items-center gap-0.5">
                      {[1,2,3,4,5].map(s => (
                        <Star key={s} className={`h-3 w-3 ${s <= entry.satisfaction_score! ? "text-chief-amber fill-chief-amber" : "text-secondary"}`} />
                      ))}
                    </div>
                  )}
                </div>

                {entry.ai_analysis && (
                  <div className="p-3 rounded-lg bg-chief-purple/5 border border-chief-purple/10">
                    <p className="text-[10px] text-chief-purple font-medium uppercase tracking-wider mb-1">AI Recommendation</p>
                    <p className="text-xs text-muted-foreground">{entry.ai_analysis}</p>
                  </div>
                )}

                {entry.outcome ? (
                  <div className="p-3 rounded-lg bg-primary/5 border border-primary/10">
                    <p className="text-[10px] text-primary font-medium uppercase tracking-wider mb-1">Outcome</p>
                    <p className="text-xs text-muted-foreground">{entry.outcome}</p>
                  </div>
                ) : editingOutcome === entry.id ? (
                  <div className="space-y-2">
                    <Textarea
                      placeholder="What happened? How did it turn out?"
                      value={outcomeText}
                      onChange={(e) => setOutcomeText(e.target.value)}
                      className="min-h-[60px] text-xs bg-secondary/20"
                    />
                    <div className="flex items-center gap-3">
                      <span className="text-[10px] text-muted-foreground">Satisfaction:</span>
                      <div className="flex gap-0.5">
                        {[1,2,3,4,5].map(s => (
                          <button key={s} onClick={() => setSatisfactionScore(s)}>
                            <Star className={`h-4 w-4 transition-colors ${s <= satisfactionScore ? "text-chief-amber fill-chief-amber" : "text-secondary hover:text-chief-amber/50"}`} />
                          </button>
                        ))}
                      </div>
                      <Button size="sm" onClick={() => saveOutcome(entry.id)} className="ml-auto h-7 text-xs">Save</Button>
                      <Button size="sm" variant="ghost" onClick={() => setEditingOutcome(null)} className="h-7 text-xs">Cancel</Button>
                    </div>
                  </div>
                ) : (
                  <Button variant="outline" size="sm" onClick={() => { setEditingOutcome(entry.id); setOutcomeText(""); setSatisfactionScore(3); }} className="text-xs gap-1.5 h-7 border-dashed">
                    <Plus className="h-3 w-3" /> Add Outcome
                  </Button>
                )}
              </motion.div>
            ))
          )}
        </div>
      ) : (
        /* Decision Simulator */
        <AnimatePresence mode="wait">
          {!analysis ? (
            <motion.div key="input" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="glass-card rounded-xl p-7 space-y-6 glow-border">
              <div className="space-y-2">
                <label className="text-sm font-medium font-display">What decision are you facing?</label>
                <Textarea placeholder="e.g., Should I focus on learning AI or preparing for exams this month?" value={question} onChange={(e) => setQuestion(e.target.value)} className="min-h-[90px] resize-none bg-secondary/20 border-border/40" />
              </div>
              <div className="space-y-3">
                <label className="text-sm font-medium font-display">Your options</label>
                {options.map((option, index) => (
                  <motion.div key={option.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * 0.05 }} className="flex items-center gap-2">
                    <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <span className="text-xs font-bold text-primary">{String.fromCharCode(65 + index)}</span>
                    </div>
                    <Input placeholder={`Option ${String.fromCharCode(65 + index)}`} value={option.text} onChange={(e) => updateOption(option.id, e.target.value)} className="flex-1 bg-secondary/20 border-border/40" />
                    {options.length > 2 && (
                      <Button variant="ghost" size="icon" onClick={() => removeOption(option.id)} className="text-muted-foreground hover:text-destructive h-8 w-8">
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    )}
                  </motion.div>
                ))}
                {options.length < 4 && (
                  <Button variant="outline" size="sm" onClick={addOption} className="gap-2 border-dashed border-border/50">
                    <Plus className="h-3.5 w-3.5" /> Add Option
                  </Button>
                )}
              </div>
              <Button onClick={handleAnalyze} disabled={isLoading} className="w-full gap-2 h-11 shadow-[0_0_20px_-5px_hsl(var(--primary)/0.4)]">
                {isLoading ? <><Loader2 className="h-4 w-4 animate-spin" /> AI is analyzing...</> : <><Sparkles className="h-4 w-4" /> Analyze Decision</>}
              </Button>
            </motion.div>
          ) : (
            <motion.div key="results" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
              <div className="glass-card rounded-xl p-4">
                <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Your question</p>
                <p className="font-medium font-display text-foreground">{question}</p>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                {analysis.analysis?.map((item: any, i: number) => (
                  <motion.div key={item.option} custom={i} variants={fadeUp} initial="hidden" animate="visible" className="glass-card rounded-xl p-5 space-y-4 group hover:border-border/40 transition-all">
                    <div className="flex items-center gap-2">
                      <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center">
                        <span className="text-sm font-bold font-display text-primary">{String.fromCharCode(65 + i)}</span>
                      </div>
                      <h3 className="font-semibold font-display">{item.option}</h3>
                    </div>
                    <div className="space-y-4">
                      <div>
                        <div className="flex items-center gap-2 mb-2"><CheckCircle2 className="h-3.5 w-3.5 text-primary" /><span className="text-xs font-medium text-primary uppercase tracking-wider">Pros</span></div>
                        <ul className="space-y-1.5">{item.pros?.map((pro: string, j: number) => <li key={j} className="text-xs text-muted-foreground flex items-start gap-2"><span className="text-primary mt-0.5">•</span>{pro}</li>)}</ul>
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-2"><AlertTriangle className="h-3.5 w-3.5 text-chief-amber" /><span className="text-xs font-medium text-chief-amber uppercase tracking-wider">Cons</span></div>
                        <ul className="space-y-1.5">{item.cons?.map((con: string, j: number) => <li key={j} className="text-xs text-muted-foreground flex items-start gap-2"><span className="text-chief-amber mt-0.5">•</span>{con}</li>)}</ul>
                      </div>
                      <div className="p-3 rounded-lg bg-secondary/30 border border-border/20 space-y-2">
                        <p className="text-xs text-muted-foreground"><span className="font-medium text-foreground">Short-term:</span> {item.shortTermImpact}</p>
                        <p className="text-xs text-muted-foreground"><span className="font-medium text-foreground">Long-term:</span> {item.longTermImpact}</p>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
              <motion.div custom={3} variants={fadeUp} initial="hidden" animate="visible" className="glass-card rounded-xl p-6 glow-border relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-chief-amber/5 rounded-full blur-[60px] pointer-events-none" />
                <div className="flex items-center gap-2 mb-3 relative z-10"><Lightbulb className="h-5 w-5 text-chief-amber" /><h3 className="font-semibold font-display">AI Chief Recommendation</h3></div>
                <p className="text-sm text-muted-foreground leading-relaxed relative z-10">{analysis.recommendation}</p>
              </motion.div>
              <Button variant="outline" onClick={resetSimulator} className="w-full gap-2 border-border/50">
                <RotateCcw className="h-4 w-4" /> Analyze Another Decision
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </div>
  );
}
