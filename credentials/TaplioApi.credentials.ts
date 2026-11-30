import type {
	IAuthenticateGeneric,
	Icon,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class TaplioApi implements ICredentialType {
	name = 'taplioApi';

	displayName = 'Taplio API';

	icon: Icon = { light: 'file:taplio.svg', dark: 'file:taplio.dark.svg' };

	documentationUrl =
		'https://github.com/TaplioOfficial/n8n-nodes-taplio?tab=readme-ov-file#credentials';

	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			required: true,
			default: '',
			description:
				'Your personal Taplio API key. In Taplio, open Settings, then the Integrations tab, and copy the API key.',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				Authorization: '=Bearer {{$credentials.apiKey}}',
				'X-Taplio-Source': 'n8n',
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: 'https://api.taplio.com/v1',
			url: '/posts/drafts',
			method: 'GET',
			qs: { limit: 1 },
		},
	};
}
