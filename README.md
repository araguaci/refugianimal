# Refugianimal

**Small, explained funding goals for animal shelters.**

[Live demo](https://refugianimal.org) · [Shelter screen](https://refugianimal.org/abrigo.html) · [Notebook](notebook/refugianimal_adoption_time.ipynb) · Built for [PetFinder.my - AI Fur Good](https://www.kaggle.com/competitions/petfinder-ai-fur-good)

Refugianimal predicts how long an animal is likely to wait for adoption and turns that into two decisions:

1. **Which help to ask for:** monthly sponsorship for likely long waits, a one-off goal for the others.
2. **How much to ask for:** the care expected in the next 30 days, times the shelter's own daily cost.

The model runs in the visitor's browser. There is no inference server to pay for.

> **This is a demo.** Animals and shelters are fictional, every payment is simulated, and nothing leaves the browser.

## Try the full cycle

1. Open the [home page](https://refugianimal.org), pick **Mingau** and simulate the R$ 40 that is missing.
2. Open the accounts, press **Fill in an example** and send them.
3. Simulate the review, then open the next goal.

To see a shelter's side, use the [shelter screen](https://refugianimal.org/abrigo.html), publish a campaign and approve it. The site works in English, Portuguese and Spanish.

## Results

Five-fold validation on 14,993 PetFinder.my profiles. All pets from one rescuer stay in the same fold, so the model is always scored on rescuers it has never seen.

| | Species and age rule | Model used by the site |
|---|---|---|
| Agreement with the real class (quadratic weighted kappa) | 0.225 | **0.354** |
| Ranking of waits over 100 days (AUC) | 0.649 | **0.735** |
| Offered sponsorship and really waited over 100 days | 42.3% | **52.0%** |
| Error in a shelter's 30-day need | 18.1% | **17.1%** |

- The sponsorship gain is 9.7 points (95% interval 7.8 to 11.6).
- The shelter forecast gain is small: 1.0 point (0.1 to 1.8).
- For a single animal, the average error is about 31 days. The site never promises an adoption date.

## Run it

No build step and no dependencies. Node.js 20 or newer is needed only for the tests.

```bash
npx serve site     # or any static file server
node --test        # model parity, money rules and translations
```

Opening the HTML files directly from disk does not work, because the page loads `model.json` over HTTP.

## How it is organised

| Path | What it holds |
|---|---|
| `site/model.js` | Runs the exported trees, in the browser and in Node |
| `site/model.json` | The trained model, with parity examples made of random inputs |
| `site/app.js` | Demo campaigns, donation rules and accounting rules |
| `site/*.html` | Home, shelter screen, donation and accounts |
| `notebook/` | Training, validation, error analysis and export |
| `tests/` | Automated tests |
| `docs/costs.md` | Monthly cost against funds raised per 1,000 users |

To retrain, run the notebook on Kaggle with the competition data attached and copy the resulting `model.json` to `site/`. The page checks the parity examples when it loads and turns the calculation off if they do not match.

## Safeguards

- A campaign receives help only after review.
- Donations are whole amounts from R$ 5 to R$ 500 and never exceed what is missing.
- A new goal opens only after the shelter accounts for at least 80% of the previous one.
- A receipt number cannot be used twice in the same campaign.

**These rules run in the browser, so they show the design and do not stop an attacker.** Real use needs a server that repeats them, plus identity checks and rate limits.

## Limits

- The training profiles come from Malaysia. Use in Brazil or elsewhere is untested until local data exists.
- Waits over 100 days have no upper limit in the data, so the slowest cases are underestimated.
- The daily cost must come from the shelter. An animal in treatment costs more.
- A slow prediction changes the form of help. It must never decide which animal deserves help.

## License

Code: [MIT](LICENSE). Documentation: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

`site/model.json` is a separate case: it was trained on competition data released for non-commercial use. Read [MODEL_NOTICE.md](MODEL_NOTICE.md) before reusing it. The competition data itself is not in this repository.
