<div align="center">

<a href="https://aadityambk-del.github.io/somaiya-agriculture-proto/"><img src="docs/banner.svg" width="100%" alt="Sell today, or wait? A red onion stands in swaying grass while the word for onion in 16 languages circles around it"></a>

# Sahi Samay · सही समय

**Twenty onions can tell a farmer which choice leaves more money: selling today, or waiting.**

### [Open the live site](https://aadityambk-del.github.io/somaiya-agriculture-proto/)

**[See how it works](#how-it-works)** &nbsp;&nbsp; **[Run it](#run-it)** &nbsp;&nbsp; **[The maths](#the-maths)** &nbsp;&nbsp; **[Sources](#sources)**

Agri-Tech Hackathon 2027 prototype

</div>

## The problem

A farmer stores onions in April or May and waits for a better price. Out of sight, the heap dries, rots and sprouts.

In one ICAR trial, an ordinary store lost **51.76% of its stock in six months** to drying, rot and sprouting [[1]](#sources). So the price can go up and the farmer can still earn less.

No average can tell one farmer about one heap. Their own onions can.

## How it works

<img src="docs/check.gif" width="100%" alt="Three bad onions are tapped in a crate of 20. The onion is then dragged across the slip, and its paper turns pink for Sell today, green for Waiting can pay and yellow for Too close to say">

1. **Take out 20 onions** from the top, middle and bottom of the heap, and tap the bad ones.
2. **Drag the onion** to the day and price you expect.
3. **Read the slip.** Its paper changes colour with the answer, and the longer row of onions means more money.

| Paper | Answer | Meaning |
|:---:|---|---|
| 🟩 | **Waiting can pay** | The expected price beats the likely losses |
| 🟨 | **Too close to say** | 20 onions are not enough to be sure, so check 20 more |
| 🟥 | **Sell today** | The losses would eat the gain |

Sahi Samay never predicts the market. It gives the farmer **the price to beat**, and the farmer decides whether the market will reach it.

## What happened in past years

<img src="docs/past.jpg" width="100%" alt="Past years drawn as onions: fresh ones stand above the soil for years when waiting paid, and rotten ones lie below it for years when waiting lost money. Beside them, a graph shows where prices went from this month">

The farmer picks a market and a month. Sahi Samay replays every year since 2009 using official prices and losses like theirs. **A fresh onion above the soil is a year when waiting paid. A rotten one below it is a year when it lost.**

## Does it work?

We replayed past seasons, letting Sahi Samay see only the years before each decision. The results are on the [page for governments and partners](https://aadityambk-del.github.io/somaiya-agriculture-proto/government.html), with the costs, a business model and a pilot plan.

<!-- results:start -->
| For onions worth ₹100 today | Sell at once | Always wait | Follow Sahi Samay |
|---|:---:|:---:|:---:|
| Average result, 1,802 past decisions in 9 markets | ₹100 | ₹113 | **₹111** |
| Average of the worst tenth, simulated heaps | ₹100 | ₹50 | **₹71** |

Always waiting earned ₹2 more per ₹100, with bigger losses in bad years. What Sahi Samay adds is protection when things go badly. No field trial has been run yet.
<!-- results:end -->

## Tap your word for onion

The first screen shows the word "onion" in 16 languages. Tap yours and the whole site changes to it.

<img src="docs/phones.jpg" width="100%" alt="Sahi Samay on five phones, in Marathi, Gujarati, Hindi, Tamil and Urdu">

<div align="center">

<table>
<tr><td align="center" width="180"><b>Onion</b><br>English</td><td align="center" width="180"><b>प्याज़</b><br>Hindi</td><td align="center" width="180"><b>कांदा</b><br>Marathi</td><td align="center" width="180"><b>ડુંગળી</b><br>Gujarati</td></tr>
<tr><td align="center" width="180"><b>ਪਿਆਜ਼</b><br>Punjabi</td><td align="center" width="180"><b>পেঁয়াজ</b><br>Bengali</td><td align="center" width="180"><b>வெங்காயம்</b><br>Tamil</td><td align="center" width="180"><b>ఉల్లిపాయ</b><br>Telugu</td></tr>
<tr><td align="center" width="180"><b>ಈರುಳ್ಳಿ</b><br>Kannada</td><td align="center" width="180"><b>ഉള്ളി</b><br>Malayalam</td><td align="center" width="180"><b>ପିଆଜ</b><br>Odia</td><td align="center" width="180"><b>পিঁয়াজ</b><br>Assamese</td></tr>
<tr><td align="center" width="180"><b>پیاز</b><br>Urdu</td><td align="center" width="180"><b>प्याज</b><br>Nepali</td><td align="center" width="180"><b>कांदो</b><br>Konkani</td><td align="center" width="180"><b>पियाज</b><br>Maithili</td></tr>
</table>

</div>

The answer can also be read aloud, on devices that have a voice for that language.

## What else is inside

<img src="docs/parat.gif" width="100%" alt="Scrolling through Sahi Samay: an onion in the soil opens layer by layer, a heap of onions spoils month by month, and an onion store is rebuilt so air can pass through">

- **An onion you scroll open**, layer by layer, to see where the money goes
- **A store you can fix**: raise the floor, open the sides, shade the roof, lower the heap
- **A keypad phone demo**, for farmers without a smartphone (the real call service is planned, not built)
- **A dashboard** on the first screen, and a Menu button everywhere else, to jump straight to any part
- **Selling**: the check becomes a WhatsApp message for a buyer or farmer group, beside the real routes into e-NAM, BigBasket, Blinkit and ONDC
- **An [admin portal](https://aadityambk-del.github.io/somaiya-agriculture-proto/admin.html)** for farmer groups: read farmers' messages, see which heaps to sell first, and make one offer for a buyer. Try it with sample farmers
- **Private by design**: nothing the farmer enters leaves the phone until they send it. The portal encrypts farmers' details on the group's own computer

Sahi Samay is not a partner of these companies. Blinkit needs a registered business, so farmers reach it through their group

## Four crops

Choose onion, potato, garlic or apple on the first screen. Everything follows: the opening animation, the 20 to check, the market prices, the heap, the selling message and the words in all 16 languages.

<!-- crops:start -->
| For stock worth ₹100 today | Past decisions | Always wait | Follow Sahi Samay | Worst tenth, always wait | Worst tenth, Sahi Samay |
|---|:---:|:---:|:---:|:---:|:---:|
| Potato, 5 markets | 462 | ₹95 | **₹101** | ₹73 | **₹93** |
| Garlic, 4 markets | 745 | ₹92 | **₹99** | ₹63 | **₹100** |
| Apple, 4 markets | 129 | ₹73 | **₹100** | ₹63 | **₹100** |
<!-- crops:end -->

Losses are for stock kept **without a cold store**, each from one published trial. Tomato and banana are left out on purpose: they spoil in days, and official prices are monthly, so the data cannot answer "sell or wait" honestly.

## The maths

The whole decision is one small file, [`src/calc.js`](src/calc.js).

<img src="docs/maths.svg" width="100%" alt="The bad onions out of 20 and an ICAR storage trial give how fast the heap spoils. With drying, that gives the share left on the chosen day. With today's price, that gives the price to beat, which leads to Waiting can pay, Too close to say, or Sell today">

> price to beat = today's price ÷ share of today's good weight still left

**The price to beat, when onions sell at ₹1,200 a quintal today** and have been stored two months:

| Bad out of 20 | Wait 30 days | Wait 60 days | Wait 90 days |
|:---:|:---:|:---:|:---:|
| 0 | ₹1,270 | ₹1,350 | ₹1,430 |
| 2 | ₹1,320 | ₹1,450 | ₹1,590 |
| 5 | ₹1,400 | ₹1,640 | ₹1,910 |
| 8 | ₹1,500 | ₹1,870 | ₹2,340 |

**What it leaves out:** rent, labour, interest and lower prices for poorer onions, and the way rot speeds up in the monsoon. All of these make waiting look better than it is. Sahi Samay gives an estimate, and it needs field testing before farmers rely on it.

## Run it

Open the [live site](https://aadityambk-del.github.io/somaiya-agriculture-proto/), or download the repository and open `site/index.html`. It needs no server and no installation.

To change it and rebuild:

```bash
npm install
npm run build
npm test
node test-ui.mjs && node test-admin.mjs && node test-crops-ui.mjs   # need Google Chrome
npm run prices     # fetches this year's official prices and repeats the tests
npm run deploy     # after committing: updates the live site
```

| Folder | What is in it |
|---|---|
| [`site/`](site) | The finished website |
| [`src/`](src) | Source code, the calculation, and every line in 16 languages |
| [`data/`](data) | Official monthly prices, the replay of past seasons and the simulation |
| [`render/`](render) | The 3D scenes behind the onions, soil, grass and store |

Built with [React](https://react.dev), plus [Three.js](https://threejs.org) for the onion. The pictures are 3D renders made for this project, not photographs.

## Sources

1. ICAR, [Multi-module onion storage system](https://icar.org.in/en/multi-module-onion-storage-system-breakthrough-research-boon-onion-growers): the storage trial behind the starting estimate
2. ICAR, [Onion cold storage: potential to stabilize price fluctuation](https://icar.org.in/en/node/4701)
3. Khapte and others, Indian Horticulture, 2023, [An innovative onion storage structure](https://epubs.icar.org.in/index.php/IndHort/article/download/126543/51056/472746)
4. National Horticulture Board, [Onion: post harvest technology](https://www.nhb.gov.in/pdf/vegetable/onion/oni009.pdf): the basis for the store fixes
5. Directorate of Marketing and Inspection, [Agmarknet](https://agmarknet.gov.in/): monthly wholesale onion prices by market
6. Saurav Singla, [Lasalgaon Onion Data](https://data.mendeley.com/datasets/9dn4g8m97m), from NHRDF records, CC BY 4.0: used to check the method on older years
7. Joshi and others, 2025, [Economic evaluation of onion storage structures](https://www.doi.org/10.33545/26180723.2025.v8.i5b.1865): storage losses and costs in Western Maharashtra
8. Mishra and others, 2023, [Storage behaviour of 25 potato varieties](https://doi.org/10.23910/1.2023.3267a): potato losses over 90 days
9. ICAR, [Garlic in low-cost ventilated structures](https://www.icar.org.in/hi/node/4754), KVK Anta-Baran, Rajasthan: garlic losses over 200 days
10. Sharma and Singh, 2010, Indian Journal of Horticulture 67(1), 94 to 101: apple losses over 40 days at room temperature
11. Bandana, Kumar and Singh, ICAR-CPRI, Indian Farming 74(05), 2024: how high to heap potatoes

Fonts: [Anek](https://github.com/EkType/Anek) and others, under the [SIL Open Font License](site/fonts/OFL.txt).

<div align="center">
<br>

**Sahi Samay** (सही समय) means "the right time" in Hindi and Marathi.

</div>
