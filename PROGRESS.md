# Progress: domain visitors

Built on the branch `domain-packs` and published on 17 December 2026 after the owner said yes. The public copy leaves out the saved text and pictures of other companies' websites.

## Done

| Phase | Result |
|---|---|
| 1. Safety net | `node:test` snapshots of the sample page and a saved Basecamp page |
| 2. Refactor | Visitor data moved into `shop3d/public/packs/`. Snapshots identical |
| 3. Common 50 | 8 common checks, General pack, 50/50 split on every website |
| 4. First packs | Clothing, ayurveda, handicrafts |
| 5. Domain step | One dropdown after the site is read, also for `?url=` links |
| 6. Other packs | Beauty, footwear and bags, jewellery, home, food, supplements, baby, electronics, pet care, software, money, education, services, General shop |
| 7. Accuracy | Two rounds of fixes, then a test on unseen sites |

18 packs in total. Last test run: 87 passed, 0 failed. The app starts, and the full journey ran with 3D graphics on. It also ran with 3D graphics off before the last wording fixes.

## Accuracy

Claude judged every claim by reading it, so these are estimates from one judge, who also wrote the rules.

| Test | Claims right | Right pack suggested |
|---|---|---|
| Sites used while fixing, before each fix | 162 of 170, 110 of 120, 28 of 30, about 87 of 100, 44 of 50 | 42 of 45, then 43 of 45 |
| **Unseen sites, rules frozen** | **190 of 200 (95%)** | **17 of 21 (81%)** |

- The four wrong packs on unseen sites mix two kinds of website: Jiva (clinics and ayurveda), Peepul Tree (home and craft), Livspace (interiors and furniture) and CRED.
- Enrich was labelled a salon by us. Its site sells beauty products, so the label was corrected, not the rule.
- The mistakes found on unseen sites were fixed afterwards. That newest version has not been tested on fresh sites.
- Every spoken quote on all saved sites is checked against the page by a test.

### Fewer than 3 real shops tested
Only baby and kids, with 2. Every other shop pack has at least 3, not counting General shop, which has 1. Bewakoof (clothing) loaded almost no text. Several sites blocked us or did not open: Wakefit, Nestasia, Greendigo, Mothercare, Bombay Shirts, Sleepyhead, Nesting Tales, The Artisan. Dogsee Chew and archive.org loaded empty. They were skipped.

## Decisions

1. The brief was written for a Mac. This ran on the Windows machine, so everything stayed on D: as CLAUDE.md says.
2. The brief's `trust` check keeps the existing key `proof`, because the old code and text already used it.
3. `what` is asked by all 100 people first, so nobody has it as their only question.
4. `clarity` never shows as a reason to leave. People who fail it say "Too much to read" or "Too much jargon", which is more useful.
5. Answers often printed in pictures (size charts, labels, hallmarks, payment logos) show as "Unclear", never "Not found".
6. Questions that do not apply are skipped, such as shade on a site without make-up. Their people move to the other questions.
7. The best fix from the site's own pack always gets one of the three fix places if it helps anyone. Otherwise the top three were often the same for every kind of website.
8. Deals and coupon sites use the General shop pack.
9. The numbers on the landing page demo changed slightly, because its sample page now also gets 50 common and 50 domain visitors.
10. `package.json` got a `test` command. No packages were added.

## Left to do

- Check the numbers against real shoppers. The people per question are guesses.
- Not tested: Vercel, a real phone, Firefox and Safari.
- Older issue, not changed here: if a website's address cannot be looked up once, `server.js` remembers that until it restarts. A short internet drop can make one site fail for a while.
