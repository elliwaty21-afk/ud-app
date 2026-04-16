"use client"

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Sparkles, Loader2, Lightbulb, TrendingUp, CheckCircle2 } from "lucide-react";
import { aiProfitInsights, type AiProfitInsightsOutput } from "@/ai/flows/ai-profit-insights";
import { useToast } from "@/hooks/use-toast";

interface AIInsightsProps {
  totalRevenue: number;
  totalExpenses: number;
}

export function AIInsightsPanel({ totalRevenue, totalExpenses }: AIInsightsProps) {
  const [loading, setLoading] = useState(false);
  const [insight, setInsight] = useState<AiProfitInsightsOutput | null>(null);
  const { toast } = useToast();

  const generateInsight = async () => {
    if (totalRevenue === 0 && totalExpenses === 0) {
      toast({
        title: "data tidak mencukupi",
        description: "silakan masukkan data pendapatan atau pengeluaran terlebih dahulu.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const result = await aiProfitInsights({
        periodDescription: "periode saat ini",
        totalRevenue,
        totalExpenses,
        additionalContext: "bisnis skala menengah yang sedang berkembang",
      });
      setInsight(result);
    } catch (error) {
      console.error(error);
      toast({
        title: "gagal memuat insight",
        description: "terjadi kesalahan saat menghubungi asisten ai. coba lagi nanti.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="border-accent/30 border bg-gradient-to-br from-white to-accent/[0.1] shadow-sm overflow-hidden no-uppercase">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <CardTitle className="text-lg flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-accent-foreground/70" /> asisten cerdas ai
            </CardTitle>
            <CardDescription>dapatkan analisis mendalam dari data keuangan anda</CardDescription>
          </div>
          {!insight && (
            <Button 
              onClick={generateInsight} 
              disabled={loading}
              className="bg-primary hover:bg-primary/90"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> menganalisis...
                </>
              ) : (
                "generate insight"
              )}
            </Button>
          )}
        </div>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {!insight && !loading && (
          <div className="py-8 text-center text-muted-foreground italic border-2 border-dashed border-muted rounded-xl">
            klik tombol di atas untuk mendapatkan rekomendasi bisnis strategis
          </div>
        )}

        {loading && (
          <div className="space-y-4">
            <div className="h-4 w-full bg-muted animate-pulse rounded" />
            <div className="h-4 w-3/4 bg-muted animate-pulse rounded" />
            <div className="h-4 w-5/6 bg-muted animate-pulse rounded" />
          </div>
        )}

        {insight && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
            <div className="p-4 bg-accent/20 rounded-lg border border-accent/30">
              <h4 className="font-semibold text-accent-foreground mb-2 flex items-center gap-2 uppercase text-[10px] tracking-widest no-uppercase">
                ringkasan profitabilitas
              </h4>
              <p className="text-sm leading-relaxed text-primary/80">{insight.summary}</p>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-3">
                <h4 className="font-semibold text-sm flex items-center gap-2">
                  <Lightbulb className="h-4 w-4 text-amber-500" /> insight bisnis
                </h4>
                <ul className="space-y-2">
                  {insight.keyInsights.map((item, i) => (
                    <li key={i} className="text-sm flex gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-accent-foreground/40 mt-2 shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="space-y-3">
                <h4 className="font-semibold text-sm flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-emerald-500" /> rekomendasi strategis
                </h4>
                <ul className="space-y-2">
                  {insight.strategicRecommendations.map((item, i) => (
                    <li key={i} className="text-sm flex gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}
      </CardContent>
      {insight && (
        <CardFooter className="bg-muted/30 py-3 flex justify-end">
          <Button variant="ghost" size="sm" onClick={() => setInsight(null)}>
            reset analisis
          </Button>
        </CardFooter>
      )}
    </Card>
  );
}