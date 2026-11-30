import { NodeConnectionTypes } from 'n8n-workflow';
import type { IExecuteFunctions, INodeType, INodeTypeDescription } from 'n8n-workflow';

import * as es from './actions/es';
import { router } from './actions/router';
import { getEsAssignees, getEsQueues } from './methods/loadOptions';
import {
	searchEsFindings,
	searchEsInvestigations,
	searchEsRecords,
} from './methods/listSearch';

export class SplunkEsCustom implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Splunk ES (Custom)',
		usableAsTool: undefined,
		name: 'splunkEsCustom',
		icon: 'file:splunkEsCustom.svg',
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"]}}',
		description: 'Enterprise Security operations for Splunk',
		defaults: {
			name: 'Splunk ES (Custom)',
		},
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [
			{
				name: 'splunkEsApi',
				required: true,
			},
		],
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Enterprise Security',
						value: 'es',
					},
				],
				default: 'es',
			},
			...es.description,
		],
	};

	methods = {
		loadOptions: {
			getEsQueues,
			getEsAssignees,
		},
		listSearch: {
			searchEsFindings,
			searchEsInvestigations,
			searchEsRecords,
		},
	};

	async execute(this: IExecuteFunctions) {
		return router.call(this);
	}
}
