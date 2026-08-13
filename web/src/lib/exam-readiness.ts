/**
 * Deterministic exam readiness from lesson progress + practice scores.
 * Weights: 40% lessons, 60% best practice (practice required for high readiness).
 */

export type ReadinessBand =
  | "not_started"
  | "building"
  | "on_track"
  | "nearly_ready"
  | "exam_ready";

export interface ExamReadinessInput {
  lessonPct: number;
  bestPracticePct: number | null;
  certStatus?: string | null;
}

export interface ExamReadiness {
  pct: number;
  band: ReadinessBand;
  label: string;
}

const BAND_LABELS: Record<ReadinessBand, string> = {
  not_started: "Not started",
  building: "Building foundation",
  on_track: "On track",
  nearly_ready: "Nearly ready",
  exam_ready: "Exam ready",
};

export function computeExamReadiness(input: ExamReadinessInput): ExamReadiness {
  const lessonPct = clampPct(input.lessonPct);
  const practice = input.bestPracticePct;
  const hasPractice = practice !== null && practice !== undefined;

  let pct: number;
  if (!hasPractice && lessonPct === 0) {
    pct = 0;
  } else if (!hasPractice) {
    // Lessons alone cannot claim exam readiness
    pct = Math.round(lessonPct * 0.4);
  } else {
    pct = Math.round(0.4 * lessonPct + 0.6 * clampPct(practice));
  }

  if (input.certStatus === "ready" && hasPractice && clampPct(practice) >= 80) {
    pct = Math.max(pct, 90);
  }

  const band = bandFor(pct, lessonPct, hasPractice);
  return { pct, band, label: BAND_LABELS[band] };
}

function bandFor(
  pct: number,
  lessonPct: number,
  hasPractice: boolean,
): ReadinessBand {
  if (pct === 0 && lessonPct === 0 && !hasPractice) return "not_started";
  if (pct >= 90) return "exam_ready";
  if (pct >= 80) return "nearly_ready";
  if (pct >= 50) return "on_track";
  return "building";
}

function clampPct(n: number): number {
  if (!Number.isFinite(n)) return 0;
  return Math.min(100, Math.max(0, Math.round(n)));
}
