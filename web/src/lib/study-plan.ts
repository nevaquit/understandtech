/**
 * Deterministic weekly study plan from remaining lessons (+ optional practice).
 * No LLM — spreads incomplete lessons across weekdays at a steady pace.
 */

export type StudyPlanItem = {
  type: "lesson" | "practice";
  title: string;
  slug: string;
  href: string;
  minutes: number;
};

export type StudyPlanDay = {
  dayLabel: string;
  date: string;
  items: StudyPlanItem[];
};

export type StudyPlanWeek = {
  week: number;
  label: string;
  days: StudyPlanDay[];
};

export type StudyPlanPayload = {
  courseSlug: string;
  courseTitle: string;
  generatedAt: string;
  lessonsRemaining: number;
  weeks: StudyPlanWeek[];
};

export type LessonForPlan = {
  id: string;
  slug: string;
  title: string;
  sortOrder: number;
};

const WEEKDAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri"] as const;
const LESSON_MINUTES = 25;
const PRACTICE_MINUTES = 30;
/** Cap lessons scheduled per weekday so a week stays realistic. */
const MAX_LESSONS_PER_DAY = 2;
/** Cap total weeks in one plan (learner regenerates after progress). */
const MAX_WEEKS = 4;

function startOfWeekMonday(d: Date): Date {
  const out = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  const dow = out.getUTCDay(); // 0 Sun … 6 Sat
  const delta = dow === 0 ? -6 : 1 - dow;
  out.setUTCDate(out.getUTCDate() + delta);
  return out;
}

function isoDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function weekLabel(monday: Date): string {
  const opts: Intl.DateTimeFormatOptions = {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  };
  return `Week of ${monday.toLocaleDateString("en-US", opts)}`;
}

/**
 * Build a multi-week weekday plan from incomplete lessons.
 * Practice quiz is scheduled on the last Friday that has work (or week 1 Friday).
 */
export function buildWeeklyStudyPlan(input: {
  courseSlug: string;
  courseTitle: string;
  lessons: LessonForPlan[];
  completedIds: Set<string>;
  hasPractice: boolean;
  now?: Date;
}): StudyPlanPayload {
  const now = input.now ?? new Date();
  const remaining = [...input.lessons]
    .filter((l) => !input.completedIds.has(l.id))
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const weeks: StudyPlanWeek[] = [];
  let cursor = 0;
  let weekStart = startOfWeekMonday(now);

  while (cursor < remaining.length && weeks.length < MAX_WEEKS) {
    const days: StudyPlanDay[] = [];
    for (let di = 0; di < 5; di++) {
      const dayDate = new Date(weekStart);
      dayDate.setUTCDate(weekStart.getUTCDate() + di);
      const items: StudyPlanItem[] = [];
      for (let n = 0; n < MAX_LESSONS_PER_DAY && cursor < remaining.length; n++) {
        const lesson = remaining[cursor++];
        items.push({
          type: "lesson",
          title: lesson.title,
          slug: lesson.slug,
          href: `/courses/${input.courseSlug}/lessons/${lesson.slug}`,
          minutes: LESSON_MINUTES,
        });
      }
      days.push({
        dayLabel: WEEKDAY_LABELS[di],
        date: isoDate(dayDate),
        items,
      });
    }
    weeks.push({
      week: weeks.length + 1,
      label: weekLabel(weekStart),
      days,
    });
    weekStart = new Date(weekStart);
    weekStart.setUTCDate(weekStart.getUTCDate() + 7);
  }

  if (input.hasPractice) {
    const targetWeek = weeks[weeks.length - 1] ?? null;
    if (!targetWeek) {
      // No lessons left — still suggest a practice refresh this week
      const monday = startOfWeekMonday(now);
      const friday = new Date(monday);
      friday.setUTCDate(monday.getUTCDate() + 4);
      weeks.push({
        week: 1,
        label: weekLabel(monday),
        days: WEEKDAY_LABELS.map((label, di) => {
          const d = new Date(monday);
          d.setUTCDate(monday.getUTCDate() + di);
          const items: StudyPlanItem[] =
            di === 4
              ? [
                  {
                    type: "practice",
                    title: "Practice quiz",
                    slug: "practice",
                    href: `/courses/${input.courseSlug}/practice`,
                    minutes: PRACTICE_MINUTES,
                  },
                ]
              : [];
          return { dayLabel: label, date: isoDate(d), items };
        }),
      });
    } else {
      const friday = targetWeek.days[4];
      friday.items.push({
        type: "practice",
        title: "Practice quiz",
        slug: "practice",
        href: `/courses/${input.courseSlug}/practice`,
        minutes: PRACTICE_MINUTES,
      });
    }
  }

  // Drop empty weeks (can happen if only practice was added and we already had weeks)
  const nonEmpty = weeks.filter((w) => w.days.some((d) => d.items.length > 0));

  return {
    courseSlug: input.courseSlug,
    courseTitle: input.courseTitle,
    generatedAt: now.toISOString(),
    lessonsRemaining: remaining.length,
    weeks: nonEmpty,
  };
}

export function parseStudyPlanJson(raw: string): StudyPlanPayload | null {
  try {
    const parsed = JSON.parse(raw) as StudyPlanPayload;
    if (!parsed?.courseSlug || !Array.isArray(parsed.weeks)) return null;
    return parsed;
  } catch {
    return null;
  }
}
