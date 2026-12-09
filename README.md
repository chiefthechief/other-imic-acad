# IMIC International Academy: website handoff

Static site (HTML, CSS, vanilla JavaScript). No build step, no framework, no dependencies except Google Fonts.

## Files

| Path | What it is |
|---|---|
| `index.html` | All five pages in one document. Each page is a `<div class="view" data-view="...">`. |
| `css/styles.css` | All styles. Colours and fonts are CSS variables at the top of the file. |
| `js/main.js` | Page routing (by URL hash), header scroll state, mobile menu, count-up numbers, scroll reveal, level tabs, the four-step application form and the enquiry form. |
| `assets/photos/` | Two photos from the earlier redesign (classroom and founder). Not yet placed in `index.html`. |

## Pages and routes

Open `index.html#home`, `#programmes`, `#about`, `#apply` or `#contact`. Any other hash shows Home.

## Brand

- Colours: `--paper #f7f4ec`, `--ink #15171d`, `--red #b3202c`, `--gold #d9a521`, `--muted #5b616d`, `--line #e2dccd`.
- Fonts: Playfair Display (headings) and EB Garamond (body), loaded from Google Fonts in the `<head>`.
- TELC accreditation has been removed, as it has expired. Do not add it back.

## Image placeholders

Every image slot is a `<div class="ph" data-label="...">`. To add a photo:

1. Put the file in `assets/photos/`.
2. Add `has-img` to the element's class and insert `<img src="assets/photos/file.jpg" alt="...">` inside it.

The `.ph` rule in `css/styles.css` hides the label when `has-img` is set. Unused placeholders stay visible until they are replaced. The logo slots (`.ph-logo`) on the About page need the IMIC and partner logos.

## Forms: needs a backend before launch

- **Application form** (`#application` on the Apply page): four steps with validation and a review. Submitting currently shows a message asking the user to email or WhatsApp. To go live, send the answers to a server endpoint or form service, then show a success state. The step validation is in `js/main.js` (`checkField`, `firstInvalid`, `buildReview`).
- **Enquiry form** (`#enquiry` on the Contact page): validates name and email, then shows a message to use email or WhatsApp instead. Connect it the same way.
- Both forms should be checked for spam protection (for example a honeypot field or CAPTCHA) and data-protection wording before launch.

## Content to confirm before launch

These facts are not verified. Confirm each with the academy.

- Visa and travel preparation: the FAQ says the team can advise, but no details are given.
- Payment plans: "ask our admissions team for the current terms".
- Address: "Julikart, Gbawe, behind Victory Baptist Church, Accra". Check against the old Contact page.
- Phone numbers and emails (Contact page and footer). Three phone numbers and two email addresses are used.
- Founder text and the quote on the About page.
- The Hamburg exchange programme (details still needed).
- Translation services and general travel consultation from the old Programmes page are not yet on the site.
- The About mission line was edited; the academy should review the wording.

## Accessibility and motion

- Keyboard support on the level tabs, visible focus rings, and labelled form fields.
- Animations are disabled when the visitor has "reduce motion" turned on in their system settings.
- Reveal animations show all content after 3.5 seconds, so nothing stays hidden if scrolling is not detected.

## Running locally

Open `index.html` in a browser. For a local server, run `python3 -m http.server` in this folder and visit `http://localhost:8000`.
