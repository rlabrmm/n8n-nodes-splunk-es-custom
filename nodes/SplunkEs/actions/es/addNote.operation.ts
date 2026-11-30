import type { IDataObject, IExecuteFunctions, INodeProperties } from 'n8n-workflow';

import { updateDisplayOptions } from '../../utils';
import { esRecordRLC } from '../../descriptions';
import { esPath, splunkEsRequest } from '../../transport';

const properties: INodeProperties[] = [
	esRecordRLC,
	{
		displayName: 'Content',
		name: 'content',
		type: 'string',
		required: true,
		typeOptions: {
			rows: 4,
		},
		default: '',
		description: 'Text of the note',
	},
	{
		displayName: 'Title',
		name: 'title',
		type: 'string',
		default: '',
		description: 'Title of the note',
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
		operation: ['addNote'],
	},
};

export const description = updateDisplayOptions(displayOptions, properties);

export async function execute(
	this: IExecuteFunctions,
	i: number,
): Promise<IDataObject | IDataObject[]> {
	// POST /public/v2/investigations/{id}/notes

	const id = this.getNodeParameter('esRecordId', i, '', { extractValue: true }) as string;
	const content = this.getNodeParameter('content', i) as string;
	const title = this.getNodeParameter('title', i, '') as string;
	const findingTime = this.getNodeParameter('findingTime', i, '') as string;

	const body = {
		content,
		...(title && { title }),
	} as IDataObject;

	const qs = {} as IDataObject;
	if (findingTime) qs.finding_time = findingTime;

	const endpoint = esPath`/investigations/${id}/notes`;
	const returnData = await splunkEsRequest.call(this, 'POST', endpoint, body, qs);

	return returnData;
}
