import { useMemo } from "react";
import { useFocusSessions } from "./useFocusSessions";

export interface HourlyPattern {
  hour: number;
  label: string;
  totalMinutes: number;
  sessionsCount: number;
  avgMinutes: number;
}

export interface EnergyAnalysis {
  hourlyPatterns: HourlyPattern[];
  peakHours: string[];
  lowHours: string[];
  recommendation: string;
}

export function useEnergyPatterns(days = 30): EnergyAnalysis {
  const { data: sessions } = useFocusSessions(days);

  return useMemo(() => {
    const hourMap: Record<number, { total: number; count: number }> = {};

    sessions?.forEach((s) => {
      const hour = new Date(s.started_at).getHours();
      if (!hourMap[hour]) hourMap[hour] = { total: 0, count: 0 };
      hourMap[hour].total += s.duration_minutes;
      hourMap[hour].count += 1;
    });

    const hourlyPatterns: HourlyPattern[] = Array.from({ length: 24 }, (_, h) => {
      const data = hourMap[h] || { total: 0, count: 0 };
      const period = h < 12 ? "am" : "pm";
      const displayHour = h === 0 ? 12 : h > 12 ? h - 12 : h;
      return {
        hour: h,
        label: `${displayHour}${period}`,
        totalMinutes: data.total,
        sessionsCount: data.count,
        avgMinutes: data.count ? Math.round(data.total / data.count) : 0,
      };
    });

    const sorted = [...hourlyPatterns].filter((h) => h.totalMinutes > 0).sort((a, b) => b.totalMinutes - a.totalMinutes);
    const peakHours = sorted.slice(0, 3).map((h) => h.label);
    const activeLow = sorted.slice(-3).map((h) => h.label);

    let recommendation = "Not enough data yet. Complete more focus sessions to detect patterns.";
    if (sorted.length >= 3) {
      const peakStr = peakHours.join(", ");
      const isPeakMorning = sorted[0].hour >= 6 && sorted[0].hour < 12;
      const isPeakAfternoon = sorted[0].hour >= 12 && sorted[0].hour < 17;
      recommendation = isPeakMorning
        ? `You're a morning person. Peak focus at ${peakStr}. Schedule deep work before noon.`
        : isPeakAfternoon
        ? `Afternoon powerhouse. Peak focus at ${peakStr}. Protect this time for complex tasks.`
        : `Night owl detected. Peak focus at ${peakStr}. Align your hardest work to these hours.`;
    }

    return {
      hourlyPatterns,
      peakHours,
      lowHours: activeLow,
      recommendation,
    };
  }, [sessions]);
}
