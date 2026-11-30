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
				displayName: 'Owner',
				name: 'owner',
				type: 'string',
				default: '',
				description: 'Filter by the assignee of the investigation',
			},
			{
				displayName: 'Risk Object',
				name: 'normalized_risk_object',
				type: 'string',
				default: '',
				description: 'Filter by the normalized risk object',
			},
			{
				displayName: 'Risk Object Type',
				name: 'risk_object_type',
				type: 'string',
				default: '',
				description:
					'Filter by the risk object type, such as <code>user</code> or <code>system</code>',
			},
			{
				displayName: 'Sensitivity',
				name: 'sensitivity',
				type: 'options',
				default: '',
				options: [
					{ name: 'Amber', value: 'Amber' },
					{ name: 'Green', value: 'Green' },
					{ name: 'Not Specified', value: '' },
					{ name: 'Red', value: 'Red' },
					{ name: 'Unassigned', value: 'Unassigned' },
					{ name: 'White', value: 'White' },
				],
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
				description: 'Filter by status',
			},
			{
				displayName: 'Urgency',
				name: 'urgency',
				type: 'string',
				default: '',
				description: 'Filter by urgency',
			},
		],
	},
];

const displayOptions = {
	show: {
		resource: ['es'],
		operation: ['getInvestigations'],
	},
};

export const description = updateDisplayOptions(displayOptions, properties);

export async function execute(
	this: IExecuteFunctions,
	i: number,
): Promise<IDataObject | IDataObject[]> {
	// GET /public/v2/investigations

	const filters = this.getNodeParameter('filters', i) as IDataObject;
	const qs = {} as IDataObject;
	populate(filters, qs);

	const endpoint = esPath`/investigations`;

	if (!this.getNodeParameter('returnAll', i)) {
		qs.limit = this.getNodeParameter('limit', i) as number;

		return await splunkEsRequest.call(this, 'GET', endpoint, {}, qs);
	}

	return await collectAll.call(this, endpoint, qs);
}
