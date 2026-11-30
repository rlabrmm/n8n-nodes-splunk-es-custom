import type { IDataObject, IExecuteFunctions, INodeProperties } from 'n8n-workflow';

import { updateDisplayOptions } from '../../utils';
import { esFindingRLC } from '../../descriptions';
import { populate } from '../../helpers/utils';
import { esPath, splunkEsRequest } from '../../transport';

const properties: INodeProperties[] = [
	esFindingRLC,
	{
		displayName: 'Options',
		name: 'options',
		type: 'collection',
		placeholder: 'Add option',
		default: {},
		options: [
			{
				displayName: 'Earliest Time',
				name: 'earliest',
				type: 'string',
				default: '',
				description:
					'Start of the time range, as an epoch timestamp, an ISO 8601 value, or a relative modifier such as <code>-24h</code>',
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
				description:
					'End of the time range, as an epoch timestamp, an ISO 8601 value, or a relative modifier such as <code>now</code>',
			},
		],
	},
];

const displayOptions = {
	show: {
		resource: ['es'],
		operation: ['getFinding'],
	},
};

export const description = updateDisplayOptions(displayOptions, properties);

export async function execute(
	this: IExecuteFunctions,
	i: number,
): Promise<IDataObject | IDataObject[]> {
	// GET /public/v2/findings/{id}

	const id = this.getNodeParameter('esFindingId', i, '', { extractValue: true }) as string;
	const options = this.getNodeParameter('options', i) as IDataObject;

	const qs = {} as IDataObject;
	populate(options, qs);

	const endpoint = esPath`/findings/${id}`;
	const returnData = await splunkEsRequest.call(this, 'GET', endpoint, {}, qs);

	return returnData;
}
