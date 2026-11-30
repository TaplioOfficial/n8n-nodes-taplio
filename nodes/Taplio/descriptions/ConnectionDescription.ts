import type { INodeProperties } from 'n8n-workflow';
import { limitField, returnAllField } from './shared';

const show = (operation: string[]) => ({ resource: ['connection'], operation });

export const connectionOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['connection'] } },
		options: [
			{
				name: 'Cancel',
				value: 'cancel',
				description: 'Cancel a connection request that Taplio has queued but not sent yet',
				action: 'Cancel a connection request',
			},
			{
				name: 'Get',
				value: 'get',
				description: 'Get a connection request sent through Taplio with its status',
				action: 'Get a connection request',
			},
			{
				name: 'Get Many',
				value: 'getAll',
				description: 'Get many connection requests sent through Taplio, newest first',
				action: 'Get many connection requests',
			},
			{
				name: 'Send',
				value: 'send',
				description:
					"Queue a LinkedIn connection request without a note. Taplio sends it on your account's sending schedule; you can cancel it until then. Requires the Pro plan.",
				action: 'Send a connection request',
			},
		],
		default: 'send',
	},
];

export const connectionFields: INodeProperties[] = [
	{
		displayName: 'LinkedIn Profile',
		name: 'username',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'e.g. https://www.linkedin.com/in/jane-doe',
		description: 'The profile URL (linkedin.com/in/...) or the username at the end of it',
		displayOptions: { show: show(['send', 'cancel', 'get']) },
	},
	returnAllField(show(['getAll'])),
	limitField(show(['getAll'])),
];
