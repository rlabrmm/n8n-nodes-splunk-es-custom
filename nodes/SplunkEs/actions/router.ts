import type {
	IDataObject,
	IExecuteFunctions,
	INodeExecutionData,
} from 'n8n-workflow';
import { NodeApiError, NodeOperationError } from 'n8n-workflow';

import * as es from './es';
import type { SplunkEsOperation } from './node.type';

function setItemIndex(error: unknown, itemIndex: number): void {
	const target = error as { context?: IDataObject };

	target.context = {
		...target.context,
		itemIndex,
	};
}

export async function router(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
	const items = this.getInputData();
	let returnData: INodeExecutionData[] = [];

	const operation = this.getNodeParameter('operation', 0) as SplunkEsOperation;

	for (let i = 0; i < items.length; i++) {
		let responseData;

		try {
			responseData = await es[operation].execute.call(this, i);
		} catch (error) {
			if (this.continueOnFail()) {
				returnData.push({
					json: {
						error: (error as { cause?: { error?: string }; message?: string }).cause?.error ??
							(error as { message?: string }).message,
					},
					pairedItem: { item: i },
				});
				continue;
			}

			if (error instanceof NodeApiError || error instanceof NodeOperationError) {
				const context = (error as { context?: IDataObject }).context;
				if (context?.itemIndex === undefined) setItemIndex(error, i);
				return Promise.reject(error);
			}

			throw new NodeOperationError(this.getNode(), error as Error, { itemIndex: i });
		}

		const executionData = this.helpers.constructExecutionMetaData(
			this.helpers.returnJsonArray(responseData),
			{ itemData: { item: i } },
		);

		returnData = returnData.concat(executionData);
	}

	return [returnData];
}
