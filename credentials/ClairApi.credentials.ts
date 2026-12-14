import type {
	IAuthenticateGeneric,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class ClairApi implements ICredentialType {
	name = 'clairApi';

	displayName = 'Clair API';

	icon = 'file:../nodes/Clair/clair.svg' as const;

	documentationUrl = 'https://clair.im/docs/authentication';

	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			required: true,
			default: '',
			description: 'Create one at <a href="https://clair.im/dashboard">clair.im/dashboard</a>',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				Authorization: '=Bearer {{$credentials.apiKey}}',
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: 'https://api.clair.im',
			url: '/v1/account',
		},
	};
}
