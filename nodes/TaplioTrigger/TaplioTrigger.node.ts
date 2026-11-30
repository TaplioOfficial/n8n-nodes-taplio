import type {
	IDataObject,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
	IPollFunctions,
} from 'n8n-workflow';
import { NodeConnectionTypes } from 'n8n-workflow';

import { taplioApiRequest } from '../Taplio/GenericFunctions';

interface EventConfig {
	path: string;
	qs: IDataObject;
	idField: string;
}

const EVENTS: Record<string, EventConfig> = {
	newDraft: { path: '/posts/drafts', qs: {}, idField: 'id' },
	newScheduledPost: { path: '/posts', qs: { status: 'scheduled' }, idField: 'id' },
	newPublishedPost: { path: '/posts', qs: { status: 'sent' }, idField: 'id' },
	newCommentDraft: { path: '/comments/drafts', qs: {}, idField: 'id' },
};

const MAX_REMEMBERED_IDS = 500;

export class TaplioTrigger implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Taplio Trigger',
		name: 'taplioTrigger',
		icon: { light: 'file:taplio.svg', dark: 'file:taplio.dark.svg' },
		group: ['trigger'],
		version: 1,
		subtitle: '={{$parameter["event"]}}',
		description:
			'Starts the workflow when a draft or a post is created, scheduled or published in Taplio',
		defaults: {
			name: 'Taplio Trigger',
		},
		polling: true,
		inputs: [],
		outputs: [NodeConnectionTypes.Main],
		credentials: [
			{
				name: 'taplioApi',
				required: true,
			},
		],
		properties: [
			{
				displayName: 'Trigger On',
				name: 'event',
				type: 'options',
				required: true,
				default: 'newPublishedPost',
				options: [
					{
						name: 'New Comment Draft',
						value: 'newCommentDraft',
						description: 'Triggers when a comment draft is created in Taplio',
					},
					{
						name: 'New Draft',
						value: 'newDraft',
						description: 'Triggers when a new post draft is created in Taplio',
					},
					{
						name: 'New Published Post',
						value: 'newPublishedPost',
						description: 'Triggers when Taplio publishes a post on LinkedIn',
					},
					{
						name: 'New Scheduled Post',
						value: 'newScheduledPost',
						description: 'Triggers when a post is scheduled in the Taplio queue',
					},
				],
			},
		],
	};

	async poll(this: IPollFunctions): Promise<INodeExecutionData[][] | null> {
		const event = this.getNodeParameter('event') as string;
		const config = EVENTS[event];
		const staticData = this.getWorkflowStaticData('node');

		const { data } = await taplioApiRequest.call(this, 'GET', config.path, undefined, {
			...config.qs,
			limit: 50,
		});
		// The API lists newest first.
		const records = Array.isArray(data) ? (data as IDataObject[]) : [];

		if (this.getMode() === 'manual') {
			return records.length ? [this.helpers.returnJsonArray(records.slice(0, 1))] : null;
		}

		const key = `seen_${event}`;
		const previous = staticData[key] as string[] | undefined;
		const ids = records.map((r) => String(r[config.idField]));
		staticData[key] = Array.from(new Set([...ids, ...(previous ?? [])])).slice(
			0,
			MAX_REMEMBERED_IDS,
		);

		// First activation: remember what already exists, emit nothing.
		if (previous === undefined) return null;

		const seen = new Set(previous);
		const fresh = records.filter((r) => !seen.has(String(r[config.idField])));
		if (!fresh.length) return null;
		return [this.helpers.returnJsonArray(fresh.reverse())];
	}
}
