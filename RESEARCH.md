# How the 100 customers work

Updated 16 December 2026. Each finding was checked on the source page itself, not taken from a search summary. For the long studies we read the main findings, not the full paper.

## What the research says, and what we did with it

| Finding | Source | In the simulation |
|---|---|---|
| The risk of leaving is highest in the first 10 seconds and flattens after about 30. Based on 2 billion page visits. | [NN/g on Microsoft Research](https://www.nngroup.com/articles/how-long-do-users-stay-on-web-pages/) | Each visit follows a falling-risk curve. A weak first screen costs the most people. |
| 57% of viewing time goes to the first screen, 74% to the first two. | [NN/g, 2018](https://www.nngroup.com/articles/scrolling-and-attention/) | Few people scroll past the third screen. Answers placed lower are often missed. |
| People read about 20% of the words, 28% at most. | [NN/g, 2008](https://www.nngroup.com/articles/how-little-do-users-read/) | Each person reads a small share of the text. Long sections raise the risk of leaving. |
| Price is the first thing people look for, and they leave sites that hide it. | [NN/g, 2013](https://www.nngroup.com/articles/show-price/) | Price is the most common question among the 50 common visitors (14 of 50). |
| 42% of US shoppers abandoned a cart because they were only browsing. 19% did not trust the site with their card. | [Baymard, 2026](https://baymard.com/blog/cart-abandonment-rate) | 42 of 100 are just looking. Their exits are not blamed on the website. |
| Software pages at a 5th to 7th grade reading level converted at 12.9%; professional-level pages at 2.1%. Median 3.8%. | [Unbounce](https://unbounce.com/conversion-benchmark-report/saas-conversion-rate/) | Hard words and jargon raise the risk of leaving. |
| 64% of B2B buyers found vendors hard to tell apart from their websites. | [Wynter, 2026, 100 people](https://wynter.com/research/b2b-vendor-differentiation-survey) | People comparing options can leave because the site looks like its rivals. |
| 97% of consumers read reviews for local businesses. | [BrightLocal, 2026](https://www.brightlocal.com/research/local-consumer-review-survey/) | Proof is the second most common question among the 50 common visitors (11 of 50). |
| AI-simulated users were too cooperative and positive compared with 451 real people. | [Zhou and others, 2026](https://arxiv.org/abs/2603.11245) | Decisions come from rules and chance, not from a chatbot being polite. |

## How a shopper decides in a D2C store (17 December 2026)

The old rules let people leave because they were "only looking" or "never understood what it is", even on clear, well-run shops. Those two made up two thirds of all exits on 16 real brands. They are gone for stores. Now:

1. **Role and story decide the needs.** "Needs office clothes by Monday" gives a deadline. "The last one broke after a month" makes someone careful and interested in the warranty. The crowd also fits the catalogue: nobody looks for a bag in a shop that only sells shoes.
2. **We read terms, not words.** `terms.js` reads days, delivery fees, free-delivery limits, return days, "exchange only", ratings, review counts, stock and discounts, with the exact words and place.
3. **Each person judges for themselves.** "Within 5 days" is fine for most people and too late for someone who needs it by Monday.
4. **Leaving needs a cause.** Missing answers and bad terms add up, weighted by how much this person cares. Trust and an easy way to ask buy some patience. If everything that matters is settled, they buy, or save the shop with a reason that fits why they came.
5. **Proof.** Every quote is checked word for word. "What would change their mind" is tested by sending the same person in again with that one thing fixed.

**Second pass, 18 December 2026: how good is the answer?**

- **Four grades.** A look-alike (a sale countdown is not a shelf life), a bare heading ("Fabric"), a claim ("good ingredients") and the real detail ("100% cotton, 160 gsm"). A claim is enough for a small worry, not for the thing that decides the purchase.
- **Closed tabs are read too**, from the page's own code, without clicking: ingredients, size and fit, product questions.
- **Details must be about the product on the product page.** Another product's fabric on the homepage does not count.
- **Every shopper has a real product of that shop in mind**, with its real price. So "free delivery above 499" is judged against what they came for.
- **Pages that contradict each other** are shown to the owner, with both quotes.
- **A doubt we could not check is never a reason to leave.** It becomes an open question.
- **Names fit roles, and the crowd fits the shop** (women, men or everyone). Gender, age and generation never decide whether someone buys. Life stage is shown because it changes real needs.

Why details matter: 44% of 8,500 consumers had abandoned a purchase over missing product information (Syndigo, 2025). In Baymard's tests, shoppers who could not find the size guide guessed or gave up. 71% of beauty shoppers say they always read the ingredients (a 2025 retail survey; we did not see its method).

What the weights lean on: extra costs 40%, slow delivery 20%, no trust in the site 19%, a poor returns policy 13% (Baymard, 2026, after removing "just browsing"); reviews raised sales by 190% for cheaper and 380% for expensive products, and buying peaked at ratings of 4.0 to 4.7 (Spiegel Research Center). The exact weights, and the 20/30/30/20 mix of ready, comparing, researching and discovering, are our own guess.

All 100 came for something this kind of shop sells. Real traffic does not, so "would buy" is not a conversion rate.

## Who the 100 are: 50 common and 50 domain visitors

Every website gets two halves. Each half has the same mix: 10 ready to buy, 15 comparing, 15 researching and 10 discovering.

- **50 common visitors** check what every website needs: what it is, price, proof, contact, policies, payment, a clear next step, and whether it is easy to read. Payment is skipped if a site sells nothing, and those people move to the other checks.
- **50 domain visitors** come from one pack that matches the website, such as clothing, ayurveda or software.

**The numbers of people per question are our GUESS.** Research tells us which questions matter and sometimes which come first. It does not give us a split of 50 people. These are the sources we opened and read on 17 December 2026:

| Pack | What the source says | Source | What we did |
|---|---|---|---|
| Clothing | Of 212 US shoppers who returned clothes bought online, 69.8% gave size or fit as a reason, 27.8% material quality and 24.5% colour. The report was made with a sizing company. | [Coresight Research, 2026](https://s3.alvanon.com/attachments/2adac6dd-81b6-4aec-a3da-272295fb9b4e_Shifting_the_Size_and_Fit_Paradigm--Coresight_Research.pdf) | Size chart, fit and size exchange are the biggest group, then fabric, then colour |
| Every shop | Leaving out people who were only browsing, carts were abandoned for extra costs (40%), slow delivery (20%), not trusting the site with a card (19%), returns policy (13%) and too few ways to pay (9%). | [Baymard, 2026](https://baymard.com/blog/cart-abandonment-rate) | Delivery and returns are in every shop pack, payment is a common check |
| Home | Written dimensions (49%) and dimension images (42%) were among the most essential content for judging if furniture will fit. | [Baymard, 2026](https://baymard.com/research-articles/furniture-and-home-decor-quantitative-ux-insights-2026) | Dimensions is the top question |
| Jewellery | 79% of people said they look for a hallmark when buying gold jewellery. 59% had limited or low trust in their jeweller. | [LocalCircles](https://www.localcircles.com/a/press/page/hallmarking-survey) | Purity and hallmark come first |
| Supplements | 34% trust most supplement brands. Transparent testing and certifications drive trust for 41%. A survey paid for by a supplement brand. | [NOW survey, 2026](https://www.nutritionaloutlook.com/view/now-survey-reports-gap-daily-supplement-use-consumer-trust-brands) | Independent testing is the second question |
| Handicrafts | Of people who had bought handmade, 81% chose it because items are unique and 51% liked supporting small businesses. Old: 2016. | [AYTM, 2016](https://aytm.com/post/handmade-shopping-survey) | Who made it, and is it handmade, come first |
| Ayurveda | Only 47% of 258 package inserts gave the quantity of the ingredients, and 18% the dose. This is about paper inserts, not websites. | [Study in PubMed Central](https://pmc.ncbi.nlm.nih.gov/articles/PMC5041383) | Ingredients with quantities, then how to take it |
| Software | 86% require a security check before buying, and 82% say it matters that software works with the tools they have. | [G2, 2023](https://research.g2.com/hubfs/Buyer-Behavior-Report-2023.pdf) | Integrations and data security are in the pack |

**No source opened, so the questions and weights are a GUESS:** beauty, footwear and bags, food, baby and kids, electronics, pet care, money, education, services, General shop and General. The questions in these packs came from the project brief.

The app only reports whether something was visible in the text. "I did not find a licence number" is not a statement about the law, and not a claim that the number does not exist. Answers that are often printed inside pictures, such as size charts, labels and hallmarks, are never marked "Not found". They show as "Unclear".

## Which five pages we open

| Finding | Source | What we did |
|---|---|---|
| B2B buyers said they look first at products (47%), then the homepage (33%), then company information (16%). 78% called pricing a must-have. | [KoMarketing, 2015](https://www.huffindustrialmarketing.com/wp-content/uploads/2012/05/b2b-report-2015.pdf) | Software and services: Home, Product, Pricing, Customers, Get started. About is the spare. |
| One in three visits starts on a product page, and nearly two-thirds of those leave from it. | [Contentsquare, 2026](https://contentsquare.com/blog/digital-experience-benchmark-statistics-2026/) | In shops, about a third of our people start on the product page. |
| 60% of shoppers look for the returns policy on the product page. 44% of sites do not show it there. | [Baymard](https://baymard.com/research/product-page) | Shops: Home, Product, Collection, Delivery and returns, then reviews or About. |
| Software sites with visible prices got 4.26 pages per visit. Sites that hid them got 2.57. The average was 2.62. | [HockeyStack, 80 companies](https://www.hockeystack.com/lab-blog-posts/state-of-pricing-demo-case-study-pages) | Pricing is the second page we look for. Our people see about 1.7 to 2.5 pages each. |
| People use About pages to judge who is behind a company, and check what others say too. | [NN/g, 2019](https://www.nngroup.com/articles/about-us-information-on-websites/) | Customers and About pages answer "Can I trust it?" |

The KoMarketing survey is old, and HockeyStack and Contentsquare measured their own customers. Treat the order as a good starting point, not a rule.

## What brings people back

Returning visitors converted at 2.9%, new visitors at 1.7% ([Contentsquare, 2026](https://contentsquare.com/blog/digital-experience-benchmark-statistics-2026/)). One online shop with 126,335 customers found a 0.73% chance of buying on a new person's first visit and 4.17% for a returning person ([Black and others, 2026](https://jsbs.scholasticahq.com/article/157790-how-to-keep-them-coming-back-lessons-for-smes-focused-on-growth-and-sustainability)).

So each person now says two things: what to change on the site, and what would bring them back. The second visit applies the top fixes and sends the same 100 people in again. The wording of "Bring me back" is our own, not survey data.

## The 100 people

| Group | Number | Behaviour |
|---|---:|---|
| Ready to buy | 8 | Forgives a lot and wants the next step |
| Comparing | 24 | Has rivals open and needs a difference |
| Researching | 26 | Reads the most and rarely decides today |
| Just looking | 42 | Leaves quickly, often for no fault of the site |

Everyone also has a job or role that fits the kind of website, a reason for visiting, one deciding question, and their own patience. The same 100 return on every test.

## How we keep the answers true to the website

Guidance on stopping made-up answers agrees on three steps: pull out exact quotes first, check every quote by machine, and allow "not sure" ([Anthropic's guide](https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/reduce-hallucinations)). We follow the same steps:

1. The app reads each page as whole sentences, with the place each one came from.
2. A customer can only quote those sentences. Each quote is checked letter by letter before it is shown.
3. "It was further down than I went" is only said when the sentence is below where that person stopped. "I did not find it" is only said when nothing on the pages we opened hints at it. Otherwise they say they did not notice it.
4. Opinions, jobs and back stories are ours. They never state facts about the website.

### Accuracy tests, 16 December 2026

| Test | Result |
|---|---|
| Quotes that match a second, separate copy of the page | All of them (more than 3,800), on 27 websites |
| Facts used with the right meaning, first set of unseen sites | about 84% |
| Second set of unseen sites | about 89% |
| Third set of unseen sites | about 92% |

Claude judged the meaning by eye, so treat these as estimates. The mistakes found in each round were then fixed, so the next unseen sites are the only fair test of today's version. A quote can be real and still be misunderstood. Words inside pictures cannot be read.

## What is still a guess

- The split between ready, comparing and researching people
- How many people have each deciding question, in the common half and in every pack
- How strongly each problem pushes people away
- The signup chances. These were set so typical sites land near published conversion rates, so a realistic-looking score does not prove the model is right.

## How to check it with real people

1. Pick 10 websites. Show each one to at least 20 students for five seconds, then ask what the company sells.
2. Let them browse for one minute. Ask: would you sign up, come back or leave, and why?
3. Compare their top reason with the simulation's top reason for each site.
4. Change the guesses above until the two agree more often, then test on new websites.
