export type SplunkCredentials = {
	authToken: string;
	baseUrl: string;
	allowUnauthorizedCerts?: boolean;
	skipTlsVerification?: boolean;
};
