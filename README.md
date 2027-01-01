# n8n-nodes-clair

The [Clair API](https://clair.im) in n8n: live web data from search engines,
maps, marketplaces, job boards, news sites, social networks and AI answer
engines, every source in the same response shape, with one API key.

Use it to pull Google results, Maps leads, Amazon products and reviews,
LinkedIn profiles and jobs, YouTube transcripts, news articles or any web page
into a workflow, or give it to an AI Agent as a tool.

[Installation](#installation) ·
[Credentials](#credentials) ·
[Operations](#operations) ·
[Usage](#usage) ·
[Compatibility](#compatibility) ·
[Resources](#resources)

## Installation

n8n has verified this node, so it installs from the editor, on n8n Cloud and on
a self-hosted n8n. An owner or admin of the instance does it once, for everyone:

1. In a workflow, open the nodes panel (**+**, or press `n`) and search for
   **Clair**.
2. Under **More from the community**, select **Clair**, then **Install**.

If it is not there, verified community nodes may be turned off: on n8n Cloud, an
owner turns them on in the instance settings of the Cloud console.

n8n installs the version it has verified, which can be older than the latest on
npm. For the latest on a self-hosted n8n, install `n8n-nodes-clair` under
**Settings → Community nodes**. n8n 3 or later needs the environment variable
`N8N_UNVERIFIED_PACKAGES_ENABLED=true` for that, which allows every unverified
node. See [n8n's installation guide](https://docs.n8n.io/integrations/community-nodes/installation/).

## Credentials

1. Sign in at [clair.im](https://clair.im/sign-in). New accounts get $1 of
   free credit, once, no card.
2. Create an API key on the [dashboard](https://clair.im/dashboard).
3. In n8n, add a **Clair API** credential and paste the key. n8n checks it
   against your account when you save.

Each successful call is billed once from your prepaid balance, however many
results it returns; a Google Maps area search is billed per map tile it
searches. Errors are free. Prices are on the
[pricing page](https://clair.im/pricing).

## Operations

Pick a **Resource** (the source), then an **Operation**. Required inputs show
on the node; the rest are under **Additional Fields**.

<!-- operations:start -->

- **Amazon**: Get Best Sellers, Get Categories, Get Offers, Get Product, Get Reviews, Get Seller, Look Up by GTIN, Search Products
- **Associated Press**: Get Article, Get Headlines
- **Bloomberg**: Get Article, Get Headlines
- **Domain Intelligence**: Get Profile
- **Facebook**: Get Comments, Get Page, Get Post, Get Posts, Get Reels
- **Glassdoor**: Get Company, Get Job, Get Salaries, Search Companies, Search Jobs
- **Google Ads Transparency**: Get Ads, Get Advertisers
- **Google AI Mode**: Ask
- **Google AI Overview**: Get AI Overview
- **Google Maps Place**: Get Leads, Get Place, Search Area, Search Places
- **Google News Article**: Get Articles
- **Google Search**: Search
- **Google Trends Data**: Get Trends
- **Indeed**: Get Company, Get Company Reviews, Get Job, Search Companies, Search Jobs
- **Instagram**: Get Account Posts, Get Account Reels, Get Comments, Get Hashtag Posts, Get Post, Get Profile, Search Reels
- **LinkedIn**: Get Company, Get Company Posts, Get Job, Get Profile, Search Jobs, Search Posts
- **Meta Ad Library**: Get Ads
- **Reddit**: Get Comments, Get Post, Get Subreddit Posts, Search
- **Reuters Article**: Get Article, Get Headlines
- **Screenshot**: Capture Page
- **Site Map**: Get URLs
- **TikTok**: Get Comments, Get Hashtag Videos, Get Profile, Get Profile Videos, Get Video, Search
- **Trustpilot**: Get Category Rankings, Get Reviews, Search Businesses
- **Web Scraper**: Scrape Page
- **Website Contact**: Get
- **X (Twitter)**: Get Account Posts, Get Post, Get Profile, Get Replies, Search Accounts, Search Posts
- **YouTube**: Get Channel Videos, Get Comments, Get Transcript, Get Video, Search
<!-- operations:end -->

## Usage

**Lists.** Operations that return a list output one n8n item per result. Turn
off **Split Results Into Items** to get the whole response instead, with
`next_cursor`. To fetch the next page, pass that value as **Cursor** under
Additional Fields, with the same other inputs.

**AI Agent.** Add Clair as a tool of an AI Agent node, choose the resource and
operation, and let the model fill in the inputs (for example with
`{{ $fromAI('q') }}`). For an agent that should choose among every source
itself, connect Clair's MCP server instead with the MCP Client Tool node:
see [the n8n guide](https://clair.im/docs/n8n).

**Screenshots.** Screenshot returns the image or PDF as base64 in
`capture.data_base64`. Add a **Convert to File** node (Move Base64 String to
File) to save or send it.

**Errors.** An error response carries an `error` code and a `detail` saying what to
change. Errors are not billed, so retrying with **Retry On Fail** is safe.

### Example: leads from Google Maps into a sheet

1. **Clair** · Google Maps Place · Get Leads · Query `dentists`, Location
   `Austin, TX`
2. **Google Sheets** · Append Row, mapping `title`, `phone`, `website` and
   `emails` from each item.

### Example: watch competitors' reviews

1. **Schedule Trigger** · every morning
2. **Clair** · Trustpilot · Get Reviews · Domain `example.com`, Sort
   `Recency`
3. **Filter** · `rating` is 2 or less
4. **Slack** · post each review to a channel

## Compatibility

Tested on n8n 3.7.6. The node only sends GET requests with query parameters, so it uses no recent node APIs.

## Resources

- [Clair API documentation](https://clair.im/docs)
- [n8n community nodes documentation](https://docs.n8n.io/integrations/#community-nodes)

## Development

The resources and operations in `nodes/Clair/resources` are generated from
`catalog.json`, the Clair API's own list of endpoints and their input schemas.
Do not edit them by hand.

```sh
npm install
npm run generate   # rewrite nodes/Clair/resources and the Operations list above
npm run lint
npm run dev        # n8n with this node at http://localhost:5678 (needs Docker)
```

CI fails when the generated files are out of date with `catalog.json`.
