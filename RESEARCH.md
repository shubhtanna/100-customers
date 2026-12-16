# How the 100 customers work

Updated 16 December 2026. Each finding was checked on the source page itself, not taken from a search summary. For the long studies we read the main findings, not the full paper.

## What the research says, and what we did with it

| Finding | Source | In the simulation |
|---|---|---|
| The risk of leaving is highest in the first 10 seconds and flattens after about 30. Based on 2 billion page visits. | [NN/g on Microsoft Research](https://www.nngroup.com/articles/how-long-do-users-stay-on-web-pages/) | Each visit follows a falling-risk curve. A weak first screen costs the most people. |
| 57% of viewing time goes to the first screen, 74% to the first two. | [NN/g, 2018](https://www.nngroup.com/articles/scrolling-and-attention/) | Few people scroll past the third screen. Answers placed lower are often missed. |
| People read about 20% of the words, 28% at most. | [NN/g, 2008](https://www.nngroup.com/articles/how-little-do-users-read/) | Each person reads a small share of the text. Long sections raise the risk of leaving. |
| Price is the first thing people look for, and they leave sites that hide it. | [NN/g, 2013](https://www.nngroup.com/articles/show-price/) | Price is the most common deciding question (27 of 100). |
| 42% of US shoppers abandoned a cart because they were only browsing. 19% did not trust the site with their card. | [Baymard, 2026](https://baymard.com/blog/cart-abandonment-rate) | 42 of 100 are just looking. Their exits are not blamed on the website. |
| Software pages at a 5th to 7th grade reading level converted at 12.9%; professional-level pages at 2.1%. Median 3.8%. | [Unbounce](https://unbounce.com/conversion-benchmark-report/saas-conversion-rate/) | Hard words and jargon raise the risk of leaving. |
| 64% of B2B buyers found vendors hard to tell apart from their websites. | [Wynter, 2026, 100 people](https://wynter.com/research/b2b-vendor-differentiation-survey) | People comparing options can leave because the site looks like its rivals. |
| 97% of consumers read reviews for local businesses. | [BrightLocal, 2026](https://www.brightlocal.com/research/local-consumer-review-survey/) | Proof is the second most common deciding question (20 of 100). |
| AI-simulated users were too cooperative and positive compared with 451 real people. | [Zhou and others, 2026](https://arxiv.org/abs/2603.11245) | Decisions come from rules and chance, not from a chatbot being polite. |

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
- How many people have each deciding question
- How strongly each problem pushes people away
- The signup chances. These were set so typical sites land near published conversion rates, so a realistic-looking score does not prove the model is right.

## How to check it with real people

1. Pick 10 websites. Show each one to at least 20 students for five seconds, then ask what the company sells.
2. Let them browse for one minute. Ask: would you sign up, come back or leave, and why?
3. Compare their top reason with the simulation's top reason for each site.
4. Change the guesses above until the two agree more often, then test on new websites.
