# Shikarisøkesearch mobile workspace preview

Run `npm install`, `npm run dev`, then open `/workspace` or the main-page link. This preview needs no API keys. On Node 24, run `node --test tests/workspace-draft.test.mjs`.

- Use Browse to search by county, address, or parcel, and filter property type separately from sale status.
- Open the archived Spokane tax foreclosure record to inspect its county sources. It is not an active listing or verified direct-sale opportunity. The Cash offer tab routes to the fictional practice record.
- On the fictional multifamily record, enter a cash amount, prepare the text, and approve the exact visible draft for practice. Editing the recipient, amount, or text clears approval even if the prior value is restored. Take over also clears approval.
- The default property view is a seller chat with separate buyer and seller bubbles, a manual composer and review, and a separate Contracts screen. No chat replies are live.
- Conversations and contracts are not connected to external providers. Approval is local UI state, not a server-side authorization or an actual send.
- The approved visual direction is black, purple, and red. An optional private artwork preview flag will show a locally supplied `public/shikari-brand.webp`; the artwork is not committed here.

No live feed, write to Supabase, accounts, paid features, or production deployment are included. Before adding any real sending: enforce authentication, tenant isolation, exact recipient and approved version checks on the server, duplicate prevention, and a separate review for contracts. Do not treat this local control as enforcing a future send endpoint.
- Switch properties from the scrollable left list without leaving the property view. On phones, open **Properties** to slide the list in from the left. Fictional chats and their unsent drafts are isolated per property until page reload; the historical listing never opens a seller composer.
