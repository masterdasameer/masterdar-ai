# Image Search

**Status:** Planned  
**Category:** Search & Media  
**Workflow Export:** `../../workflows/image-search.json`

## Purpose

Accept a search query and optional result limit from the portfolio UI, trigger an n8n webhook workflow, normalize safe metadata from an external image provider, and render the returned items without exposing provider API keys to the browser.

## Required Credentials (Names Only)

Configure these directly inside **n8n Credentials** — never inside browser code or GitHub:

- `Image Search Provider API`

## Webhook Contract

**Endpoint:** `POST <YOUR_PUBLIC_N8N_WEBHOOK_URL>`

### Request Payload

```json
{
  "query": "minimalist architecture daylight",
  "limit": 6
}
```

### Expected Response Payload

```json
{
  "ok": true,
  "query": "minimalist architecture daylight",
  "results": [
    {
      "title": "Concrete Courtyard",
      "imageUrl": "https://example.com/safe-image.jpg",
      "sourceName": "Provider Name",
      "sourceUrl": "https://example.com/source-page"
    }
  ]
}
```

## Migration & Testing Checklist

1. Import `workflows/image-search.json` into n8n.
2. Attach the `Image Search Provider API` credential in n8n.
3. Verify query validation and sensible max limit (`limit <= 12`).
4. Confirm CORS headers match your portfolio domain.
5. Test empty queries, provider timeouts, and valid searches before publishing.
