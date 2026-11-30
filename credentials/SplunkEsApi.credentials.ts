import type {
	IAuthenticateGeneric,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class SplunkEsApi implements ICredentialType {
	name = 'splunkEsApi';

	displayName = 'Splunk ES Custom API';
	icon = 'file:../nodes/SplunkEs/splunkEsCustom.svg' as const;

	documentationUrl = 'https://docs.splunk.com/Documentation/ES';

	properties: INodeProperties[] = [
		{
			displayName: 'Auth Token',
			name: 'authToken',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			description: 'Splunk Bearer token or session key',
		},
		{
			displayName: 'Base URL',
			name: 'baseUrl',
			type: 'string',
			placeholder: 'e.g. https://splunk.example.com:8089',
			default: '',
			description: 'Splunk management URL, protocol, host, and port',
		},
		{
			displayName: 'Skip TLS Verification',
			name: 'skipTlsVerification',
			type: 'boolean',
			default: false,
			description: 'Whether to connect when certificate validation is not possible',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				Authorization: '=Bearer {{$credentials?.authToken}}',
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			url: '={{$credentials.baseUrl}}/services/alerts/fired_alerts',
			method: 'GET',
			skipSslCertificateValidation:
				'={{$credentials?.skipTlsVerification ?? $credentials?.allowUnauthorizedCerts ?? false}}',
		},
	};
}
