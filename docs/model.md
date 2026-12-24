# The money personality model

How answers become a character. The code is [`src/domain/model.ts`](../src/domain/model.ts).
This is a draft: nobody has tested whether the classes feel right to people, and it is not financial advice.

## What it measures

| | Questions | Source | Reliability reported |
|---|---|---|---|
| **Spending:** how painful it feels | 1–4 | Spendthrift-Tightwad scale [1] | alpha .75; retest correlation .83 when retaken within 180 days |
| **Planning:** looking 1–2 months ahead | 5–10 | Propensity to Plan for Money, Long Run [2] | alpha .90 and .92 |
| **Cards:** how many they'd juggle | 11 | Ours | None |

We ask about cards outright because we found no research on who enjoys juggling them.

## Scoring

- **Spending** is Q1 + Q2 + (6 − Q3) + (6 − Q4), from 4 to 26. The cutoffs are the paper's:
  4–11 hard, 12–18 in between, 19–26 easy.
- **Planning** is the sum of Q5 to Q10, from 6 to 36. The paper has no cutoff, so we split at 21, the middle.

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

**On screen,** nobody sees more than two questions at a time, and each part ends by saying what it came to. That pacing is ours,
and seeing one result could sway the answers that follow. To limit that, a reveal never says which characters
the next part would decide between, and nobody can go back into a part once it's revealed.

## What we can claim

- **Yes:** the questions come from published, peer-reviewed scales.
- **No:** that the classes are validated. Matching scores to classes is our invention.
- **No:** that a class predicts how anyone's finances or relationship will turn out.

The scales are only tested as written. Rewording, reordering or dropping a question makes it ours, not theirs.

## Limits

- Planning answers can flatter: scores on this version rose with wanting to look good (r = .41) [2].
- The two scales overlap a little. People who find spending hard tend to plan more (r = .34) [2], so some classes will
  be more common than others.
- Most people tested on the spending scale were New York Times readers who chose to take it [1].
- The spending questions call people "Tightwad" and "Spendthrift". That wording stays in the questions, but
  never use it to describe someone in our own writing.

## What the research means for the app

- **Show couples where they differ on spending.** Opposites tend to marry, and bigger differences go with more
  conflict over money [3].
- **Don't let one person run everything.** When one partner handles the money, the other's financial knowledge can fall
  behind [4]. So when only one of them plans, we suggest going over the plan together.
- **Say that rewards assume paying in full.** Among credit card users, 60% of spendthrifts carried debt, against 20% of
  tightwads [1].

## Before a public launch

Check whether using these scales in an app needs permission from the authors or publisher. We haven't.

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
