# The money personality model

How answers become a character. The code is [`src/domain/model.ts`](../src/domain/model.ts).
This is a draft: nobody has tested whether the questions work or the classes feel right, and it is not financial advice.

## What it measures

| | Questions | Inspired by |
|---|---|---|
| **Spending:** how painful it feels | 1–4 | The Spendthrift-Tightwad scale [1] |
| **Planning:** looking about a month ahead | 5–7 | The Propensity to Plan for Money scale, Long Run [2] |
| **Cards:** how many they'd juggle | 8 | Nothing: we found no research on who enjoys juggling them |

The questions are our own, in the keeper's voice. We borrowed what the scales measure, not their wording. When writing one:

- **Spending is about the feeling, not the budget.** Say the person can afford it, or the answers measure income.
- **No answer should sound like the right one.** Planning answers flatter most easily.
- **Change which end comes first** from question to question.

## Scoring

- **Spending:** each choice is 0 (hard), 1 or 2 (easy), so 0 to 8. 0–2 is hard, 3–5 in between, 6–8 easy.
- **Planning:** each choice is 0 (as it comes) to 3 (well ahead), so 0 to 9. 5 or more plans ahead. Nobody lands in the middle.

The cutoffs are ours.

| | Plans ahead | Plays it by ear |
|---|---|---|
| **Spending is hard** | Paladin | Monk |
| **In between** | Wizard | Bard |
| **Spending is easy** | Rogue | Barbarian |

**For a pair,** spending decides the table, and we add a line on who plans and take the smaller card answer:

| | Table |
|---|---|
| Both find spending hard | The Quiet Corner |
| Either is in between | The Window Seat |
| Both find spending easy | The Long Table |
| One hard, one easy | Salt & Honey |

This needs only each person's three results (spending, planning and card choice), so **answers and scores are never
shared**, not even with a partner. The cost is that two people either side of a cutoff look further apart than they are.
Save those results and never the class name, so classes can be renamed later.

The classes, the tables and the advice that comes with them are ours. No study tested them.

**On screen,** each question gets a page, picking an answer moves on, and each part ends by saying what it came to.
Seeing one result could sway the answers that follow, so a reveal never says which characters the next part would
decide between.

## What we can claim

- **Yes:** the quiz is inspired by published, peer-reviewed research on how people spend and plan.
- **No:** that it's validated, scientific, or based on a tested scale. The studies' reliability figures don't carry over.
- **No:** that a class predicts how anyone's finances or relationship will turn out.

## Limits

- Seven questions are few, so one different answer can change someone's class.
- Planning answers can flatter: scores on the published version rose with wanting to look good (r = .41) [2].
- In the research the two traits overlap a little: people who find spending hard tend to plan more (r = .34) [2]. So some
  classes will probably be more common than others.

## What the research means for the app

- **Show couples where they differ on spending.** Opposites tend to marry, and bigger differences go with more
  conflict over money [3].
- **Don't let one person run everything.** When one partner handles the money, the other's financial knowledge can fall
  behind [4]. So when only one of them plans, we suggest going over the plan together.
- **Say that rewards assume paying in full.** Among credit card users, 60% of spendthrifts carried debt, against 20% of
  tightwads [1].

## Sources

Read in full or in the parts used here:

1. Rick, Cryder & Loewenstein (2008). Tightwads and Spendthrifts. *Journal of Consumer Research* 34(6), 767–782.
   [PDF](https://www.cmu.edu/dietrich/sds/docs/loewenstein/TightwadSpendThrift.pdf)
2. Lynch, Netemeyer, Spiller & Zammit (2010). A Generalizable Scale of Propensity to Plan. *Journal of Consumer
   Research* 37(1), 108–128. [PDF](https://stephenaspiller.com/assets/LynchNetemeyerSpillerZammit2010.pdf)

Known only from summaries and press coverage. Read these before relying on them further:

3. Rick, Small & Finkel (2011). Fatal (Fiscal) Attraction. *Journal of Marketing Research* 48(2), 228–237.
4. Ward & Lynch (2018). On a Need-to-Know Basis. *Journal of Consumer Research*. doi:10.1093/jcr/ucy037

Considered and not used:

- Luksander, Németh & Zsótér (2017). Financial Personality Types and Attitudes that Affect Financial Indebtedness.
  *IJSSER* 2(9). [PDF](https://real.mtak.hu/65208/1/ijsser_02__297.pdf) Seven types from 3,088 volunteers on a
  Hungarian website. The authors say the sample isn't representative, and the paper gives no reliability figures.

## Changing the model

Any change to a question, formula or cutoff means a new `METHOD_VERSION` and a line here.

- **1:** first version.
- **2:** our own eight questions replaced the published scales, with new scoring. Results saved from version 1 still show.
