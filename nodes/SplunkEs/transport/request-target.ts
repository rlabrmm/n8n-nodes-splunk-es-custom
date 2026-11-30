import { toPathSegment } from 'n8n-workflow';

export class RequestPath {
	constructor(readonly value: string) {}
}

export function requestPath(strings: TemplateStringsArray, ...values: unknown[]): RequestPath {
	let path = strings[0];
	for (const [index, value] of values.entries()) {
		if (value instanceof RequestPath) {
			path += value.value;
		} else {
			const segment = toPathSegment(value).replace(/%(?:3A|40|3D|2C|24|26)/g, decodeURIComponent);
			path += path.includes('/') ? segment : segment.replaceAll(':', '%3A');
		}
		path += strings[index + 1];
	}
	return new RequestPath(path);
}
