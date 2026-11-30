import type { INodeProperties } from 'n8n-workflow';

export const esFindingRLC: INodeProperties = {
	displayName: 'Finding',
	name: 'esFindingId',
	type: 'resourceLocator',
	default: { mode: 'list', value: '' },
	required: true,
	description: 'The finding to operate on',
	modes: [
		{
			displayName: 'From List',
			name: 'list',
			type: 'list',
			placeholder: 'Select a finding...',
			typeOptions: {
				searchListMethod: 'searchEsFindings',
				searchable: true,
			},
		},
		{
			displayName: 'ID',
			name: 'id',
			type: 'string',
			placeholder:
				'e.g. b8684eb9-059d-4d30-8613-f809395feda8@@notable@@b8684eb9059d4d308613f809395feda8',
		},
	],
};

export const esInvestigationRLC: INodeProperties = {
	displayName: 'Investigation',
	name: 'esInvestigationId',
	type: 'resourceLocator',
	default: { mode: 'list', value: '' },
	required: true,
	description: 'The investigation to operate on',
	modes: [
		{
			displayName: 'From List',
			name: 'list',
			type: 'list',
			placeholder: 'Select an investigation...',
			typeOptions: {
				searchListMethod: 'searchEsInvestigations',
				searchable: true,
			},
		},
		{
			displayName: 'ID',
			name: 'id',
			type: 'string',
			placeholder: 'e.g. 00000000-0000-0000-0000-000000000000',
		},
	],
};

export const esRecordRLC: INodeProperties = {
	displayName: 'Record ID',
	name: 'esRecordId',
	type: 'resourceLocator',
	default: { mode: 'list', value: '' },
	required: true,
	description:
		'The finding or investigation to operate on. Findings accept the event ID from the Analyst Queue, and investigations accept the investigation GUID.',
	modes: [
		{
			displayName: 'From List',
			name: 'list',
			type: 'list',
			placeholder: 'Select a finding or investigation...',
			typeOptions: {
				searchListMethod: 'searchEsRecords',
				searchable: true,
			},
		},
		{
			displayName: 'ID',
			name: 'id',
			type: 'string',
			placeholder: 'e.g. 00000000-0000-0000-0000-000000000000',
		},
	],
};

export const esQueueRLC: INodeProperties = {
	displayName: 'Queue Name or ID',
	name: 'queue_id',
	type: 'options',
	default: '',
	description:
		'Queue to move the finding or investigation to. Choose from the list, or specify an ID using an <a href="https://docs.n8n.io/code/expressions/">expression</a>.',
	typeOptions: {
		loadOptionsMethod: 'getEsQueues',
	},
};
