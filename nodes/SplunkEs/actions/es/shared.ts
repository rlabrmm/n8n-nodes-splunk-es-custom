import type { IDataObject, IExecuteFunctions } from 'n8n-workflow';
import type { RequestPath } from '../../transport/request-target';

import { extractItems } from '../../helpers/utils';
import { splunkEsRequest } from '../../transport';

/** Split a comma-separated string into trimmed, non-empty values. */
export function splitCsv(value: unknown): string[] {
	return String(value)
		.split(',')
		.map((part) => part.trim())
		.filter(Boolean);
}

/**
 * Page through a list endpoint until a short page arrives. Some list responses
 * include a total, but a short page marks the end for both response shapes.
 */
export async function collectAll(
	this: IExecuteFunctions,
	endpoint: RequestPath,
	qs: IDataObject,
	pageSize = 100,
): Promise<IDataObject[]> {
	const results: IDataObject[] = [];
	const maxPages = 1000;

	for (let page = 0; page < maxPages; page++) {
		const response = await splunkEsRequest.call(
			this,
			'GET',
			endpoint,
			{},
			{
				...qs,
				limit: pageSize,
				offset: page * pageSize,
			},
		);
		const items = extractItems(response);
		results.push(...items);

		if (items.length < pageSize) break;
	}

	return results;
}
