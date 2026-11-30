<p align="center">
  <img src="https://raw.githubusercontent.com/TaplioOfficial/n8n-nodes-taplio/main/assets/taplio-logo.png" width="96" height="96" alt="Taplio logo">
</p>

# @taplio/n8n-nodes-taplio

This is an n8n community node package for [Taplio](https://taplio.com). It lets you use Taplio in your n8n workflows to write, schedule and engage on LinkedIn.

Taplio helps creators and teams grow on LinkedIn: draft and schedule posts, publish them, find posts and comments worth engaging with, queue likes, comments and connection requests, search the Taplio lead database and read account analytics.

[n8n](https://n8n.io/) is a [fair-code licensed](https://docs.n8n.io/sustainable-use-license/) workflow automation platform.

- [Installation](#installation)
- [Credentials](#credentials)
- [Operations](#operations)
- [Trigger](#trigger)
- [Using Taplio with AI agents](#using-taplio-with-ai-agents)
- [Example workflows](#example-workflows)
- [Compatibility](#compatibility)
- [Resources](#resources)

## Installation

Follow the [installation guide](https://docs.n8n.io/integrations/community-nodes/installation/) in the n8n community nodes documentation and install `@taplio/n8n-nodes-taplio`.

## Credentials

The nodes use a personal Taplio API key.

1. Sign in to [Taplio](https://app.taplio.com). The API is available on paid Taplio plans.
2. Open **Settings**, then the **Integrations** tab, and copy your API key.
3. In n8n, create a **Taplio API** credential and paste the key.

n8n tests the credential with a light read of your drafts. Each key acts on the LinkedIn account connected to that Taplio user.

## Operations

All actions that reach LinkedIn (publishing, likes, comments, connection requests) are queued by Taplio and sent on your account's schedule. Queued likes, comments and connection requests can be cancelled until they are sent.

| Resource        | Operations                                                                                                                                               |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Draft**       | Create (optionally with a media URL), Get, Get Many, Update, Delete, Attach Media                                                                        |
| **Post**        | Schedule a draft, Publish a draft now, Unschedule, Get, Get Many (filter by status and date)                                                             |
| **Analytics**   | Get Account Overview (daily impressions, likes, comments, shares, followers, connections, profile views), Get Post Analytics                             |
| **Inspiration** | Search high-performing LinkedIn posts in the Taplio library                                                                                              |
| **Comment**     | Create Draft, Update Draft, Delete Draft, Get Draft, Get Many Drafts, Send, Cancel, Get Many Posted, Find Posts to Comment On, Find Comments to Reply To |
| **Like**        | Like a post or comment, Cancel, Get                                                                                                                      |
| **Connection**  | Send a connection request, Cancel, Get, Get Many                                                                                                         |
| **Lead**        | Search the Taplio lead database by keywords, job title, seniority, department, industry, country, company, company size and followers                    |

Some operations need a specific Taplio plan:

- Scheduling and publishing: Starter or above.
- Comments, likes and engagement searches: Growth or above.
- Connection requests and lead search: Pro.

Inspiration searches and lead results count toward daily allowances that depend on your plan.

## Trigger

The **Taplio Trigger** node polls Taplio and starts a workflow when:

- a new post draft is created,
- a post is scheduled,
- Taplio publishes a post on LinkedIn,
- a comment draft is created.

On its first activation the trigger records what already exists and only emits records created after that.

## Using Taplio with AI agents

The Taplio node can be used as a tool by the n8n **AI Agent** node, so an agent can create drafts, look up analytics or find posts to comment on. On self-hosted n8n, community nodes used as tools may need `N8N_COMMUNITY_PACKAGES_ALLOW_TOOL_USAGE=true`.

Review what you let an agent do: publishing, sending comments, likes and connection requests act on your real LinkedIn account. A safe default is to let the agent create drafts and comment drafts, and keep sending as a human step in Taplio.

## Example workflows

- **Weekly ideas to drafts**: a Schedule Trigger runs every Monday, Taplio **Inspiration > Search** finds top posts on your topic, an AI step rewrites the angle in your voice, and Taplio **Draft > Create** saves each one as a draft to review in Taplio.
- **Report on what you published**: **Taplio Trigger** on _New Published Post_, wait two days, then **Analytics > Get Post Analytics** and send the numbers to your team chat.
- **Reply to new comments**: a Schedule Trigger runs hourly, **Comment > Find Comments to Reply To** on your latest posts, and **Comment > Create Draft** prepares replies for you to send from Taplio.

## Compatibility

Tested with n8n 2.49. Requires n8n 1.0 or later.

## Resources

- [n8n community nodes documentation](https://docs.n8n.io/integrations/#community-nodes)
- [Taplio API reference (OpenAPI)](https://api.taplio.com/v1.json)
- [How to access and use the Taplio API](https://intercom.help/TaplioAndTweetHunter/en/articles/15806126-how-to-access-and-use-the-taplio-api)

## License

[MIT](LICENSE)
