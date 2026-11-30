import type {
	IDataObject,
	IExecuteFunctions,
	IHttpRequestMethods,
	IHttpRequestOptions,
	ILoadOptionsFunctions,
	JsonObject,
	RequestPath,
	WithRequestTarget,
} from 'n8n-workflow';
import { NodeApiError, requestPath, requestUrl } from 'n8n-workflow';
import './request-target';

import type { SplunkCredentials } from '../helpers/interfaces';

// The Enterprise Security REST API lives in the `missioncontrol` app namespace.
const ES_PATH_PREFIX = '/servicesNS/nobody/missioncontrol/public/v2';

/**
 * Build an Enterprise Security API path. The namespace prefix stays a literal,
 * so only the interpolated values are encoded as single path segments.
 */
export function esPath(strings: TemplateStringsArray, ...values: unknown[]): RequestPath {
	const prefixed = [
		ES_PATH_PREFIX + strings[0],
		...strings.slice(1),
	] as unknown as TemplateStringsArray;

	return requestPath(prefixed, ...values);
}

/**
 * Call the Enterprise Security API.
 *
 * This helper never retries. A retry can duplicate a note or an investigation
 * when a write times out after the server already applied it. Use the node's
 * "Retry On Fail" setting for read operations instead.
 */
export async function splunkEsRequest(
	this: IExecuteFunctions | ILoadOptionsFunctions,
	method: IHttpRequestMethods,
	endpoint: RequestPath,
	body: IDataObject = {},
	qs: IDataObject = {},
): Promise<IDataObject | IDataObject[]> {
	const { baseUrl, allowUnauthorizedCerts } =
		await this.getCredentials<SplunkCredentials>('splunkEsApi');

	const options: WithRequestTarget<IHttpRequestOptions, 'url'> = {
		method,
		headers: {
			Accept: 'application/json',
			'Content-Type': 'application/json',
		},
		url: requestUrl`${baseUrl}${endpoint}`,
		json: true,
		skipSslCertificateValidation: allowUnauthorizedCerts,
	};

	if (Object.keys(body).length) options.body = body;
	if (Object.keys(qs).length) options.qs = qs;

	try {
		const response = await this.helpers.httpRequestWithAuthentication.call(
			this,
			'splunkEsApi',
			options,
		);

		return response as IDataObject | IDataObject[];
	} catch (error) {
		if (error instanceof NodeApiError) throw error;

		throw new NodeApiError(this.getNode(), error as JsonObject);
	}
}

/**
 * Call a Splunk platform REST endpoint in JSON mode. This helper never retries,
 * so a missing capability fails fast instead of stalling option loading.
 */
export async function splunkPlatformJsonRequest(
	this: IExecuteFunctions | ILoadOptionsFunctions,
	method: IHttpRequestMethods,
	endpoint: RequestPath,
	qs: IDataObject = {},
): Promise<IDataObject> {
	const { baseUrl, allowUnauthorizedCerts } =
		await this.getCredentials<SplunkCredentials>('splunkEsApi');

	const options: WithRequestTarget<IHttpRequestOptions, 'url'> = {
		method,
		headers: { Accept: 'application/json' },
		url: requestUrl`${baseUrl}${endpoint}`,
		qs: { output_mode: 'json', ...qs },
		json: true,
		skipSslCertificateValidation: allowUnauthorizedCerts,
	};

	try {
		return (await this.helpers.httpRequestWithAuthentication.call(
			this,
			'splunkEsApi',
			options,
		)) as IDataObject;
	} catch (error) {
		if (error instanceof NodeApiError) throw error;

		throw new NodeApiError(this.getNode(), error as JsonObject);
	}
}

/**
 * Resolve the Splunk principal that owns the configured token. The Enterprise
 * Security API has no "who am I" endpoint, so this uses the platform
 * `authentication/current-context` endpoint instead.
 */
export async function resolveCurrentUsername(
	this: IExecuteFunctions | ILoadOptionsFunctions,
): Promise<string> {
	const response = await splunkPlatformJsonRequest.call(
		this,
		'GET',
		requestPath`/services/authentication/current-context`,
	);

	const rawEntries = response.entry;
	const entries = (
		Array.isArray(rawEntries) ? rawEntries : rawEntries ? [rawEntries] : []
	) as IDataObject[];

	for (const entry of entries) {
		const content = entry.content as IDataObject | undefined;
		if (typeof content?.username === 'string' && content.username) return content.username;
		if (typeof entry.username === 'string' && entry.username) return entry.username;
	}

	throw new NodeApiError(this.getNode(), {
		message: 'Could not determine the authenticated Splunk user from the current-context endpoint',
	});
}
