import type { INodeProperties } from 'n8n-workflow';

type Show = Record<string, string[]>;

export const draftLocator = (
	show: Show,
	extra: Partial<INodeProperties> = {},
): INodeProperties => ({
	displayName: 'Draft',
	name: 'draftId',
	type: 'resourceLocator',
	default: { mode: 'list', value: '' },
	required: true,
	description: 'The Taplio post draft',
	displayOptions: { show },
	modes: [
		{
			displayName: 'From List',
			name: 'list',
			type: 'list',
			typeOptions: { searchListMethod: 'searchDrafts', searchable: true },
		},
		{
			displayName: 'ID',
			name: 'id',
			type: 'string',
			placeholder: 'e.g. 01a2132c-276e-726e-96f8-7a908c5cd513',
		},
	],
	...extra,
});

export const scheduledPostLocator = (show: Show): INodeProperties => ({
	displayName: 'Scheduled Post',
	name: 'scheduledPostId',
	type: 'resourceLocator',
	default: { mode: 'list', value: '' },
	required: true,
	description: 'The scheduled post to take out of the queue',
	displayOptions: { show },
	modes: [
		{
			displayName: 'From List',
			name: 'list',
			type: 'list',
			typeOptions: { searchListMethod: 'searchScheduledPosts', searchable: true },
		},
		{
			displayName: 'ID',
			name: 'id',
			type: 'string',
			placeholder: 'e.g. 01a2132c-276e-726e-96f8-7a908c5cd513',
		},
	],
});

export const commentDraftLocator = (show: Show): INodeProperties => ({
	displayName: 'Comment Draft',
	name: 'commentDraftId',
	type: 'resourceLocator',
	default: { mode: 'list', value: '' },
	required: true,
	description: 'The Taplio comment draft',
	displayOptions: { show },
	modes: [
		{
			displayName: 'From List',
			name: 'list',
			type: 'list',
			typeOptions: { searchListMethod: 'searchCommentDrafts', searchable: true },
		},
		{
			displayName: 'ID',
			name: 'id',
			type: 'string',
		},
	],
});

export const returnAllField = (show: Show): INodeProperties => ({
	displayName: 'Return All',
	name: 'returnAll',
	type: 'boolean',
	default: false,
	description: 'Whether to return all results or only up to a given limit',
	displayOptions: { show },
});

export const limitField = (show: Show, max = 100): INodeProperties => ({
	displayName: 'Limit',
	name: 'limit',
	type: 'number',
	typeOptions: { minValue: 1, maxValue: max },
	default: 50,
	description: 'Max number of results to return',
	displayOptions: { show: { ...show, returnAll: [false] } },
});

export const plainLimitField = (show: Show, max: number): INodeProperties => ({
	displayName: 'Limit',
	name: 'limit',
	type: 'number',
	typeOptions: { minValue: 1, maxValue: max },
	default: 50,
	description: 'Max number of results to return',
	displayOptions: { show },
});
