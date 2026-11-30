import type { IDataObject, IExecuteFunctions, INodeProperties } from 'n8n-workflow';

import { updateDisplayOptions } from '../../utils';
import { esRecordRLC } from '../../descriptions';
import { esPath, resolveCurrentUsername, splunkEsRequest } from '../../transport';

const properties: INodeProperties[] = [
	esRecordRLC,
	{
		displayName: 'Assign To',
		name: 'assigneeType',
		type: 'options',
		default: 'self',
		options: [
			{
				name: 'Myself',
				value: 'self',
				description: 'Assign the record to the authenticated Splunk user',
			},
			{
				name: 'Another User',
				value: 'user',
				description: 'Assign the record to a named user',
			},
		],
	},
	{
		displayName: 'Assignee Name or ID',
		name: 'assignee',
		type: 'options',
		default: '',
		required: true,
		typeOptions: {
			loadOptionsMethod: 'getEsAssignees',
		},
		displayOptions: {
			show: {
				assigneeType: ['user'],
			},
		},
		description:
			'Choose from the list, or specify an ID using an <a href="https://docs.n8n.io/code/expressions/">expression</a>',
	},
];

const displayOptions = {
	show: {
		resource: ['es'],
		operation: ['assign'],
	},
};

export const description = updateDisplayOptions(displayOptions, properties);

export async function execute(
	this: IExecuteFunctions,
	i: number,
): Promise<IDataObject | IDataObject[]> {
	// POST /public/v2/investigations/bulk_update

	const id = this.getNodeParameter('esRecordId', i, '', { extractValue: true }) as string;
	const assigneeType = this.getNodeParameter('assigneeType', i) as string;

	const owner =
		assigneeType === 'self'
			? await resolveCurrentUsername.call(this)
			: (this.getNodeParameter('assignee', i) as string);

	const body = {
		record_ids: [id],
		owner,
	} as IDataObject;

	const endpoint = esPath`/investigations/bulk_update`;
	const returnData = await splunkEsRequest.call(this, 'POST', endpoint, body);

	return returnData;
}
