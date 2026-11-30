import type { IDataObject, IExecuteFunctions, INodeProperties } from 'n8n-workflow';

import { updateDisplayOptions } from '../../utils';
import { esQueueRLC } from '../../descriptions';
import { populate } from '../../helpers/utils';
import { esPath, splunkEsRequest } from '../../transport';
import { splitCsv } from './shared';

const properties: INodeProperties[] = [
	{
		displayName: 'Name',
		name: 'name',
		type: 'string',
		required: true,
		default: '',
		description: 'Name of the investigation',
	},
	{
		displayName: 'Description',
		name: 'description',
		type: 'string',
		typeOptions: {
			rows: 2,
		},
		default: '',
		description: 'Description of the investigation',
	},
	{
		displayName: 'Additional Fields',
		name: 'additionalFields',
		type: 'collection',
		placeholder: 'Add field',
		default: {},
		options: [
			{
				displayName: 'Disposition',
				name: 'disposition',
				type: 'string',
				default: '',
				description:
					'Initial disposition. Use the disposition label or the <code>disposition:&lt;ID&gt;</code> form.',
			},
			{
				displayName: 'Investigation Type',
				name: 'investigation_type',
				type: 'string',
				default: '',
				description: 'Type of the investigation, such as <code>default</code>',
			},
			{
				displayName: 'Owner',
				name: 'owner',
				type: 'string',
				default: '',
				description: 'Assignee of the investigation',
			},
			esQueueRLC,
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
				displayName: 'Status',
				name: 'status',
				type: 'string',
				default: '',
				description: 'Status of the investigation',
			},
			{
				displayName: 'Urgency',
				name: 'urgency',
				type: 'options',
				default: '',
				options: [
					{ name: 'Critical', value: 'critical' },
					{ name: 'High', value: 'high' },
					{ name: 'Informational', value: 'informational' },
					{ name: 'Low', value: 'low' },
					{ name: 'Medium', value: 'medium' },
					{ name: 'Not Specified', value: '' },
					{ name: 'Unknown', value: 'unknown' },
				],
			},
		],
	},
	{
		displayName: 'Findings',
		name: 'findings',
		type: 'collection',
		placeholder: 'Add findings',
		default: {},
		description: 'Findings to attach to the new investigation',
		options: [
			{
				displayName: 'Finding IDs',
				name: 'finding_ids',
				type: 'string',
				default: '',
				description:
					'Comma-separated list of finding event IDs to attach. The matching times must be provided in Finding Times.',
			},
			{
				displayName: 'Finding Times',
				name: 'finding_times',
				type: 'string',
				default: '',
				description:
					'Comma-separated list of finding times that matches the finding IDs, in the same order',
			},
		],
	},
];

const displayOptions = {
	show: {
		resource: ['es'],
		operation: ['createInvestigation'],
	},
};

export const description = updateDisplayOptions(displayOptions, properties);

export async function execute(
	this: IExecuteFunctions,
	i: number,
): Promise<IDataObject | IDataObject[]> {
	// POST /public/v2/investigations

	const body = {
		name: this.getNodeParameter('name', i),
	} as IDataObject;

	const description = this.getNodeParameter('description', i, '') as string;
	if (description) body.description = description;

	const additionalFields = this.getNodeParameter('additionalFields', i) as IDataObject;
	populate(additionalFields, body);

	const findings = this.getNodeParameter('findings', i) as IDataObject;
	if (findings.finding_ids) body.finding_ids = splitCsv(findings.finding_ids);
	if (findings.finding_times) body.finding_times = splitCsv(findings.finding_times);

	const endpoint = esPath`/investigations`;
	const returnData = await splunkEsRequest.call(this, 'POST', endpoint, body);

	return returnData;
}
