import type { INodeProperties } from 'n8n-workflow';

import * as addFindingsToInvestigation from './addFindingsToInvestigation.operation';
import * as addNote from './addNote.operation';
import * as assign from './assign.operation';
import * as createInvestigation from './createInvestigation.operation';
import * as getCurrentUser from './getCurrentUser.operation';
import * as getFinding from './getFinding.operation';
import * as getFindings from './getFindings.operation';
import * as getHistory from './getHistory.operation';
import * as getInvestigations from './getInvestigations.operation';
import * as getNotes from './getNotes.operation';
import * as setDisposition from './setDisposition.operation';
import * as update from './update.operation';

export {
	addFindingsToInvestigation,
	addNote,
	assign,
	createInvestigation,
	getCurrentUser,
	getFinding,
	getFindings,
	getHistory,
	getInvestigations,
	getNotes,
	setDisposition,
	update,
};

export const description: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['es'],
			},
		},
		options: [
			{
				name: 'Add Findings to Investigation',
				value: 'addFindingsToInvestigation',
				description: 'Add one or more findings to an investigation',
				action: 'Add findings to an investigation',
			},
			{
				name: 'Add Note',
				value: 'addNote',
				description: 'Add a note to a finding or investigation',
				action: 'Add a note',
			},
			{
				name: 'Assign',
				value: 'assign',
				description: 'Assign a finding or investigation to a user or to yourself',
				action: 'Assign a record',
			},
			{
				name: 'Create Investigation',
				value: 'createInvestigation',
				description: 'Create an investigation',
				action: 'Create an investigation',
			},
			{
				name: 'Get Current User',
				value: 'getCurrentUser',
				description: 'Get the Splunk user that owns the configured token',
				action: 'Get the current user',
			},
			{
				name: 'Get Finding',
				value: 'getFinding',
				description: 'Retrieve a finding',
				action: 'Get a finding',
			},
			{
				name: 'Get History',
				value: 'getHistory',
				description: 'Retrieve the history of a finding or investigation',
				action: 'Get the history of a record',
			},
			{
				name: 'Get Many Findings',
				value: 'getFindings',
				description: 'Retrieve many findings',
				action: 'Get many findings',
			},
			{
				name: 'Get Many Investigations',
				value: 'getInvestigations',
				description: 'Retrieve many investigations',
				action: 'Get many investigations',
			},
			{
				name: 'Get Many Notes',
				value: 'getNotes',
				description: 'Retrieve the notes of a finding or investigation',
				action: 'Get many notes',
			},
			{
				name: 'Set Disposition',
				value: 'setDisposition',
				description: 'Set the disposition of a finding or investigation',
				action: 'Set a disposition',
			},
			{
				name: 'Update',
				value: 'update',
				description: 'Update fields of a finding or investigation',
				action: 'Update a record',
			},
		],
		default: 'getFindings',
	},

	...addFindingsToInvestigation.description,
	...addNote.description,
	...assign.description,
	...createInvestigation.description,
	...getCurrentUser.description,
	...getFinding.description,
	...getFindings.description,
	...getHistory.description,
	...getInvestigations.description,
	...getNotes.description,
	...setDisposition.description,
	...update.description,
];
