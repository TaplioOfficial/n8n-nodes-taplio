import type { INodeProperties } from 'n8n-workflow';
import { draftLocator, limitField, returnAllField, scheduledPostLocator } from './shared';

const show = (operation: string[]) => ({ resource: ['post'], operation });

export const postOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['post'] } },
		options: [
			{
				name: 'Get',
				value: 'get',
				description: 'Get a scheduled or published post',
				action: 'Get a post',
			},
			{
				name: 'Get Many',
				value: 'getAll',
				description: 'Get many scheduled, sending or published posts, newest first',
				action: 'Get many posts',
			},
			{
				name: 'Publish Now',
				value: 'publish',
				description:
					'Publish a draft on LinkedIn right away. Taplio sends it within minutes. Requires the Starter plan or above.',
				action: 'Publish a draft now',
			},
			{
				name: 'Schedule',
				value: 'schedule',
				description:
					'Schedule a draft. Taplio publishes it on LinkedIn at the chosen time. Requires the Starter plan or above.',
				action: 'Schedule a draft',
			},
			{
				name: 'Unschedule',
				value: 'unschedule',
				description:
					'Take a scheduled post out of the queue and turn it back into a draft. Requires the Starter plan or above.',
				action: 'Unschedule a post',
			},
		],
		default: 'schedule',
	},
];

export const postFields: INodeProperties[] = [
	// get
	{
		displayName: 'Post ID',
		name: 'postId',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'e.g. urn:li:activity:7361375991576829952',
		description: 'The ID of a scheduled post, or the urn of a published post',
		displayOptions: { show: show(['get']) },
	},

	// schedule, publish
	draftLocator(show(['schedule', 'publish'])),
	{
		displayName: 'Publish At',
		name: 'scheduledFor',
		type: 'dateTime',
		required: true,
		default: '',
		description:
			'When Taplio should publish the post. A value without a time zone is read in the workflow time zone.',
		displayOptions: { show: show(['schedule']) },
	},

	// unschedule
	scheduledPostLocator(show(['unschedule'])),

	// getAll
	returnAllField(show(['getAll'])),
	limitField(show(['getAll'])),
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'collection',
		placeholder: 'Add Filter',
		default: {},
		displayOptions: { show: show(['getAll']) },
		options: [
			{
				displayName: 'Status',
				name: 'status',
				type: 'options',
				default: 'sent',
				options: [
					{ name: 'Scheduled', value: 'scheduled' },
					{ name: 'Sending', value: 'sending' },
					{ name: 'Sent', value: 'sent' },
				],
				description: 'Only return posts with this status',
			},
			{
				displayName: 'From',
				name: 'from',
				type: 'dateTime',
				default: '',
				description: 'Only return posts from this date',
			},
			{
				displayName: 'To',
				name: 'to',
				type: 'dateTime',
				default: '',
				description: 'Only return posts up to this date',
			},
		],
	},
];
