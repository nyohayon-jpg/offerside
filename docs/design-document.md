# Offerside: design document

**Team members:** Nadav Yehuda Ohayon, Rafi Cornick, Noach Beitler · **Version:** 3, describes the app with live data and chat, December 23, 2026

Offerside is a working name. The app helps international soccer players and their families see what an American college scholarship offer will really cost them, before they say yes.

## The problem

American colleges recruit many players from abroad. In 2022, international players were 34% of first-year men's soccer players in NCAA Division I, the top level of college sport, and 13% of first-year women's players ([NCAA data](https://ncaaorg.s3.amazonaws.com/research/demographics/2023RES_ISATrendsDivSprt.pdf)).

A family abroad often receives an offer that says something like "60% scholarship". That number hides the questions that decide whether they can afford it:

- **60% of what?** It may cover tuition only, or tuition, housing and meals.
- **For how long?** An offer may be for one year, while a degree takes four.
- **What is missing?** Flights, visa fees, health insurance and books are often left out.
- **What happens after an injury, or if college prices rise?**

International families carry extra weight here. They cannot get U.S. government aid, and they must show they can pay for the whole period of study before the college issues the visa form ([U.S. Department of Homeland Security](https://studyinthestates.dhs.gov/students/prepare/financial-ability)). They also read the offer in a second language and earn in another currency.

## Who it is for

- **Main user:** a soccer player aged 16 to 22 outside the United States who wants to play and study there.
- **Who pays:** usually a parent, who carries the financial risk.
- **Later:** clubs and academies that help several players at once.

## What the app does

1. **Player profile.** The player enters team, position, playing level, grades, English level, yearly family budget and home currency.
2. **Shortlist.** The app ranks college soccer programs by fit. It shows how much of the yearly cost a scholarship would have to cover, for example "you would need 62% here".
3. **Offer reader (the main feature).** The player uploads an offer as a PDF, photo or screenshot. AI finds the amounts and conditions, explains them in the family's language, and lists what the offer does not say.
4. **True cost.** The family checks the numbers the AI found, next to the words in the offer they came from. The app then calculates the four-year cost in dollars and in their own currency, and compares it with their budget.
5. **My offers.** The dashboard lists every offer with what the family would pay, so the cheapest one is easy to see.
6. **Questions for the coach.** The app writes the missing points as polite questions in English. The player copies them into an email. The app never contacts a coach by itself.
7. **College search with live data.** The player looks up almost any US college and sees its published price, how many students finish, and how many applicants are accepted. The numbers come from the US Department of Education's [College Scorecard](https://collegescorecard.ed.gov/). The app compares the price with the family's budget.
8. **Live exchange rates.** Amounts in the family's currency use the European Central Bank's newest rates, through [Frankfurter](https://frankfurter.dev/). If the service doesn't answer, the app uses rates saved in our database.
9. **Chat about the offer.** The player asks questions in their own language, for example "What happens if the scholarship isn't renewed?". The AI gets the player's own offers and the costs that our code calculated, and it is told not to invent or calculate amounts.

The budget is the "offside line" on every chart: an offer above the line costs more than the family can pay. Visitors can try this on the home page with an invented offer, without signing in.

### Example (invented numbers)

A college costs $48,000 a year. The offer is $18,000 for soccer and $10,000 for grades. The family can pay $15,000 a year.

| | Simple view | What Offerside shows |
|---|---|---|
| College cost over 4 years | $192,000 | $200,814, if prices rise 3% a year |
| Scholarships over 4 years | $112,000 | $112,000, if renewed every year at the same amount |
| Family pays | $80,000 | $88,814 |
| Family budget over 4 years | $60,000 | $60,000 |
| **Shortfall** | **$20,000** | **$28,814** |

The app also warns that the offer does not say whether the $18,000 continues after an injury, and writes that question for the coach.

## What makes it different

Services already exist for finding colleges and contacting coaches, so that part alone would not be original. These are the closest ones we found on December 22, 2026. The descriptions come from their own public pages.

| Service | What it does | What its page does not mention |
|---|---|---|
| [AthlyAI](https://athlyai.com/) | AI college matching and coach emails, mainly for international athletes | A tool that reads or compares offers |
| [FUSE-ID](https://www.promotedsoccerconsultants.com/fuse-id) | AI matching, email drafts and side-by-side offers, for soccer | International families |
| [Recruit90](https://recruit90-v2.pages.dev/) | Soccer program search and AI scholarship offer analysis, $59.99 a year | International families |
| [Road2College](https://compareoffers.road2college.com/) | Compares college aid offers from a PDF or photo | Athletes or international students |
| [Soccer Student Pathway](https://www.soccerstudentpathway.com/financials) | Personal recruiting help, £2,475 | An AI offer reader |

**Our difference is the moment we help with and the family we help.** Most services help a player get an offer. Offerside helps a family abroad understand one, in their language and currency, including the money they must show for the visa. We did not find a service that does all of this together, although a short search cannot prove that none exists.

## How it makes money

| Plan | Price | Includes |
|---|---|---|
| Free | $0 | Profile, shortlist, college search, 1 offer read and 10 chat questions a month |
| Premium | $15 a month, cancel any time | 30 offer reads and 200 chat questions a month |

- **Why $15:** it is close to FUSE-ID's $14.99 plan and far below personal recruiting help. We have not tested this price with customers.
- **Why a subscription:** receiving and negotiating offers takes months, and families can stop when they decide.
- **Main costs:** hosting, card fees, AI and marketing. We estimate that the AI costs well under one cent per offer, so finding customers will probably cost far more than running the app.
- **We never take a percentage of a scholarship.** NCAA rules treat someone paid for placing a player with financial aid as an agent, which can put the player's eligibility at risk ([Bylaw 12.3.3, 2018 copy](https://storage.googleapis.com/ramblinwreck-com-prod/2018/06/ncaa_agent_legislation.pdf)). A real launch would need a check of the current rules.

The class version uses Stripe's test mode, so nobody is charged.

## Trust and safety

- Offers are private. Other users can't open them. The team that runs the app can reach stored data to maintain it.
- A public privacy page says what the app stores, who receives it and how to delete it.
- The AI reads and explains. Ordinary code does the arithmetic, and the family confirms every number first.
- Uploaded offers are sent to OpenAI to be read, and the app says so before the upload. The chat sends the question and the offer's details. We don't save the conversation.
- Players under 18 need a parent's permission.
- The app gives information. It is not legal, visa or financial advice, and it does not promise a scholarship.

## Plans for future versions

1. **Version 2, coach emails and full comparison.** The app drafts whole emails to coaches, including a first introduction, and shows offers side by side, line by line.
2. **Version 3, clubs and academies.** A club account follows many players, sees which offers are waiting for an answer, and pays one yearly price.
3. **Version 4, verified coaches.** Coaches confirm their college email, post the positions they need and answer offer questions inside the app.
4. **Version 5, scholarship results.** With permission, families share what they were finally offered, without names. New families can then see whether an offer is typical.

## Limits of this version

- The shortlist ranks 12 programs. The college search covers almost every US college, but it doesn't know which ones have a soccer team.
- College Scorecard is updated about once a year, so its prices are usually a little lower than today's.
- The chat can make mistakes. The numbers on the page are the ones to trust.
- Playing level is the player's own estimate. The levels of the colleges are ours. Neither is official.
- Exchange rates and future price rises are estimates, and the app labels them that way.
