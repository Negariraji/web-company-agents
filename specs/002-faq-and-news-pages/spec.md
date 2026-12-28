# Spec 002: FAQ and news pages   Status: draft, amended after G1 approval, waiting for G1 re-approval

## Stories
- As a visitor I want to read the frequently asked questions and their answers so that I can find information without calling or messaging the shop.
- As a visitor I want to read the shop's news so that I can learn about new products, opening hours and events.
- As a shop admin I want the FAQ and news pages to appear in the site navigation exactly when they are enabled in site.json so that visitors can find them.
- As a shop admin I want to edit FAQ questions and answers in site.json so that the page stays current without changing code.
- As a shop admin I want to add and delete news items from the admin panel so that the news page stays current without editing files or rebuilding the site.

## Requirements (ID, EARS statement, priority, source)
| ID | Statement | Priority | Source |
| REQ-002-01 | When opt.pages contains "faq", the system shall render a /faq page listing every item of content.faq[], each showing its question and its answer. | Must | feature request |
| REQ-002-02 | When opt.pages contains "news", the system shall render a /news page listing every news item, each showing its title, its date in the Persian (Jalali) calendar and its summary, with the newest item first. | Must | feature request |
| REQ-002-03 | If content.faq[] is empty, then the /faq page shall show the message «هنوز سؤالی ثبت نشده است» instead of a blank page. | Must | feature request |
| REQ-002-04 | If there are no news items, then the /news page shall show the message «هنوز خبری ثبت نشده است» instead of a blank page. | Must | feature request |
| REQ-002-05 | The system shall show a navigation link for each page id listed in opt.pages and shall not show a link for any page id not listed in opt.pages. | Must | feature request |
| REQ-002-06 | The /faq and /news pages shall use the site's right-to-left layout, brand font and accent colour, and shall pass the automated WCAG 2.2 AA check with no violation. | Must | accessibility |
| REQ-002-07 | While a visitor opens /faq or /news, the system shall not collect personal data and shall not send a request to another site. | Must | privacy |
| REQ-002-08 | Where the shop admin adds or deletes a news item in the admin panel, the system shall show the change on /news without rebuilding the site. | Must | client decision 2026-12-28 |

## Acceptance criteria
@REQ-002-01
Scenario: FAQ page lists every question and answer
  Given opt.pages contains "faq" and content.faq holds two items
  When the visitor opens /faq
  Then the page shows question "What are the opening hours?" with answer "9 AM to 9 PM daily"
  And the page shows question "How do I return an item?" with answer "Within 14 days of purchase"

@REQ-002-02
Scenario: News page lists items newest first
  Given opt.pages contains "news" and there are three news items dated 2026-12-01, 2026-12-10 and 2026-12-20
  When the visitor opens /news
  Then the page shows the item dated «۲۹ آذر ۱۴۰۵» (2026-12-20) first, then «۱۹ آذر ۱۴۰۵» (2026-12-10), then «۱۰ آذر ۱۴۰۵» (2026-12-01)
  And each item shows its title, its date in the Persian calendar and its summary

@REQ-002-03
Scenario: Empty FAQ shows an empty-state message
  Given opt.pages contains "faq" and content.faq is empty
  When the visitor opens /faq
  Then the page shows «هنوز سؤالی ثبت نشده است» and no question list

@REQ-002-04
Scenario: Empty news shows an empty-state message
  Given opt.pages contains "news" and there are no news items
  When the visitor opens /news
  Then the page shows «هنوز خبری ثبت نشده است» and no news list

@REQ-002-05
Scenario: Navigation matches opt.pages
  Given opt.pages is ["shop", "contact"]
  When the site is built
  Then the navigation shows Shop and Contact
  And the navigation does not show FAQ or News

@REQ-002-06
Scenario: FAQ and news pages pass the accessibility check
  Given the site is running
  When the visitor opens /faq and /news
  Then the automated check finds no violation on either page

@REQ-002-07
Scenario: No personal data or third-party requests on FAQ and news pages
  Given the visitor opens /faq
  When the page finishes loading
  Then no personal data is collected and no request is sent to another site

@REQ-002-08
Scenario: Admin adds a news item and it appears without a rebuild
  Given opt.pages contains "news" and the shop admin is signed in to the admin panel
  When the admin adds a news item titled "Winter sale" dated 2026-12-20 with summary "20 percent off all items"
  And a visitor opens /news without the site having been rebuilt
  Then the page shows "Winter sale", «۲۹ آذر ۱۴۰۵» and "20 percent off all items"

@REQ-002-08
Scenario: Admin deletes a news item and it disappears without a rebuild
  Given opt.pages contains "news" and /news shows the item "Winter sale"
  When the admin deletes "Winter sale" in the admin panel
  And a visitor opens /news without the site having been rebuilt
  Then the page does not show "Winter sale"

## Non-functional
- Renders correctly on a 375 px phone screen and on a 1280 px desktop screen; checked at both widths.
- WCAG 2.2 AA on /faq and /news: keyboard reachable, headings and landmarks in order, colour contrast at least 4.5:1 for body text.
- SEO: each page has a unique title and description, an h1 heading, and both pages are listed in the sitemap once the site has a production domain (info.url). Until info.url is set, no sitemap is required.
- Privacy: /faq and /news collect no personal data, store nothing and make no third-party requests.
- Page weight stays within the bundle budget checked by bundle-budget/check-budget.js on project/out.

## Out of scope
- An admin user interface for FAQ; FAQ content is edited in site.json.
- News item detail pages, comments on news, search within news and RSS feeds.
- Drafts, scheduled publishing, a publishing workflow or per-item images.
- Customer accounts, comments, ratings or personalization.

## Open questions
1. FAQ content: who supplies the questions and answers, and what number of items launches with the site?
   - Options: (a) the client provides the real FAQ text before launch; (b) we insert placeholder questions and answers marked for replacement.
   - Recommendation: (b) placeholders, so the pages are not empty; the client replaces them before launch.
2. News at launch: does the shop have news items to publish on day one?
   - Options: (a) the client provides 3 to 5 news items with titles, dates and summaries; (b) launch with no items and the empty-state message.
   - Recommendation: (b) launch with the empty state; the admin adds items in the admin panel later.
3. News item fields in the admin panel: which fields does an item need, and which are required?
   - Options: (a) title, date and summary, all required; (b) title and summary required, date defaults to the day it is added.
   - Recommendation: (a); no body field, because detail pages stay out of scope.
4. Who may use the admin panel for news: only the existing shop admin account, or more roles?
   - Recommendation: only the shop admin; any other visitor is refused (permission scenario to be added once confirmed).
5. Order of FAQ items: as listed in site.json, or most-asked-first?
   - Recommendation: as listed in site.json; the client controls the order.
