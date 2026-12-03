# Visgrow: final testing checklist

Legend: [x] tested and passing   [ ] needs a check on the live Preview or Production (needs real Stripe, real email, or a browser)

Server-level tests were run against a production build with a real Postgres database: 104 checks, 0 failures. Plus `npm test` (Playwright, 98 tests) run on your machine.

## 1. Pages and links
- [x] All 22 public pages load (home, catalogue, get started, academy, 4 program pages, employers, education partners, resources, about, contact, masterclass, scorecard, sign-in, 3 legal pages, sitemap, robots)
- [x] Every internal link on the main pages resolves (no broken links)
- [x] Unknown page shows a proper 404
- [x] Old `/academy/courses` forwards to `/catalogue`
- [x] Menu shows the full navigation plus Catalogue; footer has Course Catalogue
- [ ] Mobile: open the menu, catalogue, course page and Get Started on a phone

## 2. Catalogue and course pages
- [x] Catalogue shows the 4 programs and all 17 skills courses at $150
- [x] Search box present
- [x] Each course page has: pain, why it matters, benefits, cost of ignoring, results, how it works
- [x] A course with no video shows "Coming soon" (cannot be bought)
- [x] The moment a video ID is added in the admin, the course switches to Buy (no waiting, no redeploy)
- [x] Unknown course gives a 404
- [ ] Add to my order on 6 courses, watch the bundle saving appear (buy 5, get 1 free)

## 3. Paying (server side)
- [x] Cannot start any payment without agreeing to Terms and Refund Policy (server rejects it)
- [x] Cannot buy a "coming soon" course, an unknown course, an unknown program, or a free course
- [x] Bundle maths: 5 courses no discount, 6 courses one free (cheapest), 12 courses two free
- [x] Price always comes from the saved price, never from the browser
- [x] Accelerator cannot be bought until all 14 days are published; opens by itself after that
- [x] Ready course reaches Stripe
- [ ] **Real Stripe test:** tick the agree box, buy one course, check Stripe page shows right name/price
- [ ] **Real Stripe test:** buy a bundle of 6, check one line is $0 and total is $750
- [ ] Invoice/receipt arrives from Stripe (turn on Stripe, Settings, Customer emails, Successful payments)
- [ ] Our order confirmation email arrives with the one-click "Open my courses" button
- [ ] Thank-you page: "Email me my sign-in link" button sends a link

## 4. After paying (webhook)
- [x] Payment creates the student account with the right course(s) and no Accelerator clock
- [x] Bundle purchase adds all courses; a second purchase merges into the same account
- [x] Replayed payment event does not double-enrol
- [x] Forged payment event is rejected
- [x] Refund marks the payment refunded
- [x] One-click sign-in token prepared for the confirmation email
- [x] Gap Analysis buyer gets the portal but not the Accelerator
- [x] Accelerator buyer gets the program, Day 1 open, Day 2 locked until tomorrow, can tick Day 1

## 5. Student area
- [x] Free course sign-up creates an account and a sign-in link
- [x] Link signs in once only; second use fails
- [x] Portal, files, sessions, account, my courses all open when signed in
- [x] Signed out: everything redirects to sign-in
- [x] Student cannot open a course they did not buy
- [x] Course buyers have no Academy-program or Accelerator access (a security bug found and fixed in this round)
- [x] Quiz is marked on the server; lesson cannot be finished until it is passed
- [x] Marking a lesson complete works; certificate appears after finishing and shows the student's name
- [x] Sign out works; revoked students are locked out immediately
- [x] Unknown and revoked emails get the same neutral answer (no enrolment leak)
- [ ] Print or save the certificate as PDF in a browser
- [ ] Progress bars and green ticks look right on a phone

## 6. Admin (Mustafa)
- [x] Admin pages load: dashboard, students, short courses, lessons, programs, payments, enquiries, academy modules
- [x] Private data is not readable without login (students, payments, lessons, enquiries, users, courses)
- [x] Adding a video, quiz, resources or price in Short courses takes effect on the site straight away
- [ ] Mustafa adds himself as a student (or buys a course) and signs in with the emailed link

## 7. Security and consent
- [x] Terms and Refund Policy agreement required on every pay button (program pages, Get Started, course pages, catalogue bundle) and enforced by the server
- [x] Stripe also records agreement on its checkout page
- [x] Paid content stays locked; progress and quiz endpoints need sign-in

## 8. Content still to come from Mustafa
- [ ] Videos, tasks and downloads for each of the 17 skills courses (each flips from Coming soon to Buy when its video is added)
- [ ] Quiz questions per lesson (optional)
- [ ] Accelerator Day 1 to 14 videos (it opens for sale automatically when all 14 are published)
- [ ] Confirm the $150 price and the buy 5, get 1 free offer
