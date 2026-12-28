# FTGram website

Static English pages for https://ftgram.github.io/. No build step, dependencies or application secrets are required.

## Local preview

Run `python -m http.server 8080 --bind 127.0.0.1` from this directory and open http://127.0.0.1:8080/. Directory links require a static HTTP server.

## Before publishing

- Review the draft terms and privacy pages with the operator. Add contact and jurisdiction details as appropriate.
- Use the organization repository named `ftgram.github.io` and serve the root of `main` with GitHub Pages. Keep releases and browser session data outside the site.
- The download checker expects a public GitHub release of `ftgram/ftgram-desktop` with an uploaded `FTGram.exe` asset and a simple alphanumeric version tag (dots, hyphens and underscores are allowed). Change the repository in site.js if necessary. A displayed GitHub digest is informational.
- Public links require a Desktop build that registers `ftgram://`. If the site moves, update the Desktop link generator and parser together.

## Smoke checks

Visit each navigation and footer link, switch themes, and test the mobile menu.
On /invite/ create a profile link with @u_ followed by 26 Base32 characters. Check the fragment, copy action and application link. Repeat with addstickers/Example. Unknown paths such as #/join/example must not launch an application. Check /download/ with and without a public release.
