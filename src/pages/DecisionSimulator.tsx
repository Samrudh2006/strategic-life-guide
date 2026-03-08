import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Brain,
  Plus,
  Trash2,
  Sparkles,
  ArrowRight,
  Loader2,
  Target,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Lightbulb,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

interface Option {
  id: string;
  text: string;
}

interface Analysis {
  option: string;
  pros: string[];
  cons: string[];
  impact: string;
  recommendation: string;
}

export default function DecisionSimulator() {
  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState<Option[]>([
    { id: "1", text: "" },
    { id: "2", text: "" },
  ]);
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<Analysis[] | null>(null);
  const [aiRecommendation, setAiRecommendation] = useState<string | null>(null);

  const addOption = () => {
    if (options.length < 4) {
      setOptions([...options, { id: Date.now().toString(), text: "" }]);
    }
  };

  const removeOption = (id: string) => {
    if (options.length > 2) {
      setOptions(options.filter((o) => o.id !== id));
    }
  };

  const updateOption = (id: string, text: string) => {
    setOptions(options.map((o) => (o.id === id ? { ...o, text } : o)));
  };

  const analyzeDecision = async () => {
    if (!question.trim()) {
      toast.error("Please enter your decision question");
      return;
    }

    const validOptions = options.filter((o) => o.text.trim());
    if (validOptions.length < 2) {
      toast.error("Please enter at least 2 options");
      return;
    }

    setLoading(true);
    
    // Simulate AI analysis (in production, this would call Lovable AI)
    await new Promise((resolve) => setTimeout(resolve, 2000));

    // Mock AI analysis based on options
    const mockAnalysis: Analysis[] = validOptions.map((option, i) => ({
      option: option.text,
      pros: [
        `Potential for growth in this direction`,
        `Aligns with ${i === 0 ? "short-term" : "long-term"} goals`,
        `Lower risk of ${i === 0 ? "stagnation" : "overwhelm"}`,
      ],
      cons: [
        `May require ${i === 0 ? "more time" : "more resources"}`,
        `Uncertain ${i === 0 ? "market conditions" : "skill requirements"}`,
      ],
      impact: i === 0 
        ? "High short-term impact, moderate long-term growth"
        : "Moderate short-term adjustment, high long-term potential",
      recommendation: i === 0
        ? "Consider if you need quick results"
        : "Better for sustainable growth",
    }));

    setAnalysis(mockAnalysis);
    setAiRecommendation(
      `Based on your goals and the options provided, I recommend focusing on "${validOptions[0].text}" if you prioritize immediate results, or "${validOptions[1]?.text}" for long-term strategic positioning. Consider your current energy levels and available time when making this decision.`
    );
    setLoading(false);
  };

  const resetSimulator = () => {
    setQuestion("");
    setOptions([
      { id: "1", text: "" },
      { id: "2", text: "" },
    ]);
    setAnalysis(null);
    setAiRecommendation(null);
  };

  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto space-y-6">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <div className="flex items-center gap-3 mb-2">
          <div className="h-10 w-10 rounded-xl bg-chief-purple/10 flex items-center justify-center">
            <Brain className="h-5 w-5 text-chief-purple" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Decision Simulator</h1>
            <p className="text-sm text-muted-foreground">
              AI-powered analysis of your life decisions
            </p>
          </div>
        </div>
      </motion.div>

      {!analysis ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card rounded-xl p-6 space-y-6"
        >
          {/* Question Input */}
          <div className="space-y-2">
            <label className="text-sm font-medium">What decision are you facing?</label>
            <Textarea
              placeholder="e.g., Should I focus on learning AI or preparing for exams this month?"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              className="min-h-[80px] resize-none"
            />
          </div>

          {/* Options */}
          <div className="space-y-3">
            <label className="text-sm font-medium">Your options</label>
            {options.map((option, index) => (
              <div key={option.id} className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground w-6">
                  {String.fromCharCode(65 + index)}.
                </span>
                <Input
                  placeholder={`Option ${String.fromCharCode(65 + index)}`}
                  value={option.text}
                  onChange={(e) => updateOption(option.id, e.target.value)}
                  className="flex-1"
                />
                {options.length > 2 && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => removeOption(option.id)}
                    className="text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
            ))}
            {options.length < 4 && (
              <Button
                variant="outline"
                size="sm"
                onClick={addOption}
                className="gap-2"
              >
                <Plus className="h-4 w-4" />
                Add Option
              </Button>
            )}
          </div>

          {/* Analyze Button */}
          <Button
            onClick={analyzeDecision}
            disabled={loading}
            className="w-full bg-primary hover:bg-primary/90 gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Analyze Decision
              </>
            )}
          </Button>
        </motion.div>
      ) : (
        <AnimatePresence>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            {/* Question Summary */}
            <div className="glass-card rounded-xl p-4">
              <p className="text-sm text-muted-foreground">Your question:</p>
              <p className="font-medium">{question}</p>
            </div>

            {/* Analysis Cards */}
            <div className="grid md:grid-cols-2 gap-4">
              {analysis.map((item, i) => (
                <motion.div
                  key={item.option}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="glass-card rounded-xl p-5 space-y-4"
                >
                  <div className="flex items-center gap-2">
                    <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                      <span className="text-sm font-bold text-primary">
                        {String.fromCharCode(65 + i)}
                      </span>
                    </div>
                    <h3 className="font-semibold">{item.option}</h3>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <CheckCircle2 className="h-4 w-4 text-primary" />
                        <span className="text-xs font-medium text-primary">Pros</span>
                      </div>
                      <ul className="space-y-1">
                        {item.pros.map((pro, j) => (
                          <li key={j} className="text-xs text-muted-foreground flex items-start gap-2">
                            <span className="text-primary mt-1">•</span>
                            {pro}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <AlertTriangle className="h-4 w-4 text-chief-amber" />
                        <span className="text-xs font-medium text-chief-amber">Cons</span>
                      </div>
                      <ul className="space-y-1">
                        {item.cons.map((con, j) => (
                          <li key={j} className="text-xs text-muted-foreground flex items-start gap-2">
                            <span className="text-chief-amber mt-1">•</span>
                            {con}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="p-3 rounded-lg bg-secondary/50">
                      <div className="flex items-center gap-2 mb-1">
                        <TrendingUp className="h-3 w-3 text-chief-purple" />
                        <span className="text-xs font-medium">Impact</span>
                      </div>
                      <p className="text-xs text-muted-foreground">{item.impact}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* AI Recommendation */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="glass-card rounded-xl p-5"
            >
              <div className="flex items-center gap-2 mb-3">
                <Lightbulb className="h-5 w-5 text-chief-amber" />
                <h3 className="font-semibold">AI Chief Recommendation</h3>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {aiRecommendation}
              </p>
            </motion.div>

            {/* Reset Button */}
            <Button
              variant="outline"
              onClick={resetSimulator}
              className="w-full gap-2"
            >
              <ArrowRight className="h-4 w-4" />
              Analyze Another Decision
            </Button>
          </motion.div>
        </AnimatePresence>
      )}

      {/* Tips */}
      {!analysis && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="p-4 rounded-xl bg-primary/5 border border-primary/10"
        >
          <div className="flex items-start gap-3">
            <Lightbulb className="h-5 w-5 text-primary mt-0.5" />
            <div>
              <p className="text-sm font-medium text-primary mb-1">Pro Tip</p>
              <p className="text-xs text-muted-foreground">
                For best results, be specific about your options. Instead of "Learn 
                programming", try "Spend 2 hours daily learning Python for 3 months".
              </p>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
