import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Brain, Plus, Trash2, Sparkles, ArrowRight, Loader2, Target,
  TrendingUp, AlertTriangle, CheckCircle2, Lightbulb, RotateCcw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { useChiefAI } from "@/hooks/useChiefAI";

interface Option {
  id: string;
  text: string;
}

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.08, duration: 0.5, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

export default function DecisionSimulator() {
  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState<Option[]>([
    { id: "1", text: "" },
    { id: "2", text: "" },
  ]);
  const { isLoading, analyzeDecision } = useChiefAI();
  const [analysis, setAnalysis] = useState<any | null>(null);

  const addOption = () => {
    if (options.length < 4) setOptions([...options, { id: Date.now().toString(), text: "" }]);
  };

  const removeOption = (id: string) => {
    if (options.length > 2) setOptions(options.filter((o) => o.id !== id));
  };

  const updateOption = (id: string, text: string) => {
    setOptions(options.map((o) => (o.id === id ? { ...o, text } : o)));
  };

  const handleAnalyze = async () => {
    if (!question.trim()) { toast.error("Please enter your decision question"); return; }
    const validOptions = options.filter((o) => o.text.trim());
    if (validOptions.length < 2) { toast.error("Please enter at least 2 options"); return; }
    const result = await analyzeDecision(question, validOptions.map((o) => o.text));
    if (result) setAnalysis(result);
  };

  const resetSimulator = () => {
    setQuestion("");
    setOptions([{ id: "1", text: "" }, { id: "2", text: "" }]);
    setAnalysis(null);
  };

  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto space-y-6">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <div className="flex items-center gap-3 mb-2">
          <div className="h-11 w-11 rounded-xl bg-chief-purple/10 flex items-center justify-center border border-chief-purple/15 shadow-[0_0_15px_-5px_hsl(var(--chief-purple)/0.2)]">
            <Brain className="h-5 w-5 text-chief-purple" />
          </div>
          <div>
            <h1 className="text-2xl font-bold font-display text-foreground">Decision Simulator</h1>
            <p className="text-sm text-muted-foreground">AI-powered analysis of your life decisions</p>
          </div>
        </div>
      </motion.div>

      <AnimatePresence mode="wait">
        {!analysis ? (
          <motion.div
            key="input"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="glass-card rounded-xl p-7 space-y-6 glow-border"
          >
            <div className="space-y-2">
              <label className="text-sm font-medium font-display">What decision are you facing?</label>
              <Textarea
                placeholder="e.g., Should I focus on learning AI or preparing for exams this month?"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                className="min-h-[90px] resize-none bg-secondary/20 border-border/40 focus:border-primary/40 transition-colors"
              />
            </div>

            <div className="space-y-3">
              <label className="text-sm font-medium font-display">Your options</label>
              {options.map((option, index) => (
                <motion.div
                  key={option.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="flex items-center gap-2"
                >
                  <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <span className="text-xs font-bold text-primary">{String.fromCharCode(65 + index)}</span>
                  </div>
                  <Input
                    placeholder={`Option ${String.fromCharCode(65 + index)}`}
                    value={option.text}
                    onChange={(e) => updateOption(option.id, e.target.value)}
                    className="flex-1 bg-secondary/20 border-border/40"
                  />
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

            <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}>
              <Button
                onClick={handleAnalyze}
                disabled={isLoading}
                className="w-full gap-2 h-11 bg-primary hover:bg-primary/90 shadow-[0_0_20px_-5px_hsl(var(--primary)/0.4)] hover:shadow-[0_0_30px_-5px_hsl(var(--primary)/0.5)] transition-all duration-500"
              >
                {isLoading ? (
                  <><Loader2 className="h-4 w-4 animate-spin" /> AI is analyzing...</>
                ) : (
                  <><Sparkles className="h-4 w-4" /> Analyze Decision</>
                )}
              </Button>
            </motion.div>
          </motion.div>
        ) : (
          <motion.div
            key="results"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-4"
          >
            <div className="glass-card rounded-xl p-4">
              <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Your question</p>
              <p className="font-medium font-display text-foreground">{question}</p>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              {analysis.analysis?.map((item: any, i: number) => (
                <motion.div
                  key={item.option}
                  custom={i}
                  variants={fadeUp}
                  initial="hidden"
                  animate="visible"
                  className="glass-card rounded-xl p-5 space-y-4 group hover:border-border/40 transition-all duration-300"
                >
                  <div className="flex items-center gap-2">
                    <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                      <span className="text-sm font-bold font-display text-primary">{String.fromCharCode(65 + i)}</span>
                    </div>
                    <h3 className="font-semibold font-display">{item.option}</h3>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
                        <span className="text-xs font-medium text-primary uppercase tracking-wider">Pros</span>
                      </div>
                      <ul className="space-y-1.5">
                        {item.pros?.map((pro: string, j: number) => (
                          <li key={j} className="text-xs text-muted-foreground flex items-start gap-2">
                            <span className="text-primary mt-0.5">•</span>{pro}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <AlertTriangle className="h-3.5 w-3.5 text-chief-amber" />
                        <span className="text-xs font-medium text-chief-amber uppercase tracking-wider">Cons</span>
                      </div>
                      <ul className="space-y-1.5">
                        {item.cons?.map((con: string, j: number) => (
                          <li key={j} className="text-xs text-muted-foreground flex items-start gap-2">
                            <span className="text-chief-amber mt-0.5">•</span>{con}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="p-3 rounded-lg bg-secondary/30 border border-border/20 space-y-2">
                      <div className="flex items-center gap-2">
                        <TrendingUp className="h-3 w-3 text-chief-purple" />
                        <span className="text-xs font-medium uppercase tracking-wider">Impact</span>
                      </div>
                      <p className="text-xs text-muted-foreground"><span className="font-medium text-foreground">Short-term:</span> {item.shortTermImpact}</p>
                      <p className="text-xs text-muted-foreground"><span className="font-medium text-foreground">Long-term:</span> {item.longTermImpact}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            <motion.div custom={3} variants={fadeUp} initial="hidden" animate="visible" className="glass-card rounded-xl p-6 glow-border relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-chief-amber/5 rounded-full blur-[60px] pointer-events-none" />
              <div className="flex items-center gap-2 mb-3 relative z-10">
                <Lightbulb className="h-5 w-5 text-chief-amber" />
                <h3 className="font-semibold font-display">AI Chief Recommendation</h3>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed relative z-10">{analysis.recommendation}</p>
              {analysis.keyConsideration && (
                <div className="mt-4 p-3 rounded-lg bg-primary/5 border border-primary/10 relative z-10">
                  <p className="text-xs text-muted-foreground">
                    <span className="text-primary font-medium">Key consideration:</span> {analysis.keyConsideration}
                  </p>
                </div>
              )}
            </motion.div>

            <Button variant="outline" onClick={resetSimulator} className="w-full gap-2 border-border/50 hover:border-primary/30">
              <RotateCcw className="h-4 w-4" /> Analyze Another Decision
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      {!analysis && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="p-4 rounded-xl bg-chief-purple/5 border border-chief-purple/10"
        >
          <div className="flex items-start gap-3">
            <Lightbulb className="h-4 w-4 text-chief-purple mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-sm font-medium text-chief-purple mb-1">Pro Tip</p>
              <p className="text-xs text-muted-foreground">
                Be specific with your options. Instead of "Learn programming", try "Spend 2 hours daily learning Python for 3 months".
              </p>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
