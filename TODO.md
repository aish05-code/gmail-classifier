# TODO: Improve Gmail Classifier UI

## Steps to Complete

- [x] Update `/api/gmail/route.ts` to accept `max` query parameter and pass it to `fetchEmails`
- [x] Add dropdown in `app/page.tsx` for selecting number of emails to fetch (options: 5, 10, 15, 20)
- [x] Update `fetchEmails` function in `app/page.tsx` to send selected count as query param
- [x] Add state for view mode (main view vs classifications view) in `app/page.tsx`
- [x] After successful classification, switch to classifications view (hide fetched emails, show classifications prominently)
- [x] Add "Back" button in classifications view to return to main view
- [x] Make classification items expandable for email preview (show from, subject, snippet on click)
- [x] Improve UI styling and responsiveness (loading states, better layout)
- [x] Change background to white
- [x] Update color scheme to shades of purple
- [x] Improve font style (add better typography)

## Followup Steps
- [x] Test fetching emails with different counts
- [x] Test classification and preview functionality
- [x] Verify UI responsiveness and handle edge cases (no emails, errors)
- [x] Ensure emails are fetched in chronological order (most recent first)
- [x] Test sidebar displays full email body
- [x] Verify code efficiency improvements (removed unused files, optimized storage)
