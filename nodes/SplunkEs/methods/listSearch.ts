import type { IDataObject, ILoadOptionsFunctions, INodeListSearchResult } from 'n8n-workflow';

import { extractItems } from '../helpers/utils';
import { esPath, splunkEsRequest } from '../transport';

function matchesFilter(entry: IDataObject, fields: string[], filter?: string): boolean {
	if (!filter) return true;

	const needle = filter.toLowerCase();

	return fields.some((field) => {
		const value = entry[field];

		return typeof value === 'string' && value.toLowerCase().includes(needle);
	});
}

export async function searchEsFindings(
	this: ILoadOptionsFunctions,
	filter?: string,
): Promise<INodeListSearchResult> {
	const response = await splunkEsRequest.call(this, 'GET', esPath`/findings`, {}, { limit: 100 });
	const items = extractItems(response);

	return {
		results: items
			.filter((entry) =>
				matchesFilter(entry, ['rule_title', 'event_id', 'owner', 'risk_object'], filter),
			)
			.map((entry) => ({
				name: (entry.rule_title as string) || (entry.event_id as string),
				value: entry.event_id as string,
			})),
	};
}

export async function searchEsInvestigations(
	this: ILoadOptionsFunctions,
	filter?: string,
): Promise<INodeListSearchResult> {
	const response = await splunkEsRequest.call(
		this,
		'GET',
		esPath`/investigations`,
		{},
		{ limit: 100, sort: 'update_time:desc' },
	);
	const items = extractItems(response);

	return {
		results: items
			.filter((entry) =>
				matchesFilter(entry, ['name', 'investigation_id', 'investigation_guid', 'owner'], filter),
			)
			.map((entry) => ({
				name: `${entry.name as string} (${entry.investigation_id as string})`,
				value: entry.investigation_guid as string,
			})),
	};
}

export async function searchEsRecords(
	this: ILoadOptionsFunctions,
	filter?: string,
): Promise<INodeListSearchResult> {
	const [findingsResponse, investigationsResponse] = await Promise.all([
		splunkEsRequest.call(this, 'GET', esPath`/findings`, {}, { limit: 100 }),
		splunkEsRequest.call(
			this,
			'GET',
			esPath`/investigations`,
			{},
			{ limit: 100, sort: 'update_time:desc' },
		),
	]);

	const findings = extractItems(findingsResponse)
		.filter((entry) => matchesFilter(entry, ['rule_title', 'event_id', 'owner'], filter))
		.map((entry) => ({
			name: `Finding: ${(entry.rule_title as string) || (entry.event_id as string)}`,
			value: entry.event_id as string,
		}));

	const investigations = extractItems(investigationsResponse)
		.filter((entry) =>
			matchesFilter(entry, ['name', 'investigation_id', 'investigation_guid', 'owner'], filter),
		)
		.map((entry) => ({
			name: `Investigation: ${entry.name as string}`,
			value: entry.investigation_guid as string,
		}));

	return { results: [...investigations, ...findings] };
}
