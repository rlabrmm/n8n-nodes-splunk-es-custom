import type { IDataObject, IExecuteFunctions, INodeProperties } from 'n8n-workflow';

import { updateDisplayOptions } from '../../utils';
import { esInvestigationRLC } from '../../descriptions';
import { esPath, splunkEsRequest } from '../../transport';
import { splitCsv } from './shared';

const properties: INodeProperties[] = [
	esInvestigationRLC,
	{
		displayName: 'Finding IDs',
		name: 'finding_ids',
		type: 'string',
		required: true,
		default: '',
		description: 'Comma-separated list of finding event IDs to add to the investigation',
	},
	{
		displayName: 'Finding Times',
		name: 'finding_times',
		type: 'string',
		required: true,
		default: '',
		description:
			'Comma-separated list of finding times that matches the finding IDs, in the same order. Values can be relative, ISO 8601, or epoch time.',
	},
];

const displayOptions = {
	show: {
		resource: ['es'],
		operation: ['addFindingsToInvestigation'],
	},
};

export const description = updateDisplayOptions(displayOptions, properties);

export async function execute(
	this: IExecuteFunctions,
	i: number,
): Promise<IDataObject | IDataObject[]> {
	// POST /public/v2/investigations/{id}/findings

	const id = this.getNodeParameter('esInvestigationId', i, '', { extractValue: true }) as string;
	const findingIds = splitCsv(this.getNodeParameter('finding_ids', i));
	const findingTimes = splitCsv(this.getNodeParameter('finding_times', i));

	const body = {
		finding_ids: findingIds,
		finding_times: findingTimes,
	} as IDataObject;

	const endpoint = esPath`/investigations/${id}/findings`;
	const returnData = await splunkEsRequest.call(this, 'POST', endpoint, body);

	return returnData;
}
