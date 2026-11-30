import type { INodeProperties } from 'n8n-workflow';

const show = (operation: string[]) => ({ resource: ['like'], operation });

export const likeOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['like'] } },
		options: [
			{
				name: 'Cancel',
				value: 'cancel',
				description: 'Cancel a like that Taplio has queued but not sent yet',
				action: 'Cancel a queued like',
			},
			{
				name: 'Create',
				value: 'create',
				description:
					'Queue a like on a LinkedIn post or comment. Taplio sends it shortly after; you can cancel it until then. Requires the Growth plan or above.',
				action: 'Like a post or comment',
			},
			{
				name: 'Get',
				value: 'get',
				description: 'Get a like queued through Taplio with its status',
				action: 'Get a like',
			},
		],
		default: 'create',
	},
];

export const likeFields: INodeProperties[] = [
	{
		displayName: 'Post URL or URN',
		name: 'postUrn',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'e.g. urn:li:activity:7361375991576829952',
		description: 'The post or comment URL (linkedin.com or lnkd.in) or its urn',
		displayOptions: { show: show(['create']) },
	},
	{
		displayName: 'Post URN',
		name: 'postUrn',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'e.g. urn:li:activity:7361375991576829952',
		description: 'The post_urn returned when the like was created',
		displayOptions: { show: show(['cancel', 'get']) },
	},
];
