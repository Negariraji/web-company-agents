# Spec 003: Template library and landing image slots   Status: draft, waiting for G1

## Stories
- As an agency owner I want the site builder to offer a library of fixed templates (soft, nature, mono, night, forma and the new real-estate template orizon) so that I choose one per client instead of having a new design built for each request.
- As an agency owner I want to customize the chosen template with the client's colours (primary, accent, background), name, texts and pages so that each site looks like the client's brand while the template files stay unchanged.
- As a shop owner I want the template to provide only the landing layout and the places for images (slots), because the photos belong to me.
- As a shop owner I want an admin section that shows the layout of my landing page and lets me replace each landing image by drag and drop so that I can change the look of my site without a developer.
- As a shop owner who uses the keyboard or a screen reader I want to choose an image file with a button instead of dragging, and to write the alternative text of each image, so that I can do the same work without a mouse.
- As a shop owner I want to reset any landing image to the template default so that I can undo a wrong choice.
- As a visitor I want to see the shop's own photos on the landing page, loaded within the page budget and without requests to other sites, so that the site is trustworthy and light.

## Requirements (ID, EARS statement, priority, source)
| ID | Statement | Priority | Source |
| REQ-003-01 | The site builder shall offer exactly six templates: soft, nature, mono, night, forma and orizon, and when a build names a template that is not in this list, the builder shall stop with a non-zero exit code and a message that lists the six valid names. | Must | client request 1 |
| REQ-003-02 | When the template orizon is chosen, the landing page shall show a full-width hero image with a large translucent title over it, floating glass cards holding a search filter (fields: location, property type, maximum price), a stat card showing the text "10K+ properties", and a featured-property glass card. | Must | client request 1 |
| REQ-003-03 | When a build names a template together with a primary colour, an accent colour, a background colour, a site name, texts and a list of pages, the builder shall apply those values to the chosen template without modifying any file of the template library. | Must | client request 1 |
| REQ-003-04 | Each template shall declare its image slots, each with an identifier, a Persian label, a default image and a default alternative text, and shall contain no client photo; the minimum slot set is hero, collection and banner. | Must | client request 2 |
| REQ-003-05 | When the shop admin opens the "تصاویر صفحه اول" section of the admin panel, the system shall show a simplified layout of the landing page of the active template with every slot of that template in its place, the current image and the alternative text of each slot, and this section shall be separate from the product photos. | Must | client request 3 |
| REQ-003-06 | When the shop admin drops one image file onto a slot, the system shall upload it and replace the image of that slot. | Must | client request 3 |
| REQ-003-07 | Where the shop admin uses the keyboard, the system shall provide for each slot a button "انتخاب تصویر" that opens the file chooser, and the upload from the chooser shall have the same result as a drop. | Must | client request 3, accessibility |
| REQ-003-08 | When an uploaded file is received, the system shall accept it only if its first bytes (file signature) identify it as PNG, JPEG or WebP, regardless of file name and declared content type; if not, the system shall reject it with the Persian message «فقط تصویر png، jpg یا webp پذیرفته می‌شود» and keep the current image. | Must | client request 3 |
| REQ-003-09 | If an uploaded file is larger than 5 MB (5 242 880 bytes), then the system shall reject it with the Persian message «حجم تصویر باید حداکثر ۵ مگابایت باشد» and keep the current image. | Must | client request 3 |
| REQ-003-10 | The system shall never accept SVG or any format other than PNG, JPEG and WebP, shall store each accepted file under a server-generated random name with the extension matching its detected format, and shall not use any part of the uploaded file name or of the request as a storage path. | Must | client request 3, security |
| REQ-003-11 | When a request to upload, reset or edit the alternative text of a slot has no valid admin credentials, the system shall refuse it with status 401 and the Persian message «ورود لازم است» and shall change nothing; the credentials are the existing admin Basic authentication, and the existing rate limits (10 write requests per minute and lockout after 5 failed logins) shall apply to these requests. | Must | client request 3 |
| REQ-003-12 | When an upload succeeds, the public landing page shall show the new image in that slot on the next page load, without rebuilding or redeploying the site. | Must | client request 3 |
| REQ-003-13 | When the shop admin chooses "بازگشت به پیش‌فرض" for a slot, the system shall delete the uploaded file of that slot, restore the template default image and default alternative text, and show the default on the public landing page without rebuilding. | Must | client request 3 |
| REQ-003-14 | Where the shop admin edits the alternative text of a slot (maximum 150 characters), the system shall save it and render it as the alt attribute of that slot's image on the public landing page; if the saved text is empty, the system shall use the template default alternative text. | Must | client request 3, accessibility |
| REQ-003-15 | The admin password shall be read only from the environment variable ADMIN_PASSWORD and shall not be written to any file, log or response; if ADMIN_PASSWORD is not set, the admin panel and every slot endpoint shall stay off with the existing 403 message. | Must | client request 4 |
| REQ-003-16 | While a visitor or the admin uses the landing page or the "تصاویر صفحه اول" section, the system shall make no request to another site and shall load fonts and images only from the site's own origin. | Must | privacy |
| REQ-003-17 | The "تصاویر صفحه اول" section shall use the right-to-left layout, shall pass the automated WCAG 2.2 AA check with no violation, shall show a visible focus indicator on every control, and shall report upload success and failure in a live region that screen readers announce. | Must | accessibility |
| REQ-003-18 | The landing page shall give every slot image explicit width and height attributes, shall lazy-load every slot image except the hero image, and shall keep the page JavaScript within the existing bundle budget. | Must | performance |
| REQ-003-19 | The existing automated tests (selftest, accessibility, end-to-end and security suites) shall pass unchanged after this feature is added. | Must | non-regression |
| REQ-003-20 | Where a slot image is shown in the landing layout, the system shall crop it with a default object-fit rule and shall provide no cropping editor. | Should | client request 5 |

## Acceptance criteria
@REQ-003-01
Scenario: Builder lists the six templates
  Given the template library
  When the builder is run once for each of soft, nature, mono, night, forma and orizon
  Then every run builds a site and exits with code 0

@REQ-003-01
Scenario: Unknown template name fails with the valid names
  Given a build that names the template "neon"
  When the builder runs
  Then it exits with a non-zero code
  And the message lists soft, nature, mono, night, forma and orizon

@REQ-003-02
Scenario: Orizon landing page shows the real-estate layout
  Given a site built with the template orizon
  When a visitor opens the landing page
  Then the page shows a hero image with a translucent title
  And the page shows a glass card with the fields location, property type and maximum price
  And the page shows a stat card with the text "10K+ properties"
  And the page shows a featured-property glass card

@REQ-003-03
Scenario: Client colours, name and pages are applied and template files are untouched
  Given a build with template forma, primary #1F3A5F, accent #C8553D, background #FAF6F0, name "Atlas Shop" and pages ["shop", "contact"]
  When the builder finishes
  Then the landing page uses those three colours and shows the name "Atlas Shop"
  And the navigation shows Shop and Contact only
  And the checksum of every file in the template library is the same as before the build

@REQ-003-03
Scenario: Invalid colour value is rejected with a fallback
  Given a build that gives the accent colour "red; background:url(x)"
  When the builder finishes
  Then the template default accent colour is used
  And the generated site contains no text "url(x)"

@REQ-003-04
Scenario: Every template declares hero, collection and banner slots without client photos
  Given the six templates
  When the slot list of each template is read
  Then each list contains the identifiers hero, collection and banner
  And each slot has a Persian label, a default image and a default alternative text
  And no template contains an image supplied by a client

@REQ-003-05
Scenario: Admin sees the landing layout with all slots
  Given the active template is orizon and the admin is signed in
  When the admin opens "تصاویر صفحه اول"
  Then the page shows the simplified landing layout with one drop area per slot of orizon
  And each drop area shows its current image and its alternative text
  And the product photos are not listed in this section

@REQ-003-06
Scenario: Dropping a valid image replaces the slot image
  Given the admin is signed in and the hero slot shows the default image
  When the admin drops a 1 MB PNG file onto the hero drop area
  Then the hero drop area shows the new image
  And the live region announces «تصویر با موفقیت جایگزین شد»

@REQ-003-07
Scenario: Keyboard user chooses a file with the button
  Given the admin is signed in and focus is on the "انتخاب تصویر" button of the collection slot
  When the admin presses Enter and selects a valid JPEG file in the chooser
  Then the collection slot shows the new image
  And the result is the same as dropping the same file

@REQ-003-08
Scenario: File with an image name but a non-image signature is rejected
  Given the admin is signed in
  When the admin uploads a file named "photo.png" whose content is a script
  Then the system shows the error «فقط تصویر png، jpg یا webp پذیرفته می‌شود»
  And the slot keeps its current image

@REQ-003-08
Scenario: Valid image with a wrong file extension is accepted by signature
  Given the admin is signed in
  When the admin uploads a real JPEG file named "photo.txt"
  Then the slot shows the new image

@REQ-003-09
Scenario: Oversized image is rejected
  Given the admin is signed in
  When the admin uploads a 6 MB PNG file
  Then the system shows the error «حجم تصویر باید حداکثر ۵ مگابایت باشد»
  And the slot keeps its current image

@REQ-003-10
Scenario: SVG upload is refused
  Given the admin is signed in
  When the admin uploads a valid SVG file named "logo.svg" with content type image/svg+xml
  Then the system shows the error «فقط تصویر png، jpg یا webp پذیرفته می‌شود»
  And no file is stored

@REQ-003-10
Scenario: Stored file gets a random name and no path from the user
  Given the admin is signed in
  When the admin uploads a PNG file named "../../server.js.png"
  Then the stored file name is random and ends with ".png"
  And the stored name contains no part of "../../server.js.png"
  And server.js is unchanged

@REQ-003-11
Scenario: Upload without credentials is unauthorized
  Given no credentials are sent
  When a client sends a slot upload request
  Then the response status is 401 with the message «ورود لازم است»
  And no file is stored

@REQ-003-11
Scenario: Wrong password and write rate limit
  Given the admin is signed in
  When the admin sends 11 slot write requests within one minute
  Then the eleventh request is refused with status 429 and the message «کمی بعد دوباره تلاش کن»
  And after 5 failed logins from one address the next request is refused with status 429

@REQ-003-12
Scenario: New image appears on the public site without a rebuild
  Given the admin has just replaced the hero image
  When a visitor loads the landing page without the site having been rebuilt or redeployed
  Then the hero slot shows the new image

@REQ-003-13
Scenario: Reset restores the default image and alternative text
  Given the hero slot holds an uploaded image with alternative text "Our shop front"
  When the admin chooses "بازگشت به پیش‌فرض" for the hero slot
  Then the uploaded file is deleted
  And the hero slot shows the template default image and default alternative text
  And the public landing page shows the default image without a rebuild

@REQ-003-14
Scenario: Alternative text is saved and rendered
  Given the admin is signed in
  When the admin saves the alternative text "Front of the shop on Main Street" for the banner slot
  Then the public landing page renders the banner image with that alt attribute

@REQ-003-14
Scenario: Alternative text above 150 characters is invalid
  Given the admin is signed in
  When the admin saves an alternative text of 151 characters
  Then the system shows the error «متن جایگزین باید حداکثر ۱۵۰ نویسه باشد»
  And the saved alternative text is unchanged

@REQ-003-15
Scenario: Admin password comes only from the environment
  Given the server runs with ADMIN_PASSWORD set to "test-secret-123"
  When the admin uploads and resets images
  Then the text "test-secret-123" appears in no file of the project, no log line and no response body

@REQ-003-15
Scenario: Admin is off without ADMIN_PASSWORD
  Given the server runs without ADMIN_PASSWORD
  When a client opens the admin panel or sends a slot request
  Then the response status is 403 with the existing message
  And no file is stored

@REQ-003-16
Scenario: No third-party requests
  Given a visitor opens the landing page and the admin opens "تصاویر صفحه اول"
  When each page finishes loading
  Then every network request goes to the site's own origin

@REQ-003-17
Scenario: Admin section passes the accessibility check and is operable by keyboard
  Given the admin is signed in
  When the automated WCAG 2.2 AA check runs on "تصاویر صفحه اول"
  Then it finds no violation
  And pressing Tab reaches every button and text field in a visible-focus order
  And a failed upload is announced in the live region

@REQ-003-18
Scenario: Slot images have dimensions and lazy loading
  Given a landing page with the hero, collection and banner slots
  When the page markup is read
  Then every slot image has width and height attributes
  And the collection and banner images have loading="lazy"
  And the hero image does not have loading="lazy"
  And the bundle budget check exits with code 0

@REQ-003-19
Scenario: Existing tests keep passing
  Given the feature is added
  When the selftest, accessibility, end-to-end and security suites run
  Then every existing test passes with no test file edited

@REQ-003-20
Scenario: Wide image is cropped by default without an editor
  Given the admin uploads a 3000 x 1000 image to the collection slot
  When the public landing page shows the slot
  Then the image fills the slot frame cropped with object-fit cover
  And the admin section offers no cropping control

## Non-functional
- Language and layout: Persian, right-to-left, checked at 375 px and 1280 px screen widths.
- Accessibility: WCAG 2.2 AA with the automated check at zero violations on the landing page of each template and on the admin section; every drag-and-drop action has a keyboard alternative (button); focus indicator at least 2 px and contrast at least 3:1; body text contrast at least 4.5:1.
- Security: only PNG, JPEG and WebP; signature check on the first bytes; maximum 5 MB per file; random server-side names; uploaded files served with the matching image content type and the header X-Content-Type-Options: nosniff; no SVG; admin routes behind the existing Basic authentication and rate limits.
- Performance: slot images lazy-loaded except the hero; width and height on every image; page JavaScript within the existing budget in perf-budgets.json; the hero image is the only image fetched with high priority.
- Privacy: no third-party requests, no cookies set by this feature, no personal data stored; uploaded images and alternative texts are the shop's own content.
- Persistence: uploaded images and alternative texts survive a server restart and a rebuild of the site.
- Browsers: current and previous major version of Chrome, Firefox, Safari and Edge for the landing page; drag and drop in the admin section on desktop browsers, the button on all.

## Out of scope
- A "change password" page; the password stays in the environment variable ADMIN_PASSWORD and is changed by whoever runs the server.
- Payments.
- More than one admin account and any admin roles; only the single existing admin account.
- An image cropping or editing tool; a default object-fit crop is the only treatment.
- Video upload or video slots.
- Building a new template for each client request; clients choose from the library of six.
- Editing product photos in this section; product photos keep their own existing flow.
- SVG upload and any upload outside the landing slots.

## Assumptions
- The maximum upload size is 5 MB (5 242 880 bytes); the client gave "a limit" without a number.
- Alternative text is limited to 150 characters, and an empty value means the template default.
- Each template has at least hero, collection and banner slots; templates may declare more (for example orizon: featured-property image); the admin section shows exactly the slots of the active template.
- The write rate limit of 10 per minute and the lockout after 5 failed logins are the existing values in the backend; this feature reuses them.
- The stat card "10K+ properties" is a fixed example text in orizon; the agency owner edits it as one of the texts during customization.
- The orizon search filter is a visual element on the landing page only; searching real properties is not part of this spec.
- Uploading to a slot that already holds an uploaded image replaces it and deletes the old file.
- When the template is changed for a site, uploaded images belong to slot identifiers; slots with a matching identifier keep their image and the others are not shown.
- One file per drop; if two or more files are dropped at once, the first is used and the admin is told that only one was used.

## Open questions
1. Image ownership and rights: who confirms that the shop has the right to use an uploaded photo?
   - Options: (a) the admin panel shows a one-line notice «تصویر باید متعلق به شما باشد» and nothing more; (b) the admin must tick a confirmation before each upload.
   - Recommendation: (a), because the photos are the client's own and a tick on every upload slows down daily work.
2. Existing uploads when the template is switched on a live site: keep unmatched images stored, or delete them?
   - Options: (a) keep them stored and hidden so that switching back restores them; (b) delete them at once.
   - Recommendation: (a); it is reversible, while (b) cannot be undone.
