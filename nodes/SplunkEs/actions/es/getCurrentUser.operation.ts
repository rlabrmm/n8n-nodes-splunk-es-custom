import type { IDataObject, IExecuteFunctions, INodeProperties } from 'n8n-workflow';
import { requestPath } from 'n8n-workflow';
import '../../transport/request-target';

import { updateDisplayOptions } from '../../utils';
import { splunkPlatformJsonRequest } from '../../transport';

const properties: INodeProperties[] = [];

const displayOptions = {
	show: {
		resource: ['es'],
		operation: ['getCurrentUser'],
	},
};

export const description = updateDisplayOptions(displayOptions, properties);

export async function execute(
	this: IExecuteFunctions,
	_i: number,
): Promise<IDataObject | IDataObject[]> {
	// https://docs.splunk.com/Documentation/Splunk/latest/RESTREF/RESTaccess#authentication.2Fcurrent-context

	const response = await splunkPlatformJsonRequest.call(
		this,
		'GET',
		requestPath`/services/authentication/current-context`,
	);

	const rawEntries = response.entry;
	const entries = (
		Array.isArray(rawEntries) ? rawEntries : rawEntries ? [rawEntries] : []
	) as IDataObject[];

	return entries[0] ?? {};
}
