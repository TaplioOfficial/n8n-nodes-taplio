import type { INodeProperties } from 'n8n-workflow';
import { plainLimitField } from './shared';

const show = (operation: string[]) => ({ resource: ['inspiration'], operation });

export const inspirationOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['inspiration'] } },
		options: [
			{
				name: 'Search',
				value: 'search',
				description:
					'Search high-performing LinkedIn posts in the Taplio inspiration library. Each search counts toward your daily allowance.',
				action: 'Search inspiration posts',
			},
		],
		default: 'search',
	},
];

export const inspirationFields: INodeProperties[] = [
	{
		displayName: 'Keywords',
		name: 'query',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'e.g. hiring',
		description: 'What the posts should be about',
		displayOptions: { show: show(['search']) },
	},
	plainLimitField(show(['search']), 100),
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'collection',
		placeholder: 'Add Filter',
		default: {},
		displayOptions: { show: show(['search']) },
		options: [
			{
				displayName: 'Author',
				name: 'author',
				type: 'string',
				default: '',
				description: 'Only return posts from this author',
			},
			{
				displayName: 'Language',
				name: 'lang',
				type: 'string',
				default: '',
				placeholder: 'e.g. en',
				description: 'A language code such as en or fr',
			},
			{
				displayName: 'Max Author Followers',
				name: 'max_followers',
				type: 'number',
				typeOptions: { minValue: 0 },
				default: 100000,
				description: 'Only return posts from authors with at most this many followers',
			},
			{
				displayName: 'Max Days Old',
				name: 'max_days_old',
				type: 'number',
				typeOptions: { minValue: 1, maxValue: 365 },
				default: 30,
				description: 'Only return posts published in the last N days',
			},
			{
				displayName: 'Min Comments',
				name: 'min_comments',
				type: 'number',
				typeOptions: { minValue: 0, maxValue: 1000 },
				default: 0,
				description: 'Only return posts with at least this many comments',
			},
			{
				displayName: 'Min Likes',
				name: 'min_likes',
				type: 'number',
				typeOptions: { minValue: 0, maxValue: 1000 },
				default: 50,
				description: 'Only return posts with at least this many likes',
			},
		],
	},
];
