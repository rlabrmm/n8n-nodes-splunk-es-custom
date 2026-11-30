import type { IDataObject, IExecuteFunctions, INodeProperties } from 'n8n-workflow';

import { updateDisplayOptions } from '../../utils';
import { esQueueRLC, esRecordRLC } from '../../descriptions';
import { populate } from '../../helpers/utils';
import { esPath, splunkEsRequest } from '../../transport';

const properties: INodeProperties[] = [
	esRecordRLC,
	{
		displayName: 'Update Fields',
		name: 'updateFields',
		type: 'collection',
		placeholder: 'Add field',
		default: {},
		options: [
			{
				displayName: 'Description',
				name: 'description',
				type: 'string',
				typeOptions: {
					rows: 2,
				},
				default: '',
				description: 'New description. Only investigations accept this field.',
			},
			{
				displayName: 'Investigation Type',
				name: 'investigation_type',
				type: 'string',
				default: '',
				description: 'New investigation type. Only investigations accept this field.',
			},
			{
				displayName: 'Name',
				name: 'name',
				type: 'string',
				default: '',
				description: 'New name. Only investigations accept this field.',
			},
			{
				displayName: 'Note Content',
				name: 'noteContent',
				type: 'string',
				typeOptions: {
					rows: 2,
				},
				default: '',
				description: 'Content of a note to attach with this update',
			},
			{
				displayName: 'Note Title',
				name: 'noteTitle',
				type: 'string',
				default: '',
				description: 'Title of a note to attach with this update',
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
				description: 'New sensitivity. Only investigations accept this field.',
			},
			{
				displayName: 'Status',
				name: 'status',
				type: 'string',
				default: '',
				description: 'New status, such as <code>In Progress</code> or <code>New</code>',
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
];

const displayOptions = {
	show: {
		resource: ['es'],
		operation: ['update'],
	},
};

export const description = updateDisplayOptions(displayOptions, properties);

export async function execute(
	this: IExecuteFunctions,
	i: number,
): Promise<IDataObject | IDataObject[]> {
	// POST /public/v2/investigations/bulk_update

	const id = this.getNodeParameter('esRecordId', i, '', { extractValue: true }) as string;
	const updateFields = this.getNodeParameter('updateFields', i) as IDataObject & {
		noteTitle?: string;
		noteContent?: string;
	};

	const { noteTitle, noteContent, ...rest } = updateFields;

	const body = {
		record_ids: [id],
	} as IDataObject;

	populate(rest, body);

	if (noteTitle || noteContent) {
		body.investigation_note = {
			...(noteTitle && { title: noteTitle }),
			...(noteContent && { content: noteContent }),
		};
	}

	const endpoint = esPath`/investigations/bulk_update`;
	const returnData = await splunkEsRequest.call(this, 'POST', endpoint, body);

	return returnData;
}
