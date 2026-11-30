import type { INodeProperties } from 'n8n-workflow';
import { commentDraftLocator, limitField, plainLimitField, returnAllField } from './shared';

const show = (operation: string[]) => ({ resource: ['comment'], operation });

export const commentOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['comment'] } },
		options: [
			{
				name: 'Cancel',
				value: 'cancel',
				description: 'Cancel a comment that Taplio has queued but not posted yet',
				action: 'Cancel a queued comment',
			},
			{
				name: 'Create Draft',
				value: 'create',
				description:
					'Create a comment or a reply on a LinkedIn post as a draft. Nothing is posted until you send it. Requires the Growth plan or above.',
				action: 'Create a comment draft',
			},
			{
				name: 'Delete Draft',
				value: 'delete',
				description: 'Discard a comment draft',
				action: 'Delete a comment draft',
			},
			{
				name: 'Find Comments to Reply To',
				value: 'findCommentsToReply',
				description:
					'Find comments on LinkedIn posts that are still worth a reply. Your own comments and the ones you already answered are left out.',
				action: 'Find comments to reply to',
			},
			{
				name: 'Find Posts to Comment On',
				value: 'findPostsToComment',
				description:
					'Find LinkedIn posts worth engaging with: your own recent posts, a curated influencer feed or your For You selection',
				action: 'Find posts to comment on',
			},
			{
				name: 'Get Draft',
				value: 'get',
				description:
					'Get a comment draft with its status (draft, pending, posted, failed or cancelled)',
				action: 'Get a comment draft',
			},
			{
				name: 'Get Many Drafts',
				value: 'getDrafts',
				description: 'Get many comment drafts, newest first',
				action: 'Get many comment drafts',
			},
			{
				name: 'Get Many Posted',
				value: 'getPosted',
				description: 'Get the comments you posted on LinkedIn, newest first',
				action: 'Get many posted comments',
			},
			{
				name: 'Send',
				value: 'send',
				description:
					'Queue a comment draft for posting. Taplio posts it under your name minutes to hours later; you can cancel it until then.',
				action: 'Send a comment draft',
			},
			{
				name: 'Update Draft',
				value: 'update',
				description: 'Replace the text of a comment draft',
				action: 'Update a comment draft',
			},
		],
		default: 'create',
	},
];

export const commentFields: INodeProperties[] = [
	// create
	{
		displayName: 'Post URN',
		name: 'postUrn',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'e.g. urn:li:activity:7361375991576829952',
		description:
			'The urn of the LinkedIn post to comment on, as returned by Find Posts to Comment On',
		displayOptions: { show: show(['create']) },
	},
	{
		displayName: 'Text',
		name: 'content',
		type: 'string',
		typeOptions: { rows: 4 },
		required: true,
		default: '',
		description: 'The comment text, up to 1,250 characters',
		displayOptions: { show: show(['create', 'update']) },
	},
	{
		displayName: 'Additional Fields',
		name: 'additionalFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: { show: show(['create']) },
		options: [
			{
				displayName: 'Reply to Comment URN',
				name: 'commentId',
				type: 'string',
				default: '',
				placeholder: 'e.g. urn:li:comment:(activity:7361375991576829952,7361380000000000000)',
				description:
					'The comment to reply to, as returned by Find Comments to Reply To. Leave empty to comment on the post itself.',
			},
		],
	},

	// get, update, delete, send, cancel
	commentDraftLocator(show(['get', 'update', 'delete', 'send', 'cancel'])),

	// getAll
	returnAllField(show(['getDrafts', 'getPosted'])),
	limitField(show(['getDrafts', 'getPosted'])),
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'collection',
		placeholder: 'Add Filter',
		default: {},
		displayOptions: { show: show(['getDrafts']) },
		options: [
			{
				displayName: 'Status',
				name: 'status',
				type: 'options',
				default: 'draft',
				options: [
					{ name: 'Cancelled', value: 'cancelled' },
					{ name: 'Draft', value: 'draft' },
					{ name: 'Failed', value: 'failed' },
					{ name: 'Pending', value: 'pending' },
					{ name: 'Posted', value: 'posted' },
				],
				description: 'Only return comment drafts with this status',
			},
		],
	},
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'collection',
		placeholder: 'Add Filter',
		default: {},
		displayOptions: { show: show(['getPosted']) },
		options: [
			{
				displayName: 'Post URN',
				name: 'post_urn',
				type: 'string',
				default: '',
				description: 'Only return your comments on this post',
			},
		],
	},

	// findPostsToComment
	{
		displayName: 'Source',
		name: 'source',
		type: 'options',
		default: 'my_posts',
		options: [
			{ name: 'A Curated Influencer Feed', value: 'curated_feed' },
			{ name: 'My For You Selection', value: 'for_you' },
			{ name: 'My Own Recent Posts', value: 'my_posts' },
		],
		description: 'Where to look for posts',
		displayOptions: { show: show(['findPostsToComment']) },
	},
	{
		displayName: 'Curated Feed Name or ID',
		name: 'feed',
		type: 'options',
		typeOptions: { loadOptionsMethod: 'getCuratedFeeds' },
		default: '',
		description:
			'The curated feed to read. Defaults to LinkedIn Growth. Choose from the list, or specify an ID using an <a href="https://docs.n8n.io/code/expressions/">expression</a>.',
		displayOptions: { show: { ...show(['findPostsToComment']), source: ['curated_feed'] } },
	},
	plainLimitField(show(['findPostsToComment', 'findCommentsToReply']), 50),

	// findCommentsToReply
	{
		displayName: 'Posts',
		name: 'postIds',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'e.g. urn:li:activity:7361375991576829952',
		description:
			'1 to 10 LinkedIn post URLs or urns, separated by commas. Use Find Posts to Comment On with Source set to your own recent posts to get them.',
		displayOptions: { show: show(['findCommentsToReply']) },
	},
];
