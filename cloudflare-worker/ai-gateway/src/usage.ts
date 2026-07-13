import type { Env } from './types';

export type UsageTier = 'standard' | 'premium';

export class UsageLimitError extends Error {
	status = 429;
}

const SECONDS_PER_DAY = 86_400;

/**
 * Rough token estimate (~4 characters per token).
 */
export function estimateTokens(text: string): number {
	if (!text) {
		return 0;
	}
	return Math.max(1, Math.ceil(text.length / 4));
}

/**
 * Daily token budget for a subscription tier.
 */
export function getDailyBudget(env: Env, tier: UsageTier): number {
	if (tier === 'premium') {
		return parseInt(env.DAILY_TOKEN_BUDGET_PREMIUM, 10) || 200_000;
	}
	return parseInt(env.DAILY_TOKEN_BUDGET_STANDARD, 10) || 50_000;
}

function usageKey(userId: string, date: string): string {
	return `usage:${userId}:${date}`;
}

function todayUtc(): string {
	return new Date().toISOString().slice(0, 10);
}

function secondsUntilEndOfUtcDay(): number {
	const now = new Date();
	const end = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1);
	return Math.max(60, Math.floor((end - now.getTime()) / 1000));
}

async function getDailyUsage(env: Env, userId: string): Promise<number> {
	const raw = await env.PROMPT_CACHE.get(usageKey(userId, todayUtc()));
	return raw ? parseInt(raw, 10) : 0;
}

/**
 * Reject the request when the estimated prompt would exceed the daily budget.
 */
export async function checkUsageBudget(
	env: Env,
	userId: string,
	tier: UsageTier,
	estimatedPromptTokens: number,
): Promise<void> {
	const budget = getDailyBudget(env, tier);
	const current = await getDailyUsage(env, userId);
	if (current + estimatedPromptTokens > budget) {
		throw new UsageLimitError('Daily token budget exceeded');
	}
}

export interface TokenUsage {
	promptTokens: number;
	completionTokens: number;
	totalTokens: number;
}

/**
 * Persist actual token usage after an LLM call (or cache replay estimate).
 */
export async function recordUsage(env: Env, userId: string, tokens: number): Promise<void> {
	if (tokens <= 0) {
		return;
	}
	const key = usageKey(userId, todayUtc());
	const current = await getDailyUsage(env, userId);
	await env.PROMPT_CACHE.put(key, String(current + tokens), {
		expirationTtl: secondsUntilEndOfUtcDay(),
	});
}

/**
 * Build usage breakdown from prompt and completion text.
 */
export function buildTokenUsage(promptText: string, completionText: string): TokenUsage {
	const promptTokens = estimateTokens(promptText);
	const completionTokens = estimateTokens(completionText);
	return {
		promptTokens,
		completionTokens,
		totalTokens: promptTokens + completionTokens,
	};
}
