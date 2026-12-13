# Structured output article review — 2026-12-13

Production release 60eedd621b9e2a6d3dff3b7b1403ad10b01d6f8e, live verification 49062185577: article HTTP 200, 85 indexable URLs, successful static audit, push publication returned one new item and zero sends.

## Keyword evidence

MCP v1.1.0 service and provider checks succeeded. Google Ads requestPermitted false, POLICY_UNCONFIRMED; no Ads calls. Google Trends unavailable. GSC on the new domain for structured output and JSON schema returned no visible query rows during 2026-11-13 to 2026-12-09 (prepublication, not evidence of zero demand).

Bing keyword records fetched 2026-12-13 03:54:09–03:54:50 UTC. Returned weeks within 2026-06-20–2026-12-05.

| Query | IN rows | IN exact impressions | US rows | US exact impressions |
|---|---:|---:|---:|---:|
| LLM structured output | 0 | unavailable | 0 | unavailable |
| structured output | 1 | 0 | 14 | 24 |
| JSON schema | 24 | 24 | 24 | 1412 |
| JSON schema validation | 13 | 12 | 22 | 77 |

These are sums of returned Bing historical impressions, not Google monthly volume. Missing weeks not imputed. Keep primary intent LLM structured output; secondary JSON Schema validation, JSON mode vs structured output, LLM output validation and Pydantic validation. Preserve title, URL, description and publication date; add contextual links and existing topic clusters. No numerical organic ranking difficulty claim.

## Tested evidence

Python local environment, jsonschema 4.26.0. Run python examples/structured_output_gate.py. Fixture source commit e929966e8680361f87a683528ea2d68fa44a0b6c. Nine cases passed expected decision and simulated write assertions. Five schema-valid, four of those rejected or reviewed; one simulated write. No model inference, no external writes, no production accuracy benchmark. Intent and permission are trusted fixture inputs. Schema support differs across providers; cite OpenAI structured outputs guide for strict schema requirements. Project links describe current prototype and concept scope, not completed products.
