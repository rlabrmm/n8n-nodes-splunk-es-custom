import type { IDataObject, ILoadOptionsFunctions, INodePropertyOptions } from 'n8n-workflow';
import { requestPath } from 'n8n-workflow';
import '../transport/request-target';

import { esPath, splunkEsRequest, splunkPlatformJsonRequest } from '../transport';

export async function getEsQueues(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
	const response = (await splunkEsRequest.call(this, 'GET', esPath`/queues`)) as IDataObject;
	const queues = (response.queues as IDataObject[]) ?? [];

	return queues.map((queue) => ({
		name: (queue.title as string) || (queue.id as string),
		value: queue.id as string,
		description: queue.description as string | undefined,
	}));
}

export async function getEsAssignees(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
	try {
		const response = await splunkPlatformJsonRequest.call(
			this,
			'GET',
			requestPath`/services/authentication/users`,
		);

		const rawEntries = response.entry;
		const entries = (
			Array.isArray(rawEntries) ? rawEntries : rawEntries ? [rawEntries] : []
		) as IDataObject[];

		return entries
			.map((entry) => {
				const content = entry.content as IDataObject | undefined;
				const name = (entry.name ?? content?.name ?? entry.id) as string;

				return { name, value: name };
			})
			.filter((option) => option.value);
	} catch {
		// Manual entry remains available when the analyst cannot list users.
		return [];
	}
}
