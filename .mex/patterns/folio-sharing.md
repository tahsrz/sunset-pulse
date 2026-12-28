---
name: folio-sharing
description: Hosting exported Folio flipbooks in Sunset Pulse.
triggers:
  - "share a flipbook"
  - "Folio"
last_updated: 2026-12-22
---

# Folio sharing

## Context
Folio runs separately in ReRasterizer. Only its standalone HTML export crosses this boundary.
Sunset Pulse hosts the validated page data and a read-only React reader. Keep the HTML, PDF
parser and editing features out of the client link.

## Steps
1. In Folio, export the approved book. Sign in to Sunset Pulse with marketing administrator
   privileges. Open Marketing → Share flipbooks at `/admin/flipbooks`.
2. Choose the HTML export, check the title, first page and expiration, then create a link.
   Copy the URL or download the QR SVG. Only use links from a deployed client-facing domain
   for distribution. Localhost links are for tests on the same computer.
3. For a particular section, turn to it and copy the address from the reader. A suffix
   like `#page/12` opens that page on mobile or its spread on desktop. The admin link
   and QR still open the cover. A missing page in a replacement falls back to the cover.
4. Replace a book with another Folio export to retain its URL and QR code. Unpublish to
   withdraw access. Anyone with a current link can read and forward it. Use this for
   material cleared for distribution. Revocation cannot recall saved copies.

## Gotchas
- Configure the app's existing MongoDB connection and marketing access before rollout.
  The app creates `folio_shares` and `folio_pages` with unique, lookup and TTL indexes.
  Use a database account that can create indexes and read and write those collections.
  Review storage capacity first. No entire exported file is uploaded.
- Up to 128 MB per export, 500 pages, 4 MB per serialized page. Page uploads are staged
  for an hour. A stable link points to one revision. The old revision is removed after a
  successful swap. A client holding the old page open may need to refresh.
- Preserve the access check in front of every admin database call. Keep public book
  requests separate from login redirects and site chrome. Every page and thumbnail
  request validates both the link and current revision. Do not log reader URLs.

## Verify
- Run the sharing, operator-access and app-route-catalog tests. Run typecheck after Next
  generates its image and route declarations, then build.
- On an isolated local MongoDB, verify import, link navigation, QR download, replacement,
  stale mutation rejection, expiry and unpublish. Verify the real production identity
  and quota separately before rollout.

## Debug
A 403 requires marketing authority on the same origin. A 409 indicates an incomplete
upload or stale revision. Check the current library before retrying a failed publication.
A 503 requires checking MongoDB availability, index privileges and capacity.
