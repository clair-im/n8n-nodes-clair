# Changelog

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
