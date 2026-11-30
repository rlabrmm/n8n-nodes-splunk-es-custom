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
			maxValue: 500,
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
				displayName: 'Exclude Sources',
				name: 'exclude_sources',
				type: 'string',
				default: '',
				description:
					'Comma-separated list of history sources to exclude, such as <code>automation</code>',
			},
			{
				displayName: 'Include Findings',
				name: 'include_findings',
				type: 'boolean',
				default: false,
				description: 'Whether to include history records that come from findings',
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
		operation: ['getHistory'],
	},
};

export const description = updateDisplayOptions(displayOptions, properties);

export async function execute(
	this: IExecuteFunctions,
	i: number,
): Promise<IDataObject | IDataObject[]> {
	// GET /public/v2/investigations/{id}/history

	const id = this.getNodeParameter('esRecordId', i, '', { extractValue: true }) as string;
	const filters = this.getNodeParameter('filters', i) as IDataObject;
	const findingTime = this.getNodeParameter('findingTime', i, '') as string;

	const qs = {} as IDataObject;
	populate(filters, qs);
	if (findingTime) qs.finding_time = findingTime;

	const endpoint = esPath`/investigations/${id}/history`;

	if (!this.getNodeParameter('returnAll', i)) {
		qs.limit = this.getNodeParameter('limit', i) as number;

		return await splunkEsRequest.call(this, 'GET', endpoint, {}, qs);
	}

	return await collectAll.call(this, endpoint, qs);
}
