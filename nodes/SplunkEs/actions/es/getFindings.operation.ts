import type { IDataObject, IExecuteFunctions, INodeProperties } from 'n8n-workflow';

import { updateDisplayOptions } from '../../utils';
import { populate } from '../../helpers/utils';
import { esPath, splunkEsRequest } from '../../transport';
import { collectAll } from './shared';

const properties: INodeProperties[] = [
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
				displayName: 'Disposition',
				name: 'disposition',
				type: 'string',
				default: '',
				description:
					'Filter by disposition. Use the disposition label or the <code>disposition:&lt;ID&gt;</code> form.',
			},
			{
				displayName: 'Earliest Time',
				name: 'earliest',
				type: 'string',
				default: '',
				description: 'Start of the time range, as an epoch timestamp or a relative modifier',
			},
			{
				displayName: 'Fields',
				name: 'fields',
				type: 'string',
				default: '',
				description: 'Comma-separated list of fields to return',
			},
			{
				displayName: 'Latest Time',
				name: 'latest',
				type: 'string',
				default: '',
				description: 'End of the time range, as an epoch timestamp or a relative modifier',
			},
			{
				displayName: 'Owner',
				name: 'owner',
				type: 'string',
				default: '',
				description: 'Filter by the assignee of the finding',
			},
			{
				displayName: 'Rule Title',
				name: 'rule_title',
				type: 'string',
				default: '',
				description: 'Filter by the title of the detection rule',
			},
			{
				displayName: 'Sort',
				name: 'sort',
				type: 'string',
				default: '',
				placeholder: 'e.g. create_time:asc,status:desc',
				description: 'Comma-separated list of <code>field:asc|desc</code> pairs',
			},
			{
				displayName: 'Status',
				name: 'status',
				type: 'string',
				default: '',
				description: 'Filter by status. Separate multiple values with a comma.',
			},
			{
				displayName: 'Urgency',
				name: 'urgency',
				type: 'string',
				default: '',
				description: 'Filter by urgency. Separate multiple values with a comma.',
			},
		],
	},
];

const displayOptions = {
	show: {
		resource: ['es'],
		operation: ['getFindings'],
	},
};

export const description = updateDisplayOptions(displayOptions, properties);

export async function execute(
	this: IExecuteFunctions,
	i: number,
): Promise<IDataObject | IDataObject[]> {
	// GET /public/v2/findings

	const filters = this.getNodeParameter('filters', i) as IDataObject;
	const qs = {} as IDataObject;
	populate(filters, qs);

	const endpoint = esPath`/findings`;

	if (!this.getNodeParameter('returnAll', i)) {
		qs.limit = this.getNodeParameter('limit', i) as number;

		return await splunkEsRequest.call(this, 'GET', endpoint, {}, qs);
	}

	return await collectAll.call(this, endpoint, qs);
}
