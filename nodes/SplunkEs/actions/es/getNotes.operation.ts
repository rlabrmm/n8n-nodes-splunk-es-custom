import type { IDataObject, IExecuteFunctions, INodeProperties } from 'n8n-workflow';

import { updateDisplayOptions } from '../../utils';
import { esRecordRLC } from '../../descriptions';
import { populate } from '../../helpers/utils';
import { esPath, splunkEsRequest } from '../../transport';
import { collectAll } from './shared';

const properties: INodeProperties[] = [
	esRecordRLC,
	{
		displayName: 'Return All',
		name: 'returnAll',
		type: 'boolean',
		default: false,
		description: 'Whether to return all results or only up to a given limit',
	},
	{
		displayName: 'Limit',
		name: 'limit',
		type: 'number',
		default: 50,
		description: 'Max number of results to return',
		typeOptions: {
			minValue: 1,
		},
		displayOptions: {
			show: {
				returnAll: [false],
			},
		},
	},
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'collection',
		placeholder: 'Add filter',
		default: {},
		options: [
			{
				displayName: 'Search',
				name: 'search',
				type: 'string',
				default: '',
				description: 'Free-text search across the note title and content',
			},
			{
				displayName: 'Sort',
				name: 'sort',
				type: 'string',
				default: '',
				placeholder: 'e.g. create_time:1',
				description: 'Sort expression for the notes',
			},
			{
				displayName: 'Type',
				name: 'type',
				type: 'options',
				default: 'All',
				options: [
					{ name: 'All', value: 'All' },
					{ name: 'Incident', value: 'Incident' },
					{ name: 'Task', value: 'Task' },
				],
				description: 'Which note types to return',
			},
		],
	},
	{
		displayName: 'Finding Time',
		name: 'findingTime',
		type: 'string',
		default: '',
		description:
			'Time of the finding occurrence, when the finding event ID maps to more than one record',
	},
];

const displayOptions = {
	show: {
		resource: ['es'],
		operation: ['getNotes'],
	},
};

export const description = updateDisplayOptions(displayOptions, properties);

export async function execute(
	this: IExecuteFunctions,
	i: number,
): Promise<IDataObject | IDataObject[]> {
	// GET /public/v2/investigations/{id}/notes

	const id = this.getNodeParameter('esRecordId', i, '', { extractValue: true }) as string;
	const filters = this.getNodeParameter('filters', i) as IDataObject;
	const findingTime = this.getNodeParameter('findingTime', i, '') as string;

	const qs = {} as IDataObject;
	populate(filters, qs);
	if (findingTime) qs.finding_time = findingTime;

	const endpoint = esPath`/investigations/${id}/notes`;

	if (!this.getNodeParameter('returnAll', i)) {
		qs.limit = this.getNodeParameter('limit', i) as number;

		return await splunkEsRequest.call(this, 'GET', endpoint, {}, qs);
	}

	return await collectAll.call(this, endpoint, qs);
}
