import type { IDataObject } from 'n8n-workflow';

export function populate(source: IDataObject, destination: IDataObject) {
	if (Object.keys(source).length) {
		Object.assign(destination, source);
	}
}

/** Read the record list from either an `{ items: [] }` object or a bare array. */
export function extractItems(response: IDataObject | IDataObject[]): IDataObject[] {
	if (Array.isArray(response)) return response;

	const items = response.items;

	return Array.isArray(items) ? (items as IDataObject[]) : [];
}
