import type { INodeProperties } from 'n8n-workflow';
import { draftLocator, limitField, returnAllField } from './shared';

const show = (operation: string[]) => ({ resource: ['draft'], operation });

export const draftOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['draft'] } },
		options: [
			{
				name: 'Attach Media',
				value: 'attachMedia',
				description: 'Attach an image, video, GIF or PDF from a public URL to a draft',
				action: 'Attach media to a draft',
			},
			{
				name: 'Create',
				value: 'create',
				description:
					'Create a LinkedIn post draft. Nothing is published until you schedule or publish it.',
				action: 'Create a draft',
			},
			{
				name: 'Delete',
				value: 'delete',
				description: 'Delete a draft',
				action: 'Delete a draft',
			},
			{
				name: 'Get',
				value: 'get',
				description: 'Get a draft',
				action: 'Get a draft',
			},
			{
				name: 'Get Many',
				value: 'getAll',
				description: 'Get many drafts, newest first',
				action: 'Get many drafts',
			},
			{
				name: 'Update',
				value: 'update',
				description: 'Replace the text of a draft',
				action: 'Update a draft',
			},
		],
		default: 'create',
	},
];

export const draftFields: INodeProperties[] = [
	// create
	{
		displayName: 'Text',
		name: 'content',
		type: 'string',
		typeOptions: { rows: 6 },
		required: true,
		default: '',
		description: 'The text of the LinkedIn post, up to 3,000 characters',
		displayOptions: { show: show(['create']) },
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
				displayName: 'Media URL',
				name: 'mediaUrl',
				type: 'string',
				default: '',
				description: 'A public URL of an image, video, GIF or PDF to attach to the draft',
			},
			{
				displayName: 'Document Title',
				name: 'documentTitle',
				type: 'string',
				default: '',
				description: 'The title LinkedIn shows for an attached PDF. Defaults to the file name.',
			},
		],
	},

	// get, delete, update, attachMedia
	draftLocator(show(['get', 'delete', 'update', 'attachMedia'])),

	// update
	{
		displayName: 'Text',
		name: 'content',
		type: 'string',
		typeOptions: { rows: 6 },
		required: true,
		default: '',
		description: 'The new text of the LinkedIn post, up to 3,000 characters',
		displayOptions: { show: show(['update']) },
	},

	// attachMedia
	{
		displayName: 'Media URL',
		name: 'mediaUrl',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'e.g. https://example.com/image.png',
		description: 'A public URL of the image, video, GIF or PDF to attach',
		displayOptions: { show: show(['attachMedia']) },
	},
	{
		displayName: 'Additional Fields',
		name: 'additionalFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: { show: show(['attachMedia']) },
		options: [
			{
				displayName: 'Document Title',
				name: 'documentTitle',
				type: 'string',
				default: '',
				description: 'The title LinkedIn shows for a PDF. Defaults to the file name.',
			},
		],
	},

	// getAll
	returnAllField(show(['getAll'])),
	limitField(show(['getAll'])),
];
