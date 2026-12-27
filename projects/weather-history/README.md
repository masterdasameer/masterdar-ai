# Weather & History

**Status:** Planned  
**Category:** Automation  
**Workflow Export:** `../../workflows/weather-history.json`

## Purpose

Accept a location and optional date from the Masterdar AI portfolio UI, send a JSON request to a public n8n webhook, and display current/historical weather context returned by the workflow.

## Required Credentials (Names Only)

Configure these directly inside **n8n Credentials** — never inside browser code or GitHub:

- `Weather Provider API` (optional if using a keyless public endpoint)
- `Historical Notes / Archive API` (optional extension)

## Webhook Contract

**Endpoint:** `POST <YOUR_PUBLIC_N8N_WEBHOOK_URL>`

### Request Payload

```json
{
  "location": "Dhaka",
  "date": "2026-12-23"
}
```

### Expected Response Payload

```json
{
  "ok": true,
  "location": "Dhaka",
  "date": "2026-12-23",
  "weather": {
    "summary": "Clear and mild",
    "temperatureC": 24,
    "humidityPercent": 58
  },
  "historicalNote": "Short historical summary returned by n8n."
}
```

## Migration & Testing Checklist

1. Import `workflows/weather-history.json` into n8n.
2. Attach required credentials using n8n's credential vault.
3. Verify CORS allows your published portfolio origin.
4. Test both valid locations and missing/invalid inputs.
5. Activate the workflow and paste only its public HTTPS webhook URL into `src/config/projects.ts`.
