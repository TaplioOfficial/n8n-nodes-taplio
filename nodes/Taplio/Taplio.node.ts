import type {
	IDataObject,
	IExecuteFunctions,
	ILoadOptionsFunctions,
	INodeExecutionData,
	INodeListSearchResult,
	INodePropertyOptions,
	INodeType,
	INodeTypeDescription,
} from 'n8n-workflow';
import { NodeApiError, NodeConnectionTypes, NodeOperationError } from 'n8n-workflow';

import {
	preview,
	taplioApiRequest,
	taplioApiRequestAll,
	toDateOnly,
	toIsoDateTime,
	toLinkedInUsername,
} from './GenericFunctions';
import { analyticsFields, analyticsOperations } from './descriptions/AnalyticsDescription';
import { commentFields, commentOperations } from './descriptions/CommentDescription';
import { connectionFields, connectionOperations } from './descriptions/ConnectionDescription';
import { draftFields, draftOperations } from './descriptions/DraftDescription';
import { inspirationFields, inspirationOperations } from './descriptions/InspirationDescription';
import { leadFields, leadOperations } from './descriptions/LeadDescription';
import { likeFields, likeOperations } from './descriptions/LikeDescription';
import { postFields, postOperations } from './descriptions/PostDescription';

const enc = (value: string) => encodeURIComponent(String(value).trim());

async function searchList(
	this: ILoadOptionsFunctions,
	path: string,
	qs: IDataObject,
	filter: string | undefined,
	paginationToken: string | undefined,
	label: (item: IDataObject) => string,
	value: (item: IDataObject) => string,
): Promise<INodeListSearchResult> {
	const { data, meta } = await taplioApiRequest.call(this, 'GET', path, undefined, {
		...qs,
		limit: 50,
		cursor: paginationToken,
	});
	const items = Array.isArray(data) ? (data as IDataObject[]) : [];
	const needle = (filter ?? '').toLowerCase();
	return {
		results: items
			.map((item) => ({ name: label(item), value: value(item) }))
			.filter((r) => !needle || r.name.toLowerCase().includes(needle) || r.value.includes(needle)),
		paginationToken: meta.has_more ? (meta.next_cursor as string) : undefined,
	};
}

export class Taplio implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Taplio',
		name: 'taplio',
		icon: { light: 'file:taplio.svg', dark: 'file:taplio.dark.svg' },
		group: ['output'],
		version: 1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description:
			'Write, schedule and engage on LinkedIn with Taplio: drafts, posts, comments, likes, connections, leads and analytics',
		defaults: {
			name: 'Taplio',
		},
		usableAsTool: true,
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [
			{
				name: 'taplioApi',
				required: true,
			},
		],
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{ name: 'Analytics', value: 'analytics' },
					{ name: 'Comment', value: 'comment' },
					{ name: 'Connection', value: 'connection' },
					{ name: 'Draft', value: 'draft' },
					{ name: 'Inspiration', value: 'inspiration' },
					{ name: 'Lead', value: 'lead' },
					{ name: 'Like', value: 'like' },
					{ name: 'Post', value: 'post' },
				],
				default: 'draft',
			},
			...draftOperations,
			...draftFields,
			...postOperations,
			...postFields,
			...analyticsOperations,
			...analyticsFields,
			...inspirationOperations,
			...inspirationFields,
			...commentOperations,
			...commentFields,
			...likeOperations,
			...likeFields,
			...connectionOperations,
			...connectionFields,
			...leadOperations,
			...leadFields,
		],
	};

	methods = {
		listSearch: {
			async searchDrafts(
				this: ILoadOptionsFunctions,
				filter?: string,
				paginationToken?: string,
			): Promise<INodeListSearchResult> {
				return await searchList.call(
					this,
					'/posts/drafts',
					{},
					filter,
					paginationToken,
					(d) => preview(d.content),
					(d) => String(d.id),
				);
			},
			async searchScheduledPosts(
				this: ILoadOptionsFunctions,
				filter?: string,
				paginationToken?: string,
			): Promise<INodeListSearchResult> {
				return await searchList.call(
					this,
					'/posts',
					{ status: 'scheduled' },
					filter,
					paginationToken,
					(p) =>
						`${String(p.scheduled_for ?? '')
							.slice(0, 16)
							.replace('T', ' ')} ${preview(p.content, 60)}`.trim(),
					(p) => String(p.id),
				);
			},
			async searchCommentDrafts(
				this: ILoadOptionsFunctions,
				filter?: string,
				paginationToken?: string,
			): Promise<INodeListSearchResult> {
				return await searchList.call(
					this,
					'/comments/drafts',
					{},
					filter,
					paginationToken,
					(c) => `[${String(c.status)}] ${preview(c.content, 70)}`,
					(c) => String(c.id),
				);
			},
		},
		loadOptions: {
			async getCuratedFeeds(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
				const { data } = await taplioApiRequest.call(this, 'GET', '/engagement/feeds');
				const feeds = Array.isArray(data) ? (data as IDataObject[]) : [];
				return feeds.map((f) => ({ name: String(f.name ?? f.id), value: String(f.id) }));
			},
		},
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];
		const timeZone = this.getTimezone();

		for (let i = 0; i < items.length; i++) {
			try {
				const resource = this.getNodeParameter('resource', i) as string;
				const operation = this.getNodeParameter('operation', i) as string;
				const locator = (name: string) =>
					String(this.getNodeParameter(name, i, '', { extractValue: true })).trim();
				const listParams = () => ({
					returnAll: this.getNodeParameter('returnAll', i, false) as boolean,
					limit: this.getNodeParameter('limit', i, 50) as number,
				});

				let result: IDataObject | IDataObject[] | null = null;

				if (resource === 'draft') {
					if (operation === 'create') {
						const content = this.getNodeParameter('content', i) as string;
						const extra = this.getNodeParameter('additionalFields', i, {}) as IDataObject;
						const created = await taplioApiRequest.call(
							this,
							'POST',
							'/posts/drafts',
							{ content },
							undefined,
							i,
						);
						result = created.data as IDataObject;
						if (extra.mediaUrl) {
							const body: IDataObject = { url: String(extra.mediaUrl).trim() };
							if (extra.documentTitle) body.document_title = extra.documentTitle;
							const attached = await taplioApiRequest.call(
								this,
								'POST',
								`/posts/drafts/${enc(String(result.id))}/upload-url`,
								body,
								undefined,
								i,
							);
							result = attached.data as IDataObject;
						}
					} else if (operation === 'get') {
						result = (
							await taplioApiRequest.call(
								this,
								'GET',
								`/posts/drafts/${enc(locator('draftId'))}`,
								undefined,
								undefined,
								i,
							)
						).data as IDataObject;
					} else if (operation === 'getAll') {
						const { returnAll, limit } = listParams();
						result = await taplioApiRequestAll.call(this, '/posts/drafts', {}, returnAll, limit, i);
					} else if (operation === 'update') {
						const content = this.getNodeParameter('content', i) as string;
						result = (
							await taplioApiRequest.call(
								this,
								'PATCH',
								`/posts/drafts/${enc(locator('draftId'))}`,
								{ content },
								undefined,
								i,
							)
						).data as IDataObject;
					} else if (operation === 'delete') {
						const id = locator('draftId');
						await taplioApiRequest.call(
							this,
							'DELETE',
							`/posts/drafts/${enc(id)}`,
							undefined,
							undefined,
							i,
						);
						result = { id, deleted: true };
					} else if (operation === 'attachMedia') {
						const extra = this.getNodeParameter('additionalFields', i, {}) as IDataObject;
						const body: IDataObject = {
							url: (this.getNodeParameter('mediaUrl', i) as string).trim(),
						};
						if (extra.documentTitle) body.document_title = extra.documentTitle;
						result = (
							await taplioApiRequest.call(
								this,
								'POST',
								`/posts/drafts/${enc(locator('draftId'))}/upload-url`,
								body,
								undefined,
								i,
							)
						).data as IDataObject;
					}
				} else if (resource === 'post') {
					if (operation === 'get') {
						const id = this.getNodeParameter('postId', i) as string;
						result = (
							await taplioApiRequest.call(this, 'GET', `/posts/${enc(id)}`, undefined, undefined, i)
						).data as IDataObject;
					} else if (operation === 'getAll') {
						const { returnAll, limit } = listParams();
						const filters = this.getNodeParameter('filters', i, {}) as IDataObject;
						const qs: IDataObject = { status: filters.status };
						if (filters.from) qs.from = toIsoDateTime(filters.from, timeZone);
						if (filters.to) qs.to = toIsoDateTime(filters.to, timeZone);
						result = await taplioApiRequestAll.call(this, '/posts', qs, returnAll, limit, i);
					} else if (operation === 'schedule') {
						const scheduledFor = toIsoDateTime(this.getNodeParameter('scheduledFor', i), timeZone);
						result = (
							await taplioApiRequest.call(
								this,
								'POST',
								`/posts/drafts/${enc(locator('draftId'))}/schedule`,
								{ scheduled_for: scheduledFor },
								undefined,
								i,
							)
						).data as IDataObject;
					} else if (operation === 'publish') {
						result = (
							await taplioApiRequest.call(
								this,
								'POST',
								`/posts/drafts/${enc(locator('draftId'))}/commit`,
								undefined,
								undefined,
								i,
							)
						).data as IDataObject;
					} else if (operation === 'unschedule') {
						result = (
							await taplioApiRequest.call(
								this,
								'POST',
								`/posts/drafts/${enc(locator('scheduledPostId'))}/unschedule`,
								undefined,
								undefined,
								i,
							)
						).data as IDataObject;
					}
				} else if (resource === 'analytics') {
					const qs: IDataObject = {
						from: toDateOnly(this.getNodeParameter('from', i, '')),
						to: toDateOnly(this.getNodeParameter('to', i, '')),
					};
					if (operation === 'getOverview') {
						result = (
							await taplioApiRequest.call(this, 'GET', '/analytics/overview', undefined, qs, i)
						).data as IDataObject;
					} else if (operation === 'getPosts') {
						const { returnAll, limit } = listParams();
						result = await taplioApiRequestAll.call(
							this,
							'/analytics/posts',
							qs,
							returnAll,
							limit,
							i,
						);
					}
				} else if (resource === 'inspiration') {
					if (operation === 'search') {
						const filters = this.getNodeParameter('filters', i, {}) as IDataObject;
						const qs: IDataObject = {
							...filters,
							query: this.getNodeParameter('query', i) as string,
							limit: this.getNodeParameter('limit', i, 10) as number,
						};
						result = (await taplioApiRequest.call(this, 'GET', '/inspirations', undefined, qs, i))
							.data as IDataObject[];
					}
				} else if (resource === 'comment') {
					if (operation === 'create') {
						const extra = this.getNodeParameter('additionalFields', i, {}) as IDataObject;
						const body: IDataObject = {
							post_urn: (this.getNodeParameter('postUrn', i) as string).trim(),
							content: this.getNodeParameter('content', i) as string,
						};
						if (extra.commentId) body.comment_id = String(extra.commentId).trim();
						result = (
							await taplioApiRequest.call(this, 'POST', '/comments/drafts', body, undefined, i)
						).data as IDataObject;
					} else if (operation === 'update') {
						const content = this.getNodeParameter('content', i) as string;
						result = (
							await taplioApiRequest.call(
								this,
								'PATCH',
								`/comments/drafts/${enc(locator('commentDraftId'))}`,
								{ content },
								undefined,
								i,
							)
						).data as IDataObject;
					} else if (operation === 'delete') {
						const id = locator('commentDraftId');
						await taplioApiRequest.call(
							this,
							'DELETE',
							`/comments/drafts/${enc(id)}`,
							undefined,
							undefined,
							i,
						);
						result = { id, deleted: true };
					} else if (operation === 'get') {
						result = (
							await taplioApiRequest.call(
								this,
								'GET',
								`/comments/drafts/${enc(locator('commentDraftId'))}`,
								undefined,
								undefined,
								i,
							)
						).data as IDataObject;
					} else if (operation === 'send') {
						result = (
							await taplioApiRequest.call(
								this,
								'POST',
								`/comments/drafts/${enc(locator('commentDraftId'))}/commit`,
								undefined,
								undefined,
								i,
							)
						).data as IDataObject;
					} else if (operation === 'cancel') {
						result = (
							await taplioApiRequest.call(
								this,
								'POST',
								`/comments/drafts/${enc(locator('commentDraftId'))}/cancel`,
								undefined,
								undefined,
								i,
							)
						).data as IDataObject;
					} else if (operation === 'getDrafts') {
						const { returnAll, limit } = listParams();
						const filters = this.getNodeParameter('filters', i, {}) as IDataObject;
						result = await taplioApiRequestAll.call(
							this,
							'/comments/drafts',
							{ status: filters.status },
							returnAll,
							limit,
							i,
						);
					} else if (operation === 'getPosted') {
						const { returnAll, limit } = listParams();
						const filters = this.getNodeParameter('filters', i, {}) as IDataObject;
						result = await taplioApiRequestAll.call(
							this,
							'/comments',
							{ post_urn: filters.post_urn },
							returnAll,
							limit,
							i,
						);
					} else if (operation === 'findPostsToComment') {
						const source = this.getNodeParameter('source', i) as string;
						const qs: IDataObject = {
							source,
							limit: this.getNodeParameter('limit', i, 10) as number,
						};
						if (source === 'curated_feed') qs.feed = this.getNodeParameter('feed', i, '') as string;
						result = (
							await taplioApiRequest.call(this, 'GET', '/engagement/feed', undefined, qs, i)
						).data as IDataObject[];
					} else if (operation === 'findCommentsToReply') {
						const postIds = (this.getNodeParameter('postIds', i) as string)
							.split(',')
							.map((s) => s.trim())
							.filter(Boolean)
							.join(',');
						const qs: IDataObject = {
							post_ids: postIds,
							limit: this.getNodeParameter('limit', i, 10) as number,
						};
						result = (
							await taplioApiRequest.call(this, 'GET', '/engagement/comments', undefined, qs, i)
						).data as IDataObject[];
					}
				} else if (resource === 'like') {
					const postUrn = (this.getNodeParameter('postUrn', i) as string).trim();
					if (operation === 'create') {
						result = (
							await taplioApiRequest.call(
								this,
								'POST',
								'/likes',
								{ post_urn: postUrn },
								undefined,
								i,
							)
						).data as IDataObject;
					} else if (operation === 'cancel') {
						result = (
							await taplioApiRequest.call(
								this,
								'POST',
								`/likes/${enc(postUrn)}/cancel`,
								undefined,
								undefined,
								i,
							)
						).data as IDataObject;
					} else if (operation === 'get') {
						result = (
							await taplioApiRequest.call(
								this,
								'GET',
								`/likes/${enc(postUrn)}`,
								undefined,
								undefined,
								i,
							)
						).data as IDataObject;
					}
				} else if (resource === 'connection') {
					if (operation === 'getAll') {
						const { returnAll, limit } = listParams();
						result = await taplioApiRequestAll.call(this, '/connections', {}, returnAll, limit, i);
					} else {
						const username = toLinkedInUsername(this.getNodeParameter('username', i) as string);
						if (operation === 'send') {
							result = (
								await taplioApiRequest.call(
									this,
									'POST',
									'/connections',
									{ username },
									undefined,
									i,
								)
							).data as IDataObject;
						} else if (operation === 'cancel') {
							result = (
								await taplioApiRequest.call(
									this,
									'POST',
									`/connections/${enc(username)}/cancel`,
									undefined,
									undefined,
									i,
								)
							).data as IDataObject;
						} else if (operation === 'get') {
							result = (
								await taplioApiRequest.call(
									this,
									'GET',
									`/connections/${enc(username)}`,
									undefined,
									undefined,
									i,
								)
							).data as IDataObject;
						}
					}
				} else if (resource === 'lead') {
					if (operation === 'search') {
						const filters = this.getNodeParameter('filters', i, {}) as IDataObject;
						const qs: IDataObject = {
							...filters,
							limit: this.getNodeParameter('limit', i, 10) as number,
						};
						result = (await taplioApiRequest.call(this, 'GET', '/leads', undefined, qs, i))
							.data as IDataObject[];
					}
				}

				if (result === null) {
					throw new NodeOperationError(
						this.getNode(),
						`The operation "${operation}" is not supported for the resource "${resource}"`,
						{ itemIndex: i },
					);
				}

				const executionData = this.helpers.constructExecutionMetaData(
					this.helpers.returnJsonArray(result ?? {}),
					{ itemData: { item: i } },
				);
				returnData.push(...executionData);
			} catch (error) {
				if (this.continueOnFail()) {
					returnData.push({
						json: { error: (error as Error).message },
						pairedItem: { item: i },
					});
					continue;
				}
				if (error instanceof NodeApiError || error instanceof NodeOperationError) {
					const nodeError: NodeApiError | NodeOperationError = error;
					throw nodeError;
				}
				throw new NodeOperationError(this.getNode(), error as Error, { itemIndex: i });
			}
		}

		return [returnData];
	}
}
