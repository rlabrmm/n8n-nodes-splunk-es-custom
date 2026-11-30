import type { IDisplayOptions, INodeProperties } from 'n8n-workflow';

/** Merge operation display options into each property of an operation. */
export function updateDisplayOptions(
	displayOptions: IDisplayOptions,
	properties: INodeProperties[],
): INodeProperties[] {
	return properties.map((property) => ({
		...property,
		displayOptions: {
			...property.displayOptions,
			show: {
				...property.displayOptions?.show,
				...displayOptions.show,
			},
			hide: {
				...property.displayOptions?.hide,
				...displayOptions.hide,
			},
		},
	}));
}
