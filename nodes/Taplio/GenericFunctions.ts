import type {
	IDataObject,
	IExecuteFunctions,
	IHttpRequestMethods,
	IHttpRequestOptions,
	ILoadOptionsFunctions,
	IPollFunctions,
	JsonObject,
} from 'n8n-workflow';
import { NodeApiError } from 'n8n-workflow';

export const TAPLIO_BASE_URL = 'https://api.taplio.com/v1';

type TaplioContext = IExecuteFunctions | ILoadOptionsFunctions | IPollFunctions;

export interface TaplioResponse {
	data: unknown;
	meta: IDataObject;
}

/** The API rejects empty optional query values, so drop them before sending. */
export function cleanQuery(qs: IDataObject): IDataObject {
	const out: IDataObject = {};
	for (const [key, value] of Object.entries(qs)) {
		if (value === undefined || value === null) continue;
		if (typeof value === 'string' && value.trim() === '') continue;
		if (Array.isArray(value)) {
			const values = value
				.map((v) => (typeof v === 'string' ? v.trim() : v))
				.filter((v) => v !== '' && v !== undefined && v !== null);
			if (values.length) out[key] = values as IDataObject[];
			continue;
		}
		out[key] = typeof value === 'string' ? value.trim() : value;
	}
	return out;
}

/**
 * Calls the Taplio API. Every response is wrapped in `{ data, meta }` and every error in
 * `{ error: { code, message, details } }`; this unwraps the first and turns the second
 * into a readable node error.
 */
export async function taplioApiRequest(
	this: TaplioContext,
	method: IHttpRequestMethods,
	path: string,
	body?: IDataObject,
	qs?: IDataObject,
	itemIndex?: number,
): Promise<TaplioResponse> {
	const options: IHttpRequestOptions = {
		method,
		url: `${TAPLIO_BASE_URL}${path}`,
		qs: cleanQuery(qs ?? {}),
		arrayFormat: 'repeat',
		headers: { Accept: 'application/json' },
		json: true,
		returnFullResponse: true,
		ignoreHttpStatusErrors: true,
	};
	if (body !== undefined) options.body = body;

	const response = (await this.helpers.httpRequestWithAuthentication.call(
		this,
		'taplioApi',
		options,
	)) as { statusCode: number; body: unknown };

	const payload =
		response.body && typeof response.body === 'object' ? (response.body as IDataObject) : {};

	if (response.statusCode >= 400) {
		const error = (payload.error ?? {}) as IDataObject;
		const details = (error.details ?? {}) as IDataObject;
		const fields = Array.isArray(details.fields) ? (details.fields as IDataObject[]) : [];
		const fieldMessages = fields
			.map((f) => [f.path, f.message].filter(Boolean).join(': '))
			.filter(Boolean)
			.join('; ');
		throw new NodeApiError(this.getNode(), payload as JsonObject, {
			message: (error.message as string) || `Taplio API returned status ${response.statusCode}`,
			description: fieldMessages || (error.code as string) || undefined,
			httpCode: String(response.statusCode),
			itemIndex,
		});
	}

	const hasEnvelope = Object.prototype.hasOwnProperty.call(payload, 'data');
	return {
		data: hasEnvelope ? payload.data : (response.body ?? null),
		meta: (payload.meta as IDataObject) ?? {},
	};
}

/** Reads a list endpoint, following `meta.next_cursor` until the limit or the end. */
export async function taplioApiRequestAll(
	this: TaplioContext,
	path: string,
	qs: IDataObject,
	returnAll: boolean,
	limit: number,
	itemIndex?: number,
	pageSize = 50,
): Promise<IDataObject[]> {
	const results: IDataObject[] = [];
	let cursor: string | undefined;
	do {
		const remaining = returnAll ? pageSize : Math.min(pageSize, limit - results.length);
		const { data, meta } = await taplioApiRequest.call(
			this,
			'GET',
			path,
			undefined,
			{ ...qs, limit: remaining, cursor },
			itemIndex,
		);
		if (Array.isArray(data)) results.push(...(data as IDataObject[]));
		cursor = meta.has_more ? (meta.next_cursor as string | undefined) : undefined;
	} while (cursor && (returnAll || results.length < limit));
	return returnAll ? results : results.slice(0, limit);
}

/** Accepts a LinkedIn profile URL or a bare username and returns the username. */
export function toLinkedInUsername(value: string): string {
	const raw = String(value).trim();
	const match = raw.match(/linkedin\.com\/in\/([^/?#]+)/i);
	return decodeURIComponent(match ? match[1] : raw.replace(/\/+$/, ''));
}

/** Analytics endpoints take dates as YYYY-MM-DD only. */
export function toDateOnly(value: unknown): string | undefined {
	if (value === undefined || value === null) return undefined;
	const text = String(value).trim();
	if (!text) return undefined;
	const match = text.match(/^\d{4}-\d{2}-\d{2}/);
	if (match) return match[0];
	const parsed = new Date(text);
	return Number.isNaN(parsed.getTime()) ? text : parsed.toISOString().slice(0, 10);
}

function timeZoneOffsetMs(utcMs: number, timeZone: string): number {
	const parts = new Intl.DateTimeFormat('en-US', {
		timeZone,
		hourCycle: 'h23',
		year: 'numeric',
		month: '2-digit',
		day: '2-digit',
		hour: '2-digit',
		minute: '2-digit',
		second: '2-digit',
	}).formatToParts(new Date(utcMs));
	const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
	const asUtc = Date.UTC(
		get('year'),
		get('month') - 1,
		get('day'),
		get('hour'),
		get('minute'),
		get('second'),
	);
	return asUtc - Math.floor(utcMs / 1000) * 1000;
}

/**
 * Turns a date-time parameter into an ISO 8601 UTC string. A value without a time zone
 * (the n8n date picker gives `2027-01-15T09:00:00`) is read in the workflow time zone.
 */
export function toIsoDateTime(value: unknown, timeZone: string): string {
	const text = String(value ?? '').trim();
	if (!text) return text;
	if (/(Z|[+-]\d{2}:?\d{2})$/i.test(text)) {
		const parsed = new Date(text);
		return Number.isNaN(parsed.getTime()) ? text : parsed.toISOString();
	}
	const m = text.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?)?$/);
	if (!m) {
		const parsed = new Date(text);
		return Number.isNaN(parsed.getTime()) ? text : parsed.toISOString();
	}
	const wall = Date.UTC(
		Number(m[1]),
		Number(m[2]) - 1,
		Number(m[3]),
		Number(m[4] ?? 0),
		Number(m[5] ?? 0),
		Number(m[6] ?? 0),
	);
	let utc = wall - timeZoneOffsetMs(wall, timeZone);
	utc = wall - timeZoneOffsetMs(utc, timeZone);
	return new Date(utc).toISOString();
}

/** Short one-line label for dropdowns built from post or comment text. */
export function preview(text: unknown, max = 80): string {
	const oneLine = String(text ?? '')
		.replace(/\s+/g, ' ')
		.trim();
	return oneLine.length > max ? `${oneLine.slice(0, max - 3)}...` : oneLine || '(empty)';
}
