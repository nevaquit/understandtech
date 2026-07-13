import { Router } from 'itty-router';
import type { Env } from './types';
import { AuthError } from './auth';
import { RateLimitError } from './cache';
import { UsageLimitError } from './usage';
import { handleHealth } from './routes/health';
import { handleTutor } from './routes/tutor';
import { handleGrade } from './routes/grade';
import { handleEmbed } from './routes/embed';
import { handleStudyPlan } from './routes/study-plan';
import { handleContent } from './routes/content';

const DEFAULT_ORIGINS = [
	'https://understandtech.app',
	'https://www.understandtech.app',
	'https://staging.understandtech.app',
];

const router = Router();

router.get('/health', () => handleHealth());
router.post('/tutor', (request: Request, env: Env, ctx: ExecutionContext) =>
	handleTutor(request, env, ctx),
);
router.post('/grade', (request: Request, env: Env, ctx: ExecutionContext) =>
	handleGrade(request, env, ctx),
);
router.post('/embed', (request: Request, env: Env) => handleEmbed(request, env));
router.post('/study-plan', (request: Request, env: Env, ctx: ExecutionContext) =>
	handleStudyPlan(request, env, ctx),
);
router.post('/content', (request: Request, env: Env, ctx: ExecutionContext) =>
	handleContent(request, env, ctx),
);
router.all('*', () => Response.json({ error: 'Not found' }, { status: 404 }));

function parseAllowedOrigins(env: Env): Set<string> {
	const origins = new Set(DEFAULT_ORIGINS);
	const raw = env.CORS_ALLOWED_ORIGINS?.trim();
	if (!raw) {
		return origins;
	}
	for (const origin of raw.split(',')) {
		const trimmed = origin.trim();
		if (trimmed) {
			origins.add(trimmed);
		}
	}
	return origins;
}

function corsHeaders(request: Request, env: Env): HeadersInit {
	const origin = request.headers.get('Origin');
	const allowed = parseAllowedOrigins(env);
	if (origin && allowed.has(origin)) {
		return {
			'Access-Control-Allow-Origin': origin,
			'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
			'Access-Control-Allow-Headers': 'Authorization, Content-Type',
			Vary: 'Origin',
		};
	}
	return {};
}

function withCors(response: Response, request: Request, env: Env): Response {
	const headers = new Headers(response.headers);
	for (const [key, value] of Object.entries(corsHeaders(request, env))) {
		headers.set(key, value);
	}
	return new Response(response.body, {
		status: response.status,
		statusText: response.statusText,
		headers,
	});
}

export default {
	async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
		if (request.method === 'OPTIONS') {
			return new Response(null, { status: 204, headers: corsHeaders(request, env) });
		}

		try {
			const response = await router.fetch(request, env, ctx);
			return withCors(response, request, env);
		} catch (error) {
			if (error instanceof AuthError) {
				return withCors(Response.json({ error: error.message }, { status: 401 }), request, env);
			}
			if (error instanceof RateLimitError || error instanceof UsageLimitError) {
				return withCors(Response.json({ error: error.message }, { status: 429 }), request, env);
			}
			const message = error instanceof Error ? error.message : 'Unexpected error';
			return withCors(Response.json({ error: message }, { status: 500 }), request, env);
		}
	},
} satisfies ExportedHandler<Env>;
