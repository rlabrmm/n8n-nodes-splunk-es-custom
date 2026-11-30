import type { RequestPath as N8nRequestPath, RequestUrl as N8nRequestUrl } from 'n8n-workflow';
import * as workflow from 'n8n-workflow';
import { toPathSegment } from 'n8n-workflow';

/**
 * Request target helpers for n8n 2.46.4.
 *
 * n8n-workflow exports `requestPath`, `requestUrl`, and their classes from
 * version 2.48. Older instances do not expose them. These helpers keep the
 * same shape and encoding rules. When an older instance loads this module,
 * the helpers are installed on n8n-workflow so callers can use the standard
 * imports.
 */
abstract class RequestTarget {
	constructor(readonly value: string) {}

	toString() {
		return this.value;
	}

	toJSON() {
		return this.value;
	}
}

class Path extends RequestTarget {}
class Url extends RequestTarget {}

const SEGMENT_SAFE = /%(?:3A|40|3D|2C|24|26)/g;

function encodeSegment(value: unknown, isFirstSegment = false): string {
	if (value instanceof Path) return value.value;
	const encoded = toPathSegment(value).replace(SEGMENT_SAFE, decodeURIComponent);
	return isFirstSegment ? encoded.replaceAll(':', '%3A') : encoded;
}

/** Build a request path with encoded values. */
export function requestPath(strings: TemplateStringsArray, ...values: unknown[]): N8nRequestPath {
	let result = '';

	for (let i = 0; i < strings.length; i++) {
		const text = strings[i];
		result += text;
		if (i < values.length) {
			result += encodeSegment(values[i], !(result + text).includes('/'));
		}
	}

	return new Path(result) as unknown as N8nRequestPath;
}

function joinUrl(strings: TemplateStringsArray, values: unknown[]): string {
	let result = '';

	for (let i = 0; i < strings.length; i++) {
		result += strings[i];
		if (i < values.length) {
			const value = values[i];
			result += value instanceof Path || value instanceof Url ? value.value : String(value);
		}
	}

	return result;
}

/** Join a base URL and an already encoded path without changing either part. */
export function requestUrl(strings: TemplateStringsArray, ...values: unknown[]): N8nRequestUrl {
	return new Url(joinUrl(strings, values)) as unknown as N8nRequestUrl;
}

/**
 * n8n 2.46 request helpers accept only a string URL. The installed fallback
 * must return a string there, while newer instances use the object form.
 */
function legacyRequestUrl(strings: TemplateStringsArray, ...values: unknown[]): string {
	return joinUrl(strings, values);
}

type WorkflowTargets = {
	requestPath?: typeof requestPath;
	requestUrl?: typeof requestUrl;
};

const targets = workflow as unknown as WorkflowTargets;
if (!targets.requestPath) targets.requestPath = requestPath;
if (!targets.requestUrl) {
	targets.requestUrl = legacyRequestUrl as unknown as typeof requestUrl;
}
