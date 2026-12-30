# Janka & Tibor

## Local preview

Run `./preview.sh` from the project directory and open http://127.0.0.1:8000/ on this Mac. Save edits and reload the page. Stop the server with Ctrl+C. If the port is busy, run `./preview.sh 8080` and open http://127.0.0.1:8080/.

In Brave or Chrome, press ⌥⌘I to open DevTools, then ⇧⌘M to toggle the mobile preview.

Edit the Po našomu text in index.html. Add the exact ceremony time, schedule, accommodation and transport before sharing. All guests use one shared code. The RSVP dialog opens Google Forms in a new tab. The site sends no click notifications. Check submitted RSVPs in the form’s Responses tab. The form URL and greeting are encrypted in assets/invitations.json. Use HTTPS or localhost for Web Crypto. The file is public, so short codes can be guessed offline and anyone who unlocks the link can share it.

## Updating invitations on macOS

Keep a private JSON array outside the project. Each object needs three string fields, `code`, `url` and `greeting`. Keep one object in the array for the shared invitation. Include every active invitation if you later add individual codes. Use unique nonempty words or phrases of any length, including accented letters. Spaces, hyphens and case are ignored. Prefer long random codes for future invitations.

Run `swift tools/invitations.swift < ~/invitations-private.json` from the project root to replace the encrypted bundle. Publish only the encrypted file with the site. Removing a code cannot revoke a previously shared Google Forms link.

The styling is in assets/css/style.css, the hand-coded logo in assets/img/dachshunds.svg and the mobile menu in assets/js/main.js.

## Driving directions

Edit `assets/js/pins.js`. Replace the relevant `null` with `[latitude, longitude]` in decimal degrees, using a decimal point. Use a vehicle entrance for parking. Until a parking pin is set, both parking buttons lead to the venue pin or the address shown on the page.

Add one object per hotel in `hotels`. Supply a name and either a full address or a GPS pair. GPS takes priority. Hotel links appear automatically under accommodation. No API keys are required.

## Languages and venue

Po našomu is the default for new visitors. Saved language choices take precedence. Use the Po našomu wording in index.html as the source for standard Slovak, Czech and English in assets/js/translations.js. To add another language, copy the English entry, change its language code, flag, native name and translations. The header selector is built automatically. For new text, add a data-text key to a leaf element and use that key in each translation. Use data-label for accessible labels and data-alt for images.

[Exterior photo](https://svatbalandek.cz/images/w/prostredi-stan-800.webp) from Svatba Landek. The address comes from [Svatba Landek](https://svatbalandek.cz/) and the description is based on [the venue gallery](https://svatbalandek.cz/atmosfera/).

## Design and testing

Ask Codex to “Use wedding_style to simplify the header” or “Use wedding_qa to check the page.” Agent definitions live in `.codex/agents/`.

With the preview running, open [the browser checks](http://127.0.0.1:8000/tests/check.html). They test five viewport widths, including both sides of the mobile menu breakpoint. The test page stays out of the published site.

## GitHub Pages

In Tiboris/wp, select Settings → Pages → Build and deployment → Source → GitHub Actions. Push to main or run Deploy wedding page manually from Actions. The workflow publishes only index.html and assets. The expected default URL is https://tiboris.github.io/wp/. Keep local asset links relative for this subdirectory.

## Vlastné domény

Hlavná adresa je https://tiborzbaliljanku.info/. Pri zmene uprav aj canonical a og:url v index.html.

1. Over vlastníctvo domény v nastaveniach GitHub účtu v časti Pages. V [nastaveniach Pages repozitára](https://github.com/Tiboris/wp/settings/pages) ulož do poľa Custom domain hodnotu `tiborzbaliljanku.info`. Pri nasadení cez GitHub Actions sa doména nastavuje priamo na GitHube.
2. V DNS pre tiborzbaliljanku.info nastav pre koreň domény (@) štyri záznamy typu A podľa [návodu GitHub Pages](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site).

   Vo FORPSI otvor **Editace DNS záznamů**. Pri znaku @ nechaj pole pre názov prázdne. Pri www zadaj cieľ bez bodky na konci. DNS servery ponechaj bez zmeny.

   | Typ | Názov | Hodnota |
   | --- | --- | --- |
   | A | @ | 185.199.108.153 |
   | A | @ | 185.199.109.153 |
   | A | @ | 185.199.110.153 |
   | A | @ | 185.199.111.153 |
   | CNAME | www | tiboris.github.io |

3. Keď GitHub úspešne overí DNS, automaticky vyžiada a nainštaluje certifikát od Let’s Encrypt. Potom v nastaveniach Pages zapni **Enforce HTTPS**.
4. Pre tiborzbaliljanku.cz a tiborzbaliljanku.online vrátane ich www verzií nastav u poskytovateľa presmerovanie HTTP 301 na https://tiborzbaliljanku.info/. Služba musí podporovať HTTPS aj na zdrojových doménach. Samotné DNS presmerovanie adresy v prehliadači nezabezpečí.

## RSVP notifications from Google Sheets

Open Apps Script from the linked response spreadsheet or from the form itself. Copy [tools/rsvp-telegram.gs](tools/rsvp-telegram.gs) into the editor. Only trusted editors should have access to this spreadsheet and its script.

1. In Project Settings → Script Properties, set TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID. Keep both out of the repository.
2. Run testTelegram and authorize the script. It sends a test message to the group.
3. In Triggers → Add Trigger select onRsvpSubmit, Head, From spreadsheet or From form, On form submit. Save once. No web app deployment is needed.

Install only one trigger to avoid duplicates. The message includes the name, attendance and submission time. Guests who accept also get an accommodation summary, including arrival and departure when requested. Unrecognized answer labels are shown as entered. Opening the form or editing spreadsheet cells does not trigger a message.
