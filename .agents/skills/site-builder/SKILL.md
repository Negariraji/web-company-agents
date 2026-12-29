---
name: site-builder
description: Build a complete small shop or business website (front end and back end) from project/site.json with the bundled script. Use for static Persian shop sites; never hand-write the generated HTML.
---

1. Read specs/NNN/spec.md, the approved copy and the client material (product lists, photos, news, documents). Do not invent text; unknown prices stay as "[price]".
2. Write project/site.json. Keys: tpl (soft = furniture, nature = skincare, mono = fashion, night = luxury, forma = home decor, ceramics, candles, gifts); info {brand, contact}; accent; content {tagline, heroTitle, heroText, cta, aboutTitle, aboutText, features[3]{title,text}, products[4]{name,price}, bandTitle, bandText, faq[]{q,a}}; opt {pages[shop,about,news,faq,contact], feats[cart,search,gateway,torob,emalls,basalam,torobpay,digipay,snapppay,enamad,chat], custom[{name,text}], data{}}; products [[name,price,spec]]; pimg/img photos as data URLs; blocks [{page,title,text}].
3. Build: node .agents/skills/site-builder/scripts/build-site.js project/site.json project/out
4. Check the result: open project/out/public/index.html at 375 px and 1280 px; click every navigation item and button; start the back end with ADMIN_PASSWORD set (node project/out/server.js) and place an order and send a message.
5. If anything is wrong, fix site.json (or report a script bug) and rebuild. Do not edit generated files by hand.
6. Record the change in your task report (docs/status/reports.md).

Quality bar: build completes without errors; all pages and buttons work; orders and messages are stored; every image has alt text; no secret appears in site.json or the output.
Common mistakes: hand-editing generated HTML; claiming a connection to Torob Pay, a payment gateway or Enamad that does not exist (real connections need the client's merchant account and the provider's documentation); putting passwords, API keys or merchant secrets in site.json.

## Run (mandatory)
This skill has scripts. Run them through the evidence wrapper; a result you did not run is not a result:
    node tools/run-skill.js <TASK-ID> site-builder build-site.js project/site.json project/out
Never edit files in project/out by hand: change project/site.json (or the template) and run it again. Then run the checks for the built page (html-check, contrast, scan-unsafe, bundle-budget). Exit code 0 is required.
