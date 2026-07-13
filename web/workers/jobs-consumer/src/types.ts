export type JobType = "email.send" | "cert.generate" | "stats.refresh";

export interface JobMessage {
  type: JobType;
  id: string;
  payload: Record<string, string | number | boolean>;
}
