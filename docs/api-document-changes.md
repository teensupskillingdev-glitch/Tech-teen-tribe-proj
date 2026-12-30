# Changes not yet in the API document

The frontend follows *Alumni Fund API reference and integration guide
(latest)*. While building the screens from the Figma designs we needed some
things that document doesn't cover, or doesn't spell out. This file lists
each one, so they can be added to the API document and to the Express API.

Last updated: 29 December 2026.

**How to read each entry**

- **Needs API work:** the Express API must add or change something before
  the screen works with real data.
- **Needs a decision:** the document is unclear; the frontend picked one
  reading and needs it confirmed.
- **Frontend only:** no API change needed. It's listed so the document's
  readers know the app behaves this way.

The backend team answered the open questions on 18 December 2026. Each
answered entry says **Answered:** with the decision, and its type now says
what is left to do. The last six questions were answered the same day, so
no questions are waiting. Both rounds are listed at the end of this file.

Until a feature is switched live (`VITE_LIVE_FEATURES`), every screen runs on
mock data in `web/src/api/mocks.ts` (the admin app: `admin/src/api/mocks.ts`),
so all of this already works in the app against mocks.

## Summary

| # | Change | Endpoint | Status | Type |
|---|---|---|---|---|
| 1 | `sort` on the project list | GET `/public/projects` | Built, not committed | Needs API work (agreed) |
| 2 | Fields of a "project card" | GET `/public/projects` | Committed | Needs API work (agreed) |
| 3 | `category` filter takes the category name | GET `/public/projects` | Built, not committed | Needs API work (decided) |
| 4 | Paging for "Load more projects" | GET `/public/projects` | Built, not committed | Needs API work (decided) |
| 5 | `dedication` on recent donations | GET `/public/contributions/recent` | Committed | Needs API work |
| 6 | Shape of `school` and `media[]` on a project | GET `/public/projects/:projectId` and `/slug/:slug` | Committed | Needs API work (decided) |
| 7 | Extra project fields from the design | GET `/public/projects/:projectId` and `/slug/:slug` | Committed | Needs API work |
| 8 | Extra school fields from the design | same as 7 | Committed | Needs API work |
| 9 | Author on progress updates | GET `/public/projects/:projectId/updates` | Committed | Needs API work |
| 10 | An update's `title` is the project's name | updates (public and school) | Built, not committed | Needs API work (decided) |
| 11 | Video length is read from the file | none | Built, not committed | Frontend only |
| 12 | Page addresses and links | none | Committed and in progress | Frontend only |
| 13 | Graduation sets come from the school's timeframe | GET `/public/projects/:projectId` and `/slug/:slug`, PATCH `/schools/me` | Built, not committed | Needs API work (decided) |
| 14 | Rules for the pledge amount | POST `/contributions` | Built, not committed | Needs a decision |
| 15 | No phone number on a pledge | POST `/contributions` | Built, not committed | Needs API work (decided) |
| 16 | `visibleAs` is the giver's name | GET `/contributions/:reference/receipt` | Built, not committed | Needs API work (decided) |
| 17 | `receipt` in the createContribution response | POST `/contributions` | Built, not committed | Needs a decision |
| 18 | `channel` values for share counts | POST `/public/projects/:projectId/shares` | Built, not committed | Needs a decision |
| 19 | Contribute is "Step 1 of 2" and "Step 2 of 2" | none | Built, not committed | Frontend only (decided) |
| 20 | Wording, Instagram and receipt files | none | Built, not committed | Frontend only |
| 21 | Layout of the receipt PDF | GET `/contributions/:reference/receipt.pdf` | Built, not committed | Needs API work (agreed) |
| 22 | No name or set on an anonymous pledge | POST `/contributions` | Built, not committed | Needs API work (agreed) |
| 23 | Anonymous supporters show their amount | GET `/public/projects/:projectId/supporters` | Committed | Frontend only (decided) |
| 24 | Log in and Register follow the document, not the design | POST `/auth/schools/login`, `/auth/schools/register` | Built, not committed | Frontend only |
| 25 | School documents: PDF or Word only, and `docType` values | POST `/schools/me/documents` | Built, not committed | Needs API work (decided) |
| 26 | The Confirmation screen | GET `/schools/me/verification-status`, POST `/schools/me/documents` | Built, not committed | Needs API work (decided) |
| 27 | Dashboard cards and badges | GET `/schools/me/dashboard`, `/schools/me/projects` | Built, not committed | Frontend only (agreed) |
| 28 | Budget lines: `cost` is the price of one item | PUT `/schools/me/projects/:projectId/budget-items`, POST `.../submit` | Built, not committed | Needs API work (decided) |
| 29 | No "Payout account" on Edit Project | none | Built, not committed | Frontend only |
| 30 | The pitch allows bold, italic, lists and links | POST/PATCH `/schools/me/projects` | Built, not committed | Needs API work (decided) |
| 31 | Saving a project, and who can edit it | `/schools/me/projects/:projectId` and its media | Built, not committed | Needs API work (agreed) |
| 32 | Post Progress Update: live projects only | POST `/schools/me/projects/:projectId/updates` | Built, not committed | Needs API work (decided) |
| 33 | Donations tab | GET `/schools/me/donations` | Built, not committed | Frontend only |
| 34 | Donors tab: every donor can be emailed | GET `/schools/me/donors` | Built, not committed | Needs API work (decided) |
| 35 | Email is the only contact; anonymous donors can be emailed | GET `/schools/me/projects/:projectId/donors` | Built, not committed | Needs API work (agreed) |
| 36 | Inbox rows | GET `/schools/me/inbox` | Built, not committed | Needs API work (decided) |
| 37 | Pledge detail: status, "Mark as received" and "Cancel pledge" | GET `/schools/me/inbox/:contributionId`, POST `.../mark-received`, `.../cancel` | Built, not committed | Needs API work (decided) |
| 38 | School Profile: every detail change needs admin approval | POST `/schools/me/change-requests` (new) | Built, not committed | Needs API work (agreed) |
| 39 | Admin sign in | Supabase sign-in, GET `/me` | Built, not committed | Frontend only |
| 40 | Overview cards and queues | GET `/admin/stats`, `/admin/attention` | Built, not committed | Needs API work (decided) |
| 41 | Schools list and detail changes | GET `/admin/schools`, `/admin/school-change-requests` | Built, not committed | Needs API work |
| 42 | Verify School: extra fields | GET `/admin/schools/:schoolId` | Built, not committed | Needs API work |
| 43 | Verify School: documents and decisions | `/admin/school-documents/*`, POST `/admin/schools/:schoolId/*` | Built, not committed | Needs API work (agreed) |
| 44 | Review Project: the checklist | PUT `/admin/projects/:projectId/review` | Built, not committed | Needs API work (agreed) |
| 45 | Review Project: extra fields and decisions | GET `/admin/projects/:projectId`, POST `.../approve`, `.../request-edits`, `.../decline` | Built, not committed | Needs API work |
| 46 | Transactions list | GET `/admin/transactions` | Built, not committed | Frontend only (decided) |
| 47 | Transaction detail and its actions | GET `/admin/transactions/:contributionId` and its POSTs | Built, not committed | Needs API work (decided) |
| 48 | Notes and follow-ups | `/admin/notes`, GET `/admin/note-subjects` | Built, not committed | Needs API work (decided) |
| 49 | Settings, Help and Terms | GET `/me`, `logout` | Built, not committed | Frontend only |
| 50 | Admin two-step sign in (authenticator app) | Supabase MFA, every `/admin/*` route | Built, not committed | Needs API work |
| 51 | Admins add and rename project categories | GET, POST `/admin/categories`, PATCH `/admin/categories/:categoryId` (new) | Committed | Needs adding to the document |
| 52 | The Express API now returns the agreed formats | most routes | Committed | Done in the API |
| 53 | Admins write the Help and Terms pages | GET `/public/pages/:slug`, PUT `/admin/pages/:slug` (new) | Committed | Needs adding to the document |

## Past: built and committed

### 2. Fields of a "project card" (Needs API work)

The document says `searchProjects` returns `items: [project card]` without
listing the fields. The "Make a difference today" cards show the following,
so the frontend expects each item to have these:

| Field | Type | Shown as |
|---|---|---|
| `id`, `slug`, `title` | string | Link to the project page |
| `schoolName`, `location` | string | School line and place |
| `coverImageUrl` | string | Card photo |
| `daysLeft` | number | "12 days left" |
| `percentFunded` | number | Progress bar and "60% funded" |
| `headline` | string | Large card title, e.g. "Open a world of possibility." |
| `pitch` | string | One-sentence summary under the title |
| `categoryId`, `categoryName` | string | Tag on the photo |
| `priority` | `'urgent'` \| `'high_impact'` \| `null` | "Urgent" / "High impact" tag |
| `isSchoolVerified` | boolean | Tick beside the school name |
| `totalRaised`, `targetAmount` | number (naira) | "₦2,400,000 of ₦4,000,000 goal" |

The first six rows match what `fetchUrgentProjects` already returns. The
`projects` table has no `headline` or `priority` column.

**Answered:** yes, project cards and project details (item 7) return
`headline` and `priority`. They need columns on the `projects` table.

### 5. `dedication` on recent donations (Needs API work)

The design's "Recent givers" strip shows a line such as "In memory of
Mr John". `createContribution` already saves a `dedication`, but
`fetchRecentPublicDonations` returns only `{ displayName, schoolName,
amount }`.

**Ask:** add an optional `dedication` to each item. The frontend hides the line
when it's missing. Leave it out for anonymous gifts if the dedication could
identify the giver.

### 6. Shape of `school` and `media[]` on a project (Needs API work)

`fetchProjectById` / `fetchProjectBySlug` return `school` and `media[]`, but
the document doesn't say what's inside them. The page accepts either form, so
the backend may choose:

- `school`: a plain name (`"Makoko Community Primary"`) or an object
  `{ id, name, ... }`. The object is needed for the extras in item 8.
- `media[]`: plain image URLs, or `{ id, url, type: 'image' | 'video' }`
  (the shape `uploadProjectMedia` already returns). The object form is
  needed to play videos; a plain URL is always treated as a photo.

**Ask:** use the object forms, and return `media[]` in `sort_order`. The first
item is the main photo.

**Answered:** opening a project pulls the school's details with it. So
`school` is an object, and it also carries the school's graduation sets
(item 13).

### 7. Extra project fields from the design (Needs API work)

The project page in Figma shows more than the document returns. All of these
are optional; the page leaves out any part whose field is missing.

| Field | Type | Shown as |
|---|---|---|
| `slug` | string | Share links |
| `headline` | string | Page title (falls back to `title`) |
| `categoryName` | string | Category tag |
| `priority` | `'urgent'` \| `'high_impact'` \| `null` | Priority tag |
| `storyTitle` | string | Heading above the story (falls back to "About this project") |
| `tagline` | string | Line under the photos, after the location |
| `impact` | `{ value, label }[]` | Impact figures, e.g. "240 / pupils supported" |
| `launchedAt` | ISO date | First entry on the progress timeline |
| `budgetReviewedAt` | ISO date | "Budget reviewed" and "Reviewed 5 October 2026" |
| `budgetDocument` | `{ url, sizeBytes? }` | Downloadable budget file |

The project details response has no "% funded" field, so the page works it
out from `totalRaised` and `targetAmount`, and days left from `endDate`. No
change needed there.

### 8. Extra school fields from the design (Needs API work)

Inside the project's `school` object (see item 6):

| Field | Type | Shown as |
|---|---|---|
| `isVerified` | boolean | Verified tick and "Verified school" on the funding card |
| `pupilCount` | number | "240 pupils" |
| `kind` | string | e.g. "Public primary school" |

`isVerified` could come from `schools.verified_at`. The `schools` table has no
column for `pupilCount` or `kind` yet.

### 9. Author on progress updates (Needs API work)

The design shows who posted each update ("Posted by Mrs. Amina Bello ·
Headteacher"). `fetchProjectUpdates` returns `{ id, title, note, status,
media[], publishedAt }`.

**Ask:** add optional `authorName` and `authorRole` to each update. Both are
hidden when they're missing.

### 10. An update's `title` is the project's name (Needs API work)

`fetchProjectUpdates` returns a `title`, but `createProjectUpdate` doesn't
send one (it sends `quickStatus`, `note`, `mediaIds[]`, `notifyDonors`), and
the `project_updates` table has no `title` column.

**Answered:** the title is the project's name. The API should return the
project's `title` as each update's `title`. The frontend shows whatever
`title` the API returns, and the mocks now use the project's name.

### 12. Page addresses and links (Frontend only)

- Project pages are at `/p/:slug`, as in the document's example
  (`alumnifund.app/p/makoko-primary`). The page loads them with
  `fetchProjectBySlug`.
- "Fund Partial Amount" goes to `/p/:slug/contribute`, and "Fund Entire
  Project" goes to `/p/:slug/contribute?amount=<remaining>` so the amount is
  filled in. The contribute screen looks the project up by slug first,
  then calls the projectId-based contribution functions.
- The share icon goes to `/p/:slug/share`.
- After a pledge: `/p/:slug/contribute/:reference` ("Pledge received") and
  `/p/:slug/contribute/:reference/share` ("Share your receipt"). The
  pledge's `reference` is the only thing in the address; both pages load
  the receipt with `fetchContributionReceipt(reference)`.

## Current: built, not yet committed

### 1. `sort` on the project list (Needs API work)

The "Make a difference today" list has a sort menu, on Home and on "Explore
all projects". The document's `searchProjects` takes only `search`,
`location`, `category` and `page`.

**Ask:** accept a `sort` query parameter on GET `/public/projects`:

| Value | Order |
|---|---|
| `most_urgent` (default) | Closest `endDate` first, i.e. fewest days left |
| `most_funded` | Highest percent funded first |
| `least_funded` | Lowest percent funded first |

Example: `GET /public/projects?category=technology&sort=most_funded&page=2`.
An unknown value should fall back to `most_urgent`. Sorting has to happen
before paging, so page 2 continues the same order. Until the API supports
this, the live list comes back in its default order whatever the menu says.

**Answered:** yes, `sort` will be added to GET `/public/projects`.

### 3. The `category` filter takes the category name (Needs API work)

The document lists `category=` without saying if it's the category's `id` or
its `name`.

**Answered:** it's the name. The frontend sends the category's `name` from
`fetchProjectCategories` (e.g. `category=Infrastructure`), and the page
address shows it too (`/projects?category=Infrastructure`). The API should
match projects on the category name.

### 4. Paging for "Load more projects" (Needs API work)

"Explore all projects" loads one page at a time and shows "Load more
projects" while fewer than `total` items are on screen. This needs:

- every page except the last to hold the same number of items;
- `total` to count all matches for the current `search`, `category` and
  `sort`, not just this page;
- `page` to start at 1.

**Answered:** the page size differs by screen size. The list is one column
on phones, two on tablets and three on wide screens. The app asks for 6
cards under 768 px wide, 8 up to 1199 px (four rows of two), and 12 from
1200 px (four rows of three). It picks the size once when the list opens, so pages don't shift if
the window is resized while the list is showing.

**Ask:** accept `pageSize` on GET `/public/projects` (for example
`?page=2&pageSize=8`), with a sensible upper limit such as 24, and use 12
when it's missing. Every page except the last must hold `pageSize` items.

### 11. Video length is read from the file (Frontend only)

The gallery's play button shows a video's length ("0:42"). Media items carry
no duration, so the page reads it from the video file itself. No API change
needed. When a project has no video, the same button plays the photos as a
slideshow and shows no time.

Other uncommitted work needs nothing from the API: logo patterns that stay
fixed while scrolling, a smaller share icon, the play/pause button, and
restyling of the sort menu.

### The contribute and share pages

Built from the Figma frames for Contribute (step 1 and step 4), Share
project and Share your receipt. They use the document's functions as
written: `fetchContributionSummary`, `createContribution`,
`fetchContributionReceipt`, `downloadContributionReceiptPdf` and
`trackProjectShare`. The graduation sets come with the project instead of
from `fetchGraduationSets` (item 13). Items 13 to 20 are what the document
doesn't cover.

### 13. Graduation sets come from the school's timeframe (Needs API work)

The document has `fetchGraduationSets(schoolId)` for the "Graduation set"
dropdown, but doesn't say where a school's sets come from.

**Answered:** each school chooses a timeframe on its School Profile (first
and last graduation year). When a giver opens one of its projects, the
dropdown lists one set per year in that timeframe, newest first ("’24 Set"
… "’90 Set").

What the app does now:

- School Profile has a "Graduation sets" card with "First year" and "Last
  year" (1950 to this year) and "Save years". It saves straight away, like
  the logo, because it only decides which years givers can pick. It is not
  one of the details that wait for admin approval (item 38).
- Until a school saves a timeframe, it has no sets. The "Graduation set"
  field on the contribute page is then greyed out with a short note, isn't
  required, and the pledge sends `graduationSetId: null`.

**Ask:**

| Function | Route | Body or response |
|---|---|---|
| `saveMyGraduationYears` | PATCH `/schools/me` | Body `{ firstSetYear, lastSetYear }`, saved straight away. Refuse a first year after the last, or a year outside 1950 to this year. The app doesn't read the response. |
| `fetchMySchoolProfile` | GET `/schools/me` | Adds `firstSetYear` and `lastSetYear`, both `null` until set |
| `fetchProjectById`, `fetchProjectBySlug` | GET `/public/projects/:projectId`, `/public/projects/slug/:slug` | `school.graduationSets`: one `{ id, label }` per year in the timeframe, newest first; `[]` when none is set |

**Answered:** when a project is opened, the school's details come with it,
so the sets come with the project too. The contribute page reads
`school.graduationSets` from the project it already loaded and makes no
separate call. `fetchGraduationSets` is no longer used and can be dropped
from the document, or kept for other uses.

A pledge sends the chosen set's `id` as `graduationSetId`. In the mocks the
ids look like `s-makoko-2004`; the real ids are whatever the API returns in
`graduationSets`. Until `public` is switched live, a mock school account
uses its saved timeframe, and other mock schools use 1990 to 2024.

### 14. Rules for the pledge amount (Needs a decision)

What the page enforces before calling `createContribution`:

- at least `minimumAmount` from `fetchContributionSummary` (₦1,000 in the
  mocks), or the remaining amount if that is smaller;
- at most `amountRemaining`, so a pledge can't go over the target;
- "Entire project" sends `amount: amountRemaining` with
  `isFullRemaining: true`;
- when `amountRemaining` is 0 the page says the project is fully funded and
  shows no form.

Please confirm the API applies the same rules, and what it returns when it
refuses a pledge (for example if another giver covered the remainder a
moment earlier). The page shows the error `message` next to the Fund button.

### 15. No phone number on a pledge (Needs API work)

`createContribution` lists `phone`, but the design has no phone field (only
name or class set group, graduation set, receipt email and an optional
dedication). **Decided:** givers aren't asked for a phone number, and the page
never sends `phone`.

**Answered:** phone isn't required at all. **Ask:** make `phone` optional
on POST `/contributions` (and the `contributions.phone` column nullable),
and don't refuse a pledge without one.

### 16. `visibleAs` is the giver's name (Needs API work)

The receipt's `visibleAs` is shown under "Visible as". For anonymous pledges
it's "Anonymous Supporter", as the design shows.

**Answered:** for public pledges it's the person's name only, e.g. "Tech
Teen Tribes", without the class set. The contribute page's "Visible as" line
and the mocks now show the name only. The preview card above the form still
shows the chosen set beside the name. **Ask:** return just `fullName` as
`visibleAs` for public pledges.

### 17. `receipt` in the createContribution response (Needs a decision)

`createContribution` returns `{ contributionId, reference, receipt }` without
saying what `receipt` holds. The page only needs `reference`: it opens
"Pledge received" at `/p/:slug/contribute/:reference` and loads the receipt
with `fetchContributionReceipt`, so the page also works after a refresh. The
frontend assumes `receipt`, when present, has the same shape as
`fetchContributionReceipt`.

### 18. `channel` values for share counts (Needs a decision)

`trackProjectShare` takes `{ channel }` and lists WhatsApp, Instagram,
Facebook, X and copy link, without the exact values. The page sends
`whatsapp`, `instagram`, `facebook`, `x` and `copy_link`. Please confirm.
Failed counts are ignored and never block sharing.

### 19. Contribute is "Step 1 of 2" and "Step 2 of 2" (Frontend only)

The design labels the form "Step 1 of 4" and the confirmation "Step 4 of 4",
but there are no designs for steps 2 and 3.

**Answered:** the labels change. The form now reads "Amount & privacy · Step
1 of 2" and the confirmation "Confirmation · Step 2 of 2". The design should
be updated to match.

### 20. Wording, Instagram and receipt files (Frontend only)

- **Wording:** as the document asks in "Pledges and receipts", the design's
  "Payment successful" reads **"Pledge received"**, and the share-receipt
  label reads "Pledge received · Share receipt". "Transaction ID" on the
  confirmation shows the pledge `reference`.
- **Receipt note** on the confirmation and share-receipt pages follows
  section 5 and the "Anonymous givers" table: "A copy of your receipt has
  been sent to your email. <School> will email you through Alumni Fund with
  how to complete your pledge." Anonymous givers also see "Your name was not
  shared with the school." (It used to say the email came "with the school's
  details", which the document doesn't do.)
- **Instagram** has no web link for sharing, so its button opens the phone's
  share sheet, or on a computer copies the message and link to paste into
  Instagram. WhatsApp, Facebook and X open their own share pages.
- **What gets shared:** both share pages share the project's page
  (`/p/:slug`) with a short message, never the receipt, so a pledge's
  reference isn't posted publicly.
- **"Save"** downloads `Receipt_<reference>.pdf` from
  GET `/contributions/:reference/receipt.pdf` without a sign-in token, as the
  document describes it as public.

### 21. Layout of the receipt PDF (Needs API work)

The document says GET `/contributions/:reference/receipt.pdf` returns the
receipt as a PDF, and that `server/src/receipts.js` builds it (HTML email and
PDF, with a library such as `pdfkit`), but not what it looks like. The mocks now build a
branded receipt, and the PDF from the API should match it. A sample
rendered from the mocks is in
[receipt-pdf-sample.png](receipt-pdf-sample.png); the code that draws it is
`receiptPdf` in `web/src/api/mocks.ts`.

![Sample receipt PDF](receipt-pdf-sample.png)

One A4 page, Helvetica, laid out from top to bottom:

| Part | Content | Style |
|---|---|---|
| Header band | "Alumni Fund", then "Pledge receipt" | Brand blue `#1a73b8` band across the top; white bold title, light blue `#d5e6f2` subtitle |
| Header pattern | The logo tiles (as on the splash screen), in white | About 16% opacity, running off the right edge of the band |
| Amount | "AMOUNT PLEDGED" label, then e.g. "NGN 25,000" | Small grey caps label; large bold ink `#0f1b2d` amount |
| Status | `status` in capitals, e.g. "PLEDGED" | Green `#2e7d3a` text on a pale green pill, right of the amount |
| Details | Reference, Project, School, Visible as, Date | Grey caps labels on the left, values on the right; reference in bold; thin `#d5e6f2` lines between rows; long values wrap |
| Thank-you panel | "Thank you for supporting <school>. Your pledge brings this project one step closer to its goal." | Pale blue `#eaf4fb` rounded panel with a blue bar on the left |
| Watermark | The logo tiles in their brand colours (sky `#1a8cd0`, green `#3fa745`) | Large, centred behind the details, about 7% opacity |
| Footer | "Keep this receipt for your records. Quote reference <reference> in any enquiry." | Small grey text above a thin line at the bottom |

Field notes:

- **Amount** is written "NGN 25,000". **Answered:** NGN is fine, so no font
  needs embedding for the naira sign (₦).
- **Date** is the pledge's `createdAt` written out in full, e.g.
  "17 December 2026".
- **Visible as** uses the same text as `visibleAs` in the receipt: the
  giver's name only (item 16), or "Anonymous Supporter".
- The mock receipt adds the line "Sample receipt generated from mock data."
  under the footer. The real one should leave it out.

The document describes three copies of the receipt, and the mock only draws
the giver's copy. The same layout should serve all three, with these
differences from the document's "Anonymous givers" table and section 5. The
mock's thank-you panel already carries the giver's-copy notes below.

| Copy | Route | Extra content |
|---|---|---|
| Giver's copy | GET `/contributions/:reference/receipt.pdf` | For an anonymous giver, a note that their name was not shared with the school. For every giver, that the school will email them through Alumni Fund. |
| School's emailed receipt | sent by `receipts.js` on `createContribution` | Named giver: name, class and email (no phone: item 35). Anonymous giver: "Anonymous Supporter" and the dedication, no name or email. |
| School's records copy | GET `/schools/me/inbox/:contributionId/receipt.pdf` | Same as the school's emailed receipt. |

**Answered:** the API's PDF will follow this layout exactly, and "NGN" is
fine for the currency. The prompt below describes the layout completely.
Give it, with [receipt-pdf-sample.png](receipt-pdf-sample.png), to whoever
builds `server/src/receipts.js`: a developer or an AI coding assistant.

#### Prompt: build the receipt PDF

````text
Build the Alumni Fund pledge receipt PDF in server/src/receipts.js with
pdfkit. It must match the attached sample image (receipt-pdf-sample.png)
exactly. Use only the built-in fonts Helvetica and Helvetica-Bold. Write
money as "NGN 25,000": the letters NGN, a space, then the amount with comma
thousands separators and no decimals. Do not use the naira sign.

Function: buildReceiptPdf(receipt, copy) returns a Buffer.
- receipt: { reference, amount, visibleAs, projectTitle, schoolName,
  status, createdAt, giver?: { fullName, classSet, email }, dedication? }
- copy: "giver" or "school"

PAGE
- One A4 page, 595 x 842 points, no automatic margins.
- All positions are in points from the TOP-LEFT corner of the page.
  "Baseline y" is where the bottom of the letters sits. pdfkit places text
  by its top, so draw it at y = baseline - (font size x 0.8).
- Colours: blue #1a73b8, sky #1a8cd0, green #3fa745, green text #2e7d3a,
  green tint #e6f4e7, ink #0f1b2d, muted #5c6873, tint #eaf4fb,
  line #d5e6f2, white #ffffff.

LOGO TILES (drawn twice)
A square of side S, split into a 3 x 3 grid with gap g = 0.075 x S between
cells. Cell size c = (S - 2g) / 3. Corner radius r = 0.067 x S.
Five rounded rectangles, given as (column, row, columns wide, rows tall,
colour), with rows counted from the top:
  (0, 0, 2, 1, sky)    (2, 0, 1, 2, green)   (0, 1, 1, 2, green)
  (1, 1, 1, 1, green)  (1, 2, 2, 1, sky)
A tile at column i, row j that is a columns wide and b rows tall starts at
(i x (c + g), j x (c + g)) inside the square. It is a x c + (a - 1) x g wide
and b x c + (b - 1) x g tall.
Centre the square on the given point and rotate it 45 degrees
anticlockwise about that point (pdfkit: doc.rotate(-45, { origin })).

DRAW IN THIS ORDER
1. Watermark, first, so everything else sits on top: logo tiles, S = 340,
   centred at (297.5, 482), in their own colours, fill opacity 0.07.
2. Header band: rectangle at x 0, y 0, 595 wide, 130 tall, blue.
3. Header pattern: logo tiles, S = 170, centred at (555, 65), every tile
   white, fill opacity 0.16, clipped to the header band.
4. "Alumni Fund": Helvetica-Bold 26, white, x 56, baseline y 62.
5. Subtitle: Helvetica 12, line colour, x 56, baseline y 86.
   Giver copy: "Pledge receipt". School copy: "Pledge receipt · School copy".
6. "AMOUNT PLEDGED": Helvetica-Bold 10, muted, x 56, baseline y 190.
7. Amount: Helvetica-Bold 34, ink, x 56, baseline y 230, e.g. "NGN 25,000".
8. Status pill. Text: the status in capitals (PLEDGED, RECEIVED or
   CANCELLED). Pill width w = (number of letters x 7.2) + 24, height 22,
   corner radius 11, filled green tint. Its right edge is at x 539, so its
   left edge is at 539 - w. Its top is at y 204. Text: Helvetica-Bold 10,
   green text colour, x = 539 - w + 12, baseline y 218.5.
9. Rule: a 1 pt line in line colour from x 56 to x 539 at y 260.
10. Details. The first row's baseline is y 290. For each row:
    - label: Helvetica-Bold 10, muted, in capitals, x 56, at the baseline;
    - value: Helvetica 12, ink, x 200, wrapped to a width of 339, with
      16 pt from one line's baseline to the next. The Reference value
      is Helvetica-Bold;
    - except after the last row: a 0.75 pt line in line colour from x 56 to
      x 539, 14 pt below the value's last baseline;
    - the next row's baseline is 36 pt below this value's last baseline.
    Rows in order: Reference, Project, School, Visible as, Date.
    Date is createdAt written out in full, e.g. "17 December 2026".
    School copy only, after Date: for a named giver add Giver (fullName),
    Class (classSet, when there is one) and Email; for an anonymous giver
    add Dedication (when there is one). Never show a phone number.
11. Thank-you panel. Its top is 46 pt below the last row's last baseline.
    - Body: Helvetica 11, ink, wrapped to a width of 443, 15 pt between
      baselines.
      Giver copy: "Thank you for supporting <school>. <school> will email
      you through Alumni Fund with how to complete your pledge." For an
      anonymous giver, add " Your name was not shared with the school."
      School copy: "<giver's name, or Anonymous Supporter> pledged to
      <project>. Email them from your Alumni Fund Inbox with how to
      complete the pledge."
    - Panel: x 56, 483 wide, 34 + (number of body lines x 15) tall, corner
      radius 10, filled tint.
    - Bar: x 56, 3 wide, blue, from 10 pt below the panel's top to 10 pt
      above its bottom.
    - Heading: "Thank you" (giver copy) or "New pledge" (school copy),
      Helvetica-Bold 12, blue, x 76, baseline 22 pt below the panel's top.
    - Body lines: x 76, first baseline 40 pt below the panel's top.
12. Footer: a 0.75 pt line in line colour from x 56 to x 539 at y 764. Then
    Helvetica 9, muted, x 56, baseline y 784: "Keep this receipt for your
    records. Quote reference <reference> in any enquiry."

Add no other text. When it's done, render a giver's copy for reference
T123D3RY8IFN2, NGN 25,000, status pledged, project "A dry classroom. A
brighter future.", school "Makoko Community Primary", visible as
"Anonymous Supporter", dated 17 December 2026. Compare it with the sample
image side by side and fix any difference.
````

### 22. No name or set on an anonymous pledge (Needs API work)

`createContribution` lists `fullName` and `graduationSetId` without saying
they can be left out. **Decided:** as in the design, a giver who chooses
"Keep Me Anonymous" is asked only for the receipt email and an optional
dedication. The "Full name / Class set group" and "Graduation set" fields
are hidden while Anonymous is selected, and the pledge is sent without
`fullName` and with `graduationSetId: null`. Public pledges still require
the name, and the set when the school has sets listed.

What this changes: the document's "Anonymous givers" section already hides
an anonymous giver's name, email and phone from the school, and keeps them
on the server so that only admins can see them, for support. So the school
sees the same as before ("Anonymous Supporter", amount, reference,
dedication). The difference is that Alumni Fund no longer holds a name or
set for these givers at all: admins have only the receipt email to go on,
and donor history for them can only be matched by email (the document's
open question on alumni accounts assumes name and email).

**Answered:** yes, full name and set can be left out. **Ask:**

- make `fullName` optional on POST `/contributions` when `visibility` is
  `anonymous` (and `contributions.full_name` nullable), and keep refusing a
  public pledge without it;
- accept `graduationSetId: null` on anonymous pledges even when the school
  has sets;
- return `visibleAs: "Anonymous Supporter"` for these pledges, as now (see
  item 16), and show no name anywhere the school or the public sees the
  pledge.

The document isn't consistent on the anonymous label: most places say
"Anonymous Supporter", but `fetchRecentPublicDonations` says "Anonymous
alumnus", and the Figma preview says "Anonymous Alumnus". The frontend uses
"Anonymous Supporter" everywhere, with an "Anonymous" badge in the
contribute preview. Please confirm one label.

### 23. Anonymous supporters show their amount (Frontend only)

`fetchProjectSupporters` is described as "Supporter list: name,
affiliation, amount (masked if anonymous)". That can be read two ways:

- only the **name** is masked for anonymous gifts (shown as "Anonymous
  Supporter"), and the amount is shown as for anyone else; or
- the **amount** is masked too.

The rest of the document leans towards the first reading: the "Anonymous
givers" table hides only who gave, and the school's Donations screen shows
anonymous gifts as "Amount and date only". Recent givers
(`fetchRecentPublicDonations`) has no masking note at all.

**Answered:** the first reading. Only the name is masked, never the amount.
The project page already shows anonymous supporters as "Anonymous
Supporter" with their amount.

### The school screens

Register, Log in, Confirmation, Dashboard, Create / Edit / View project,
Post Progress Update, Alumni Donors, Donations, Donors, Inbox, pledge detail
and School Profile are built at `/schools/register`, `/schools/login` and
`/school/...`, from the Figma frames (iPhone 19, 27, 28, 31, 32, 45, 65–75,
Inbox, Inbox pledge detail; MacBook Register, confirmation, 9–20 and Inbox).
They run on mock data in `web/src/api/schoolMocks.ts`. To try them, log in
with school name "Makoko Secondary School", `makoko` and `password123`.

Where the design and the API document disagree, the screens follow the
document. Those cases are listed below so the design can be updated.

### 24. Log in and Register follow the document, not the design (Frontend only)

The document says a school logs in with the school name, one of email /
phone / username, and the password, and that Register needs a username and
an email. The Figma frames don't have these fields:

- **Log In** (iPhone 71) shows only "School name" and "Password". A third
  field, "Email, phone number or username", sits between them. Every failure
  shows the API's single "Wrong login details" message.
- **Register** (iPhone 19) has one "Contact" field and one "Official contact
  person" field. They are split into the fields `registerSchool` sends:
  Username (checked live with `checkUsernameAvailable` while the school
  types), School email, Phone number (sent as `+234…`), and the contact
  person's Full name and Role.

A school that isn't approved yet goes from Log in to the Confirmation
screen; an approved one goes to the dashboard.

### 25. School documents: PDF or Word only, and `docType` values (Needs API work)

**Answered:** school documents are PDF (`.pdf`) or Word (`.docx`) files.
Register and the Confirmation screen now accept only those. Any other file
is left out with a message naming it, and the upload box says "PDF or Word
(.docx) files". **Ask:** have POST `/schools/me/documents` refuse other file
types too.

`docType` isn't the file format. It's *what* the document is.
`uploadSchoolDocuments` sends a `docType` with each file, but the document
doesn't list the values.

**Answered:** the documents required are the ones listed in the Figma's
Verify School frame, without "Bank verification" (schools have no payout
account, item 29). So there are three, and all three are required:

| `docType` | Shown as |
|---|---|
| `registration_certificate` | Registration certificate |
| `accreditation` | Accreditation |
| `proof_of_address` | Proof of address |

What the app does now:

- Register refuses to continue until there is a file for each of the three
  types, naming the ones still missing ("Upload all three documents. Still
  missing: Accreditation and Proof of address.").
- Each file picks its type from a list under the upload box. A newly added
  file takes the first type that's still missing.
- If the upload after registering fails, the Confirmation screen asks for
  all three again. When the admin requests changes, the school can upload
  just the documents the admin asked for.
- The admin can't approve a school with a type missing (item 43).

**Ask:** list these three values in the document, have POST
`/schools/me/documents` refuse any other `docType`, and have the approval
refuse a school without one of each.

The documents upload right after `registerSchool` succeeds, because the
upload needs the new school's token. If the upload fails, the account still
exists, and the Confirmation screen asks for the files again.

### 26. The Confirmation screen (Needs API work)

- The document has no push or email for "your school was approved", so the
  screen calls `fetchMyVerificationStatus` every 15 seconds and opens the
  dashboard as soon as the status is `approved`.
- The design's "Share update" button doesn't fit this screen. It is now
  "Check again", which asks for the status straight away.
- Until a school is approved, every `/school` page sends it to this screen.
  So a pending school can't create projects or see donations.
- For `changes_requested` and `declined`, the screen shows the admin's
  `reviewerNote`. For `changes_requested` the school can upload documents
  again.

**Decided:** uploading new documents puts a `changes_requested` school back
to `pending`, and clears the old `reviewerNote`. After the upload the screen
checks the status again and shows "Awaiting confirmation".

**Answered:** yes, re-uploading puts the school back to `pending`. Any
projects and pledges the school already has stay as they are: they aren't
hidden, cancelled or sent back for review.

**Ask:** have POST `/schools/me/documents` set `schools.status` back to
`pending` when the school's status is `changes_requested`, so it returns to
the admin's verification queue, without touching the school's projects or
contributions. A new file replaces the school's earlier one of the same
`docType` (done in the API on 30 December 2026). Should the API also email the school when its status
changes?

### 27. Dashboard cards and badges (Frontend only)

- "Total Donations" shows `totalReceived`, so it counts only pledges the
  school has marked as received.
- The design's fifth card, "Active", repeats "Active Projects". It now shows
  "Pledged" (`totalPledged`), the money promised but not yet received, which
  `fetchMySchoolDashboard` returns but no card showed.
- Badges: `draft` → "Draft", `pending_review` → "Pending Admin Approval",
  `changes_requested` → "Changes requested", `active` → "Active",
  `completed` → "Completed", `declined` → "Declined". The design's "Fully
  Funded" isn't a project status: it shows for an `active` project whose
  `totalReceived` has reached `targetAmount`.
- The ⋮ menu on each project offers View project, Edit (drafts and
  `changes_requested` only), Add update (`active` and `completed` only, see
  item 32) and View donors (all but drafts).

**Answered:** yes, the fifth card shows "Pledged".

### 28. Budget lines: `cost` is the price of one item (Needs API work)

The document has `saveProjectBudgetItems`, and the admin's review checks
that the budget "total matches target". But Create / Edit Project has no
place to enter budget lines. A "Budget" box now sits under the pitch: item,
quantity and unit cost for each line, "+ Add budget line", and a running
total next to the target.

`saveProjectBudgetItems` sends `[{ item, quantity, cost }]`, the public
`BudgetItem` has `cost`, and the `budget_items` table has `unit_cost`.

**Answered:** `cost` is the price of one item (the unit cost). Each line's
total is quantity × cost, shown under the line, and the budget's total is
the sum of the line totals. The admin's Review Project works it out the
same way.

"Submit for approval" is refused until the total matches the target amount
exactly. "Save draft" saves whatever is there.

**Answered:** yes, submitting refuses a budget whose total doesn't match
the target.

**Ask:** work out line totals as `quantity × cost` wherever the API adds
up a budget, and have POST `.../submit` refuse a project whose total
doesn't match the target, with a clear message.

### 29. No "Payout account" on Edit Project (Frontend only)

As the document says ("the 'Payout account' block on Edit Project … go"),
and as decided with the product owner, the "Payout account" block in iPhone
69 ("Payouts go only to a verified school account") is gone. No money moves
through Alumni Fund. The design should drop it too.

### 30. The pitch allows bold, italic, lists and links (Needs API work)

The design's pitch box has a toolbar (B, I, U, bullet and numbered lists,
link). The document says only `pitch`, a text column.

**Answered:** the pitch allows formatting. The app keeps it in the `pitch`
column as Markdown, a plain-text format:

| Toolbar button | Writes | Shows as |
|---|---|---|
| B | `**words**` | **bold** |
| I | `*words*` | *italic* |
| Bulleted list | `- item` at the start of each line | a bulleted list |
| Numbered list | `1. item` at the start of each line | a numbered list |
| Link | `[words](https://…)` | a link that opens in a new tab |

- Underline is left out: Markdown has no underline, and on a web page
  underlined words look like links.
- The school writes it with the toolbar, and "Preview" shows it as givers
  will see it. The public project page and the admin's Review Project show
  it formatted. Project cards show it as plain text, with the marks removed.
- Only `http://`, `https://` and `mailto:` links work. Anything else shows
  as plain text. The pitch is never inserted as HTML, so a school can't add
  scripts or styling.

**Ask:** store the pitch as typed. Anything the API builds from it, such as
emails, must escape it as text (or render the same Markdown safely), never
insert it as HTML.

### 31. Saving a project, and who can edit it (Needs API work)

- Photos and videos can only be uploaded to a project that exists
  (`uploadProjectMedia(projectId, …)`). On Create Project, the files wait
  until "Save draft" or "Submit for approval": the app creates the draft,
  saves the budget lines, then uploads the files. "Submit for approval"
  always saves first.
- Only `draft` and `changes_requested` projects can be edited. Other
  statuses show a note instead of the form. Please have PATCH and PUT
  `.../budget-items` refuse the others with 409.
- `fetchMyProjectById` should return the project's `slug`, for the "Share
  this project" links on View project, and `categoryId`, for the form. The
  document lists only "project with `media[]`, `budgetItems[]`, `updates[]`,
  `reviewerNote`". **Answered:** yes, it can return both.
- Sharing (Facebook, WhatsApp, Copy link) shows only for `active` and
  `completed` projects; before that the project has no public page.

### 32. Post Progress Update: live projects only (Needs API work)

- The design has both "Notify donors" (iPhone 31) and "Notify Alumni"
  (iPhone 70) for the same switch. The screen uses "Notify Alumni", with
  "Send a push notification to donor and interested alumni". It sends
  `notifyDonors`, on by default.
- The project list shows every project. Projects that can't take updates
  are marked "(draft)", "(not approved yet)" or "(declined)". Choosing one
  shows the design's warning, with the reason, and disables "Publish
  update".
- Proof photos upload as soon as they are picked (they need the project's
  id), and their ids go in `mediaIds`.

**Answered:** no. Updates can only be posted on live projects (`active` or
`completed`), not while a project is `draft`, `pending_review`,
`changes_requested` or `declined`. The dashboard's ⋮ menu and View project
offer "Add update" only on live projects. **Ask:** have
`createProjectUpdate` refuse the other statuses with 409. The document only
refuses drafts.

### 33. Donations tab (Frontend only)

The design's green "Confirmed" badge becomes the document's Pledged,
Received or Cancelled. Each row opens the pledge in the Inbox. "Load more"
fetches the next page while fewer than `total` are shown. The page size is
whatever the API returns (the mocks use 10).

### 34. Donors tab: every donor can be emailed (Needs API work)

- The design's mail button needs somewhere to go. Schools can only email a
  giver through a pledge's Inbox page, so the frontend expects
  `lastContributionId` (the giver's latest pledge) on each `fetchMyDonors`
  row, and opens that pledge. It isn't in the document.
- The button shows only when `canContact` is true, as the screen's note
  says ("Contact details show only for alumni who agreed to be contacted").
  `canContact` presumably comes from `contributions.allow_contact`, but
  `createContribution` doesn't send `allowContact` and the Contribute design
  has no such checkbox. So nothing sets it yet.

**Answered:** contact is by email, and every giver can be emailed, so
`canContact` and `allow_contact` aren't needed. The mail button now shows on
every donor, and the note under the list reads "Email any donor through
Alumni Fund. Messages go to the address they gave with their pledge."
**Ask:** add `lastContributionId` to the donor rows. `canContact` can be
dropped.

### 35. Email is the only contact; anonymous donors can be emailed (Needs API work)

**Decided:** a school contacts givers only by email, through the Inbox. It
never gets a giver's phone number.

- `fetchProjectDonors` returns `phone` for named donors, and the design
  (iPhone 32) lists "Name · Email · Phone · Amount · Date". Alumni Donors
  now shows name, email, amount and date only, and the frontend ignores
  `phone`. **Answered:** yes. **Ask:** drop `phone` from the response, so
  it never leaves the server.
- The design greys out "Send Email" for anonymous donors and says
  "Anonymous donors are masked and cannot be contacted." **Decided**, as the
  document says: anonymous givers can be emailed too. "Send Email" on any
  row opens that pledge in the Inbox, where Alumni Fund emails the giver
  without the school seeing the address. The note reads "Anonymous donors
  are masked. You can still email them through the Inbox without seeing
  their address."

### 36. Inbox rows (Needs API work)

- A row with no emails yet has no `lastEmailAt`, so it has no time to show.
  The frontend expects `createdAt` (when the pledge was made) on each
  `fetchMyPledgeInbox` item and shows it instead. It isn't in the document.
- Rows the school hasn't emailed yet (pledged, `emailsSent` 0) are tinted
  with a dot, like the design's first row, and say "New pledge · Email your
  bank details". The "To email" chip shows `fetchMyToEmailCount`.
- **Answered:** yes, Inbox items include `createdAt`.
- The document gives the filters as `{ status, toEmailOnly, page }` but the
  route as `?status=&toEmail=&page=`. **Decided:** the route's name. The
  frontend sends `?toEmail=true`, as in the backend prompts of 18 December.

### 37. Pledge detail: status, "Mark as received" and "Cancel pledge" (Needs API work)

- "Mark as received" and "Cancel pledge" show only while a pledge is
  `pledged`, but `fetchPledgeDetail`'s `receipt` has no status. "Status"
  here means the pledge's state, `pledged`, `received` or `cancelled`, the
  same values as `contributions.status`. **Answered:** as long as the pledge
  is just pledged, both buttons can show. **Ask:** add `receipt.status`, so
  the screen knows when to offer them. It also shows under the giver's
  name.
- `markContributionAsReceived` needs `{ receivedAt, note }`, so "Mark as
  received" opens a short form: date received (today by default) and a
  note. **Answered:** the note is required. The form refuses an empty one
  ("Add a note: how the money arrived, e.g. bank transfer."). **Ask:** have
  POST `.../mark-received` refuse an empty `note`.
- The design has no way to call `markContributionAsCancelled`. A "Cancel
  pledge" button at the bottom of a pledged pledge asks for the reason the
  API needs.
- "Receipt PDF" downloads the school's copy with
  `downloadMyPledgeReceiptPdf`.
- The note "Their name is hidden. Your emails go to the address this giver
  used when donating." shows only for anonymous givers.
- `deliveryStatus` shows as Sent, "Delivered to giver's email", "Opened by
  the giver", "Couldn't be delivered" or "Failed to send". New emails can't
  be sent on a cancelled pledge.

### 38. School Profile: every detail change needs admin approval (Needs API work)

The document lets a school change its address and contact person straight
away with `updateMySchoolProfile` (PATCH `/schools/me`), and only the name
goes to the admin with `requestSchoolNameChange`. In the app, **every**
change to the school's details waits for admin approval: name, address and
the contact person's name, role, email and phone. The logo still changes
straight away.

- The School Profile fields are all editable. "Send for approval" sends only
  the fields that differ from the current details, with a reason. The
  reason is needed when the name changes and optional otherwise.
- Until the admin approves, the current details stay in use everywhere.
  The school stays approved. Its projects stay live, and its pledges,
  receipts and emails carry on as they are. A waiting request changes
  nothing about them.
- A card above the form shows the waiting request as "old → new" for each
  field, with a "Withdraw request" link. The form starts from the waiting
  values, and sending again replaces the waiting request ("Update request").
- If the admin declines, the card says so and shows the admin's note. The
  details stay as they were.
- When a name change is approved, the new name shows everywhere: on the
  school's projects and on all its pledges, past ones included (Inbox,
  Donations, admin Transactions, and any receipt PDF downloaded from then
  on). Receipts already emailed are not sent again.

So the API needs these, in place of PATCH `/schools/me` (for details) and
POST `/schools/me/name-change-requests`:

| Function | Route | Body or response |
|---|---|---|
| `requestSchoolDetailsChange` | POST `/schools/me/change-requests` | Body `{ name?, address?, contactPerson?: { fullName?, role?, email?, phone? }, reason }`. Returns the request. |
| `withdrawSchoolChangeRequest` | DELETE `/schools/me/change-requests/:requestId` | Only while the request is `pending` |
| `fetchMySchoolProfile` | GET `/schools/me` | Adds `latestChangeRequest`: `{ requestId, status: pending / approved / declined, createdAt, reason, changes: [{ field, from, to }], adminNote }` or `null` |

`field` is one of `name`, `address`, `contactName`, `contactRole`, `email`
or `phone`. The phone is sent in `+234` format, as on Register. "Sign out"
calls `logout` and returns to Log in.

**Answered:** yes, every detail change goes through the admin like this.
The logo doesn't need approval, and nor do the graduation years (item 13).

### The admin screens

Sign in, Overview, Schools, Verify School, Project Moderation, Review
Project, Transactions (with the transaction detail), Notes and follow-ups,
Add note and Settings are built in the `admin/` app, from the Figma frames
(iPhone 33–42, 44, 62, 76, 79, 80; Desktop Splash and MacBook 21–31,
35–37). They run on mock data in `admin/src/api/mocks.ts`. To try them,
start the admin app and sign in with `admin@alumnifund.example` and
`password123`.

As with the school screens, where the design and the API document
disagree, the screens follow the document.

### 39. Admin sign in (Frontend only)

- The design's "Work email" and "Sign in" are kept. Sign in uses
  supabase-js `signInWithPassword`, then `fetchCurrentUser` must return
  role `admin`. Any other account is signed straight back out with the same
  "Wrong login details" message, so the screen doesn't reveal which
  accounts exist.
- "Keep me signed in" is ticked by default. If it's unticked, the session
  ends when the browser is closed. The document doesn't mention this
  option. It's handled in the browser only.

### 40. Overview cards and queues (Needs API work)

- The design's grey "Confirmed" card shows `receivedThisWeek` from
  `fetchAdminAttentionItems`, labelled "Received this week", with a "View
  Transactions" link.
- The four stat cards use `fetchAdminOverviewStats`: `totalReceived` with
  `receivedThisMonth`, `activeProjects` with `projectsThisMonth`,
  `pendingSchools` and `pendingProjects`. `totalPledged` isn't on the
  Overview; it shows on Transactions (item 46).
- The design's "Payout follow-ups" row is now "Pledge follow-ups"
  (`pledgeFollowUps`), because there are no payouts. It opens Transactions
  filtered to `pledged`. **Answered:** a pledge needs following up once the
  school has emailed the giver (through the Inbox) and it isn't received
  yet. The row reads "School has emailed the giver; not received yet".
  **Ask:** count `pledgeFollowUps` as pledges still `pledged` that have at
  least one email from the school.
- The design's tab bar has only Overview, Project moderation, School and
  Settings. Transactions opens from the Overview card, and Notes from the
  round button at the bottom right.

### 41. Schools list and detail changes (Needs API work)

- The design's filters are All, Pending, Approved and Rejected. A "Changes
  requested" chip was added for `changes_requested`. "Rejected" sends
  `status=declined`.
- `fetchSchoolChangeRequests` and `resolveSchoolChangeRequest` have no
  screen in the design. Because every detail change now needs approval
  (item 38), they cover all of them, not only the name. Waiting requests
  show in a "Detail changes waiting" card at the top of the Schools tab.
  Each one lists its changes as "old → new", with the school's reason,
  "Approve changes" and "Reject".
- "Reject" asks for a reason, which is sent as `note` and shown to the
  school.
- Approving changes the school's details. Its status stays as it is. An
  approved name change also shows on the school's projects and on all its
  pledges, past ones included (item 38); nothing else about them changes.
- The frontend expects each request as `{ id, schoolId, schoolName,
  createdAt, reason, changes: [{ field, from, to }] }`. The document's
  response has only the name. **Answered:** yes, it can.

### 42. Verify School: extra fields (Needs API work)

The design shows details that `fetchSchoolForVerification`'s response
doesn't list. The frontend expects these on `school`: `schoolType`,
`address`, `city`, `email`, `phone`, `registeredAt` and `reviewerNote` (the
last note sent with a decision, so a closed review can show it). It also
expects `contactPerson.role`. All of them are columns the school already
fills in on Register. **Answered:** yes, the API can return them.

### 43. Verify School: documents and decisions (Needs API work)

- The design lists a "Bank verification" document. It's left out
  (decided): schools have no payout account. The documents are the three
  `docType` values in item 25.
- "Open" gets a short-lived link from `fetchSchoolDocumentUrl` and opens it
  in a new tab.
- "Document is valid" calls `markSchoolDocumentValid` as soon as it's
  ticked or unticked.
- "Approve school" works only when the school has all three document types
  (otherwise it names the missing ones and points to "Request changes") and
  every document is ticked valid. "Request
  changes" and "Decline" need the reviewer's note, which is sent as `note`
  or `reason`. **Answered:** yes to both. **Ask:** have the API refuse an
  approval while any document isn't marked valid, and refuse an empty note.
- The design's banner text for a pending school was copied from the
  declined one. New text was written for each status: "School review
  pending", "Changes requested", "School approved" and "School declined". A decided school shows
  its note read-only and a "Back to schools" button in place of the
  decision buttons.

### 44. Review Project: the checklist (Needs API work)

`saveProjectReviewChecklist` takes `{ checks, note }`, but the document
doesn't name the checks. The frontend saves these keys, each `true` or
`false`:

| Key | Shown as |
|---|---|
| `costsReasonable` | Costs look reasonable |
| `totalMatchesTarget` | Total matches target |
| `pitchClear` | Pitch is clear and specific |
| `mediaQuality` | Photos clear and relevant |
| `noMisleadingClaims` | No misleading claims |
| `completionDateRealistic` | Completion date realistic |
| `schoolInGoodStanding` | School is verified and in good standing |

- The design's second "Total matches target" under the story was a
  duplicate and is removed. "Payout account verified" is removed, because
  there are no payouts.
- Each tick is saved right away. The note is saved when the reviewer leaves
  the box.
- "Approve & Publish" works only when all seven checks pass. "Request
  Edits" and "Decline" need the note.

**Answered:** the keys are right, and approving needs all seven. **Ask:**
have `approveAndPublishProject` refuse a project whose saved checklist
doesn't pass all seven.

### 45. Review Project: extra fields and decisions (Needs API work)

- To check the guidelines, the screen shows the project's category, its
  target completion date and the school's status. The frontend expects
  `project.category`, `project.targetCompletionDate` and `school.status` on
  `fetchProjectForReview`'s response. It also expects `checklist`
  (`{ checks, note }`) so saved ticks come back when the page is reopened.
- The budget table works out each line as quantity × unit cost, adds the
  lines up and compares the total with the target (`cost` is the price of
  one item, item 28).
- The pitch shows formatted (item 30).
- The note is sent with `approveAndPublishProject` too, so the school can
  see it.

**Answered:** yes, the API can return these fields.

### 46. Transactions list (Frontend only)

- The design's filters are "All" and "Paid out". They're replaced with All,
  Pledged, Received and Cancelled, the contribution statuses.
- As the document says, the design's "Gateway" and "Payout" become "Receipt
  sent" (Sent / Not sent, from `receiptSentAt`) and "Received by school".
- References are the real contribution references, not the design's
  `TXN-0001`.
- The top card shows `totalReceived` and "Still pledged" (`totalPledged`).
- "Load more" asks for the next `page`. **Answered:** "do the safest
  thing". So the screen doesn't assume a page size: it shows "Load more"
  while fewer than `total` are on screen, and works with whatever size the
  API uses. (The mocks use 10.)

### 47. Transaction detail and its actions (Needs API work)

- The detail opens at `/transactions/:contributionId`, over the list. The
  frontend expects `schoolName` and `date` on `fetchTransactionById`'s
  response, as on the list. They aren't in the document. **Answered:** yes,
  it can return them.
- The design's dialog has no actions. Three were added for the functions
  the document lists: "Resend receipt to school" (`resendReceiptToSchool`), "Mark as
  received" with a date (today by default) and a note
  (`adminMarkContributionAsReceived`), and "Cancel pledge" with a reason
  (`adminMarkContributionAsCancelled`). The last two show only while the
  pledge is `pledged`. **Answered:** the note is required here too, as on
  the school's pledge detail (item 37). **Ask:** refuse an empty `note`.

### 48. Notes and follow-ups (Needs API work)

- The design's note types include "Support", which isn't one of the
  document's kinds. The type chips use the document's five kinds: Call,
  Email, Site visit, Satisfaction and Follow-up.
- The "Follow-up due N" chip needs a count while another filter is showing,
  so the screen makes a second `fetchAdminNotes('follow_up_due')` call.
  **Answered:** "do the safest thing". The second call stays, so no API
  change is needed for the count.
- The document doesn't say when a follow-up is "due". **Answered:** after
  2 days. Read as: a note that isn't done is due from 2 days before its
  `followUpDate`, so it counts when the date is today, past, or within the
  next 2 days. **Ask:** use this rule for `fetchAdminNotes('follow_up_due')`.
  If "after 2 days" meant something else, such as 2 days after the note was
  written, the rule is one line in `isDue` in `admin/src/api/mocks.ts`.
- A "Mark done" link on each open note calls `markAdminNoteDone`.
- The Add note form is headed "Add note". The design heads it "Audit Log",
  which could be confused with the `audit_log` table.
- The subject box searches schools and donors with `searchNoteSubjects` as
  the admin types. A "Follow-up" note needs a follow-up date. For other
  kinds the date is optional.

### 49. Settings, Help and Terms (Frontend only)

- The page is titled "Settings". The design's header says "Admin Overview",
  copied from the Overview page. On desktop, the design's second "Admin
  Overview" heading is left out.
- The profile shows the username's initials, the email and "Signed in as
  Admin", all from `fetchCurrentUser`. "Sign out" calls `logout` and opens
  Sign in.
- "Help and FAQs" and "Terms and privacy" open editors (item 53). The version under them comes from `admin/package.json`.
- On desktop the tab bar stays at the bottom, as in the MacBook frames.
  Desktop pages show "‹ Back" where mobile pages show "Go back".

### 50. Admin two-step sign in (Needs API work)

Not in the design or the document; added on 24 December 2026 for security.

- After the password, every admin enters a 6-digit code from an
  authenticator app (Google Authenticator, Microsoft Authenticator, Authy).
  On their first sign-in they set the app up from a QR code, with the key
  shown as text for apps that can't scan.
- It uses supabase-js MFA only (`mfa.enroll`, `mfa.challengeAndVerify`,
  `mfa.listFactors`, `mfa.getAuthenticatorAssuranceLevel`); no Express
  route is called for it. A passed code lifts the session from `aal1` to
  `aal2`.
- Someone who signed in with the password but not the code is sent back to
  the code screen; the admin screens don't open.

**Ask:**

1. Turn on TOTP (authenticator app) MFA in Supabase: Authentication →
   Multi-Factor.
2. **Refuse every `/admin/*` request whose token isn't `aal2`** (the JWT's
   `aal` claim), with 403. The screens only guide the admin; without this
   check, the password alone still opens the admin API.
3. Keep accepting `aal1` tokens on GET `/me`: sign-in calls it to check the
   role before asking for the code.
4. Decide who resets an admin who loses their phone: removing their factor
   in the Supabase dashboard (Authentication → Users) lets them set it up
   again.

### 51. Project categories (needs adding to the document)

Not in the design or the document; added on 29 December 2026. Admins open
Settings → Project categories to add a category or change its name. The
routes are written in the Express API, with checks in `npm run test:routes`.

| Method and path | Body | Returns |
|---|---|---|
| GET `/admin/categories` | none | `[{ id, name, projectCount }]`, by name |
| POST `/admin/categories` | `{ name }` | 201 with the new category |
| PATCH `/admin/categories/:categoryId` | `{ name }` | the renamed category |

- `name` is required and at most 40 characters. A name already in use,
  whatever its case, gets 409.
- A new name shows on every project already in the category. Links that
  filter by the old name (`/projects?category=Old`) stop matching.
- There is no delete: every project needs a category.

### 52. The Express API now returns the agreed formats (done in the API)

On 29 December 2026 every reply was compared with what the screens expect,
and the API was changed where they differed. `npm run test:routes` in the
backend checks each one. What the document should say beyond the items above:

- GET `/public/projects/:projectId` and `/slug/:slug` add `amountRemaining`:
  the target less money received **and** money pledged. "Cover the
  remaining" shows it. `fetchContributionSummary` uses the same figure.
- PUT `/admin/projects/:projectId/review` accepts some of the seven checks;
  any left out count as not ticked. Approving still needs all seven.
- POST `/schools/me/documents` takes one `docType` for all files, or one per
  file in the same order.
- A project draft needs a title, a category and a target amount, because the
  database requires them. Create Project now asks for all three on "Save
  draft"; before, it asked only for a title.

### 53. Help and Terms pages (needs adding to the document)

Not in the design or the document; added on 30 December 2026. Admins write
both pages from Settings; everyone reads them at `/help` and `/terms` on the
public site. `:slug` is `help` or `terms`; anything else gets 404.

| Method and path | Body | Returns |
|---|---|---|
| GET `/public/pages/:slug` | none | `{ slug, sections: [{ title, body }], updatedAt }` |
| PUT `/admin/pages/:slug` | `{ sections: [{ title, body }] }` | the saved page |

- Saving replaces the whole page and is public at once. The audit log keeps
  the text it replaced.
- `body` is Markdown, like the pitch. At most 60 sections, 150 characters in
  a title and 5,000 in a body; both are required.
- An unwritten page has no sections and a null `updatedAt`.

## Future: screens still to build

These screens exist in the app only as placeholders (Contribute, both Share
pages, all the school screens and the admin screens are now built: see
"Current"). Each one
will be checked against the API document when it's built, and anything
missing will be added to this file.

| Screen | Address | API functions it will use | Known so far |
|---|---|---|---|
| Trust & safety, About | `/trust-and-safety`, `/about` | None expected | Nothing yet |

## Questions for the backend team

### Answered on 18 December 2026: first round

| # | Question | Answer | Recorded in |
|---|---|---|---|
| 1 | `headline` and `priority` on project cards and details | Yes | Items 2, 7 |
| 2 | Is `category=` an id or a name? | A name. Page size: see the second round. | Item 3 |
| 3 | Where an update's `title` comes from | The project's name | Item 10 |
| 4 | `sort` on GET `/public/projects` | Yes | Item 1 |
| 5 | Where graduation sets come from | A timeframe the school sets on its Profile | Item 13 |
| 6 | Phone on a pledge; `visibleAs` for public pledges | Phone not required at all; `visibleAs` is the person's name | Items 15, 16 |
| 7 | Contribute step labels | "1 of 2" and "2 of 2" | Item 19 |
| 8 | Receipt PDF layout; the naira sign | Match the layout exactly (prompt added); NGN is fine | Item 21 |
| 9 | Leave `fullName` and set out of anonymous pledges | Yes | Item 22 |
| 10 | Mask the amount of anonymous supporters? | No, only the name | Item 23 |
| 11 | School document files | PDF and DOCX only. `docType` values: see the second round. | Item 25 |
| 12 | Fifth dashboard card "Pledged" | Yes | Item 27 |
| 13 | Is a budget line's `cost` the line total or the price of one item? | The price of one item | Item 28 |
| 14 | Should the pitch allow formatting? | Yes: bold, lists and links | Item 30 |
| 15 | `slug` and `categoryId` on `fetchMyProjectById` | Yes | Item 31 |
| 16 | Updates on non-live projects | No | Item 32 |
| 17 | `lastContributionId`; `allow_contact` | Yes; every giver can be emailed | Item 34 |
| 18 | Drop `phone` from `fetchProjectDonors` | Yes | Item 35 |
| 19 | Inbox `createdAt`; `toEmail` or `toEmailOnly` | Yes; the filter is `?toEmail=true` (changed on 20 December to match the backend prompts). Pledge status: see the second round. | Items 36, 37 |
| 20 | Extra fields on the admin endpoints | Yes | Items 41, 42, 45, 47 |
| 21 | What makes a pledge a "follow-up" | The school has emailed the giver and it isn't received yet. When a note is "due": see the second round. | Item 40 |
| 22 | Approve only with all documents valid; refuse empty notes | Yes, both | Item 43 |
| 23 | Checklist keys; approve needs all | Yes, both | Item 44 |
| 24 | Transactions page size; follow-up-due count | "Do the safest thing": the screens work with any page size, and keep the separate count call | Items 46, 48 |
| 25 | Every detail change through the admin; logo too? | Yes; the logo doesn't need approval | Item 38 |

### Answered on 18 December 2026: second round

| # | Question | Answer | Recorded in |
|---|---|---|---|
| 1 | Page size for GET `/public/projects` | It differs by screen size: 6 cards on phones, 8 on tablets, 12 on wide screens, sent as `pageSize` | Item 4 |
| 2 | Will submit refuse a budget that doesn't match the target? | Yes | Item 28 |
| 3 | `receipt.status` on the pledge detail | While a pledge is just pledged, "Mark as received" and "Cancel pledge" show. A note is required to mark it received. | Items 37, 47 |
| 4 | `docType` values; re-upload back to `pending` | The Figma's documents without Bank verification: Registration certificate, Accreditation and Proof of address, all required. Re-upload goes back to `pending`; existing projects and pledges stay. | Items 25, 26, 43 |
| 5 | When a note's follow-up is "due" | After 2 days (read as: within 2 days of the follow-up date, or past it) | Item 48 |
| 6 | How Contribute gets the school's id for the sets | The project details carry the school, so the sets come with them | Items 6, 13 |

### Still open

No questions are waiting. Items 14, 17 and 18 are still marked "Needs a
decision": the frontend's reading, described in each item, stands unless
the backend team says otherwise.
