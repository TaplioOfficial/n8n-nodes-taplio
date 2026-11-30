import type { INodeProperties } from 'n8n-workflow';
import { limitField, returnAllField } from './shared';

const show = (operation: string[]) => ({ resource: ['analytics'], operation });

const dateRange = (operation: string[]): INodeProperties[] => [
	{
		displayName: 'From',
		name: 'from',
		type: 'dateTime',
		default: '',
		description: 'Start of the period (date only). Defaults to 30 days ago.',
		displayOptions: { show: show(operation) },
	},
	{
		displayName: 'To',
		name: 'to',
		type: 'dateTime',
		default: '',
		description: 'End of the period (date only). Defaults to today.',
		displayOptions: { show: show(operation) },
	},
];

export const analyticsOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['analytics'] } },
		options: [
			{
				name: 'Get Account Overview',
				value: 'getOverview',
				description:
					'Get daily account analytics: impressions, likes, comments, shares, followers, connections and profile views',
				action: 'Get account analytics',
			},
			{
				name: 'Get Post Analytics',
				value: 'getPosts',
				description: 'Get your posts with their engagement metrics over a period',
				action: 'Get post analytics',
			},
		],
		default: 'getOverview',
	},
];

export const analyticsFields: INodeProperties[] = [
	...dateRange(['getOverview', 'getPosts']),
	returnAllField(show(['getPosts'])),
	limitField(show(['getPosts'])),
];
