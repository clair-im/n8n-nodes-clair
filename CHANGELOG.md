# Changelog

## 0.3.0

- Google Maps: Search returns 20 places a page. New Page and Cursor fields open
  the next pages, and Places goes up to 20. A workflow that asks for more than
  20 gets a 400 error from the API: set Places to 20 or less and use Page or
  Cursor for the rest.
- Amazon: ZIP Code costs nothing extra. It isn't supported for the Netherlands
  and Belgium, where the API returns a 400 error.
- Glassdoor: Location says which places it takes.
- Web Scraper: Country says where a page is loaded from when it is left out.
- README: how to install the node now that n8n has verified it.

## 0.2.0

- Removed four operations whose endpoints Clair has retired: Instagram's Get
  Contact Details and Get Tagged Posts, and X's Get Followers and Get
  Following. A workflow that uses one gets a 410 error from the API.
- X: Get Account Posts no longer has Replies; Get Replies and Search Accounts
  return one page, so they have no Cursor.
- LinkedIn: Get Company Posts returns one page, so it has no Cursor.
- Google Search: Page goes up to 3.

## 0.1.1

- Passes n8n's package scan. Five sources have singular names: Google Maps
  Place, Google News Article, Google Trends Data, Reuters Article and Website
  Contact. Google News's token fields are named as the public IDs they are.
- No change to what the node sends to the API.

## 0.1.0

- First release: a Clair node with 87 operations across 27 sources (search
  engines, maps, marketplaces, job boards, news sites, social networks, AI
  answer engines and any web page), and a Clair API credential.
- List operations output one item per result, with an option to return the
  whole response and its `next_cursor`.
- Usable as an AI Agent tool.
