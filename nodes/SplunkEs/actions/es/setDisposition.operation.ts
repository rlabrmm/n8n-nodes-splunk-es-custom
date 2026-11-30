import type { IDataObject, IExecuteFunctions, INodeProperties } from 'n8n-workflow';

import { updateDisplayOptions } from '../../utils';
import { esRecordRLC } from '../../descriptions';
import { esPath, splunkEsRequest } from '../../transport';

const properties: INodeProperties[] = [
	esRecordRLC,
	{
		displayName: 'Disposition',
		name: 'disposition',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'e.g. disposition:2',
		description:
			'Disposition to set. Use the disposition label shown in the Analyst Queue, or the <code>disposition:&lt;ID&gt;</code> form.',
	},
];

const displayOptions = {
	show: {
		resource: ['es'],
		operation: ['setDisposition'],
	},
};

export const description = updateDisplayOptions(displayOptions, properties);

export async function execute(
	this: IExecuteFunctions,
	i: number,
): Promise<IDataObject | IDataObject[]> {
	// POST /public/v2/investigations/bulk_update

	const id = this.getNodeParameter('esRecordId', i, '', { extractValue: true }) as string;
	const disposition = this.getNodeParameter('disposition', i) as string;

	const body = {
		record_ids: [id],
		disposition,
	} as IDataObject;

	const endpoint = esPath`/investigations/bulk_update`;
	const returnData = await splunkEsRequest.call(this, 'POST', endpoint, body);

	return returnData;
}
