<div align="center">

# Parat · परत

### Sell today, or wait?

Twenty onions can tell a farmer which choice leaves more money.

<img src="docs/parat.gif" width="100%" alt="Scrolling through Parat: an onion in the soil opens layer by layer, a heap of onions spoils month by month, and an onion store is rebuilt so air can pass through">

**[See how it works](#how-it-works)** &nbsp;&nbsp; **[Run it](#run-it)** &nbsp;&nbsp; **[The maths](#the-maths)** &nbsp;&nbsp; **[Sources](#sources)**

Agri-Tech Hackathon 2027 prototype

</div>

## The problem

A farmer stores onions in April or May and waits for a better price. Out of sight, the heap dries, rots and sprouts.

In one ICAR trial, an ordinary store lost **51.76% of its stock in six months** to drying, rot and sprouting [[1]](#sources). So the price can go up and the farmer can still earn less.

No average can tell one farmer about one heap. Their own onions can.

## How it works

<img src="docs/check.jpg" width="100%" alt="The onion check: a crate of 20 onions with 3 marked bad, beside a yellow paper slip that says Too close to say and compares ₹51,000 today with ₹50,512 after 43 days">

1. **Take out 20 onions** from the top, middle and bottom of the heap, and tap the bad ones.
2. **Drag the onion** to the day and price you expect.
3. **Read the slip.** Its paper changes colour with the answer, and the longer row of onions means more money.

| Paper | Answer | Meaning |
|:---:|---|---|
| 🟩 | **Waiting can pay** | The expected price beats the likely losses |
| 🟨 | **Too close to say** | 20 onions are not enough to be sure, so check 20 more |
| 🟥 | **Sell today** | The losses would eat the gain |

Parat never predicts the market. It gives the farmer **the price to beat**, and the farmer decides whether the market will reach it.

## Tap your word for onion

The first screen shows the word "onion" in 16 languages. Tap yours and the whole site changes to it.

<img src="docs/phones.jpg" width="100%" alt="Parat on five phones, in Marathi, Gujarati, Hindi, Tamil and Urdu">

<div align="center">

| | | | |
|:---:|:---:|:---:|:---:|
| **Onion**<br>English | **प्याज़**<br>Hindi | **कांदा**<br>Marathi | **ડુંગળી**<br>Gujarati |
| **ਪਿਆਜ਼**<br>Punjabi | **পেঁয়াজ**<br>Bengali | **வெங்காயம்**<br>Tamil | **ఉల్లిపాయ**<br>Telugu |
| **ಈರುಳ್ಳಿ**<br>Kannada | **ഉള്ളി**<br>Malayalam | **ପିଆଜ**<br>Odia | **পিঁয়াজ**<br>Assamese |
| **پیاز**<br>Urdu | **प्याज**<br>Nepali | **कांदो**<br>Konkani | **पियाज**<br>Maithili |

</div>

The answer can also be read aloud, on devices that have a voice for that language.

## What else is inside

- **An onion you scroll open**, layer by layer, to see where the money goes
- **A store you can fix**: raise the floor, open the sides, shade the roof, lower the heap
- **A keypad phone demo**, for farmers without a smartphone (the real call service is planned, not built)
- **Private by design**: nothing the farmer enters leaves the phone

## The maths

The whole decision is one small file, [`src/calc.js`](src/calc.js).

```mermaid
flowchart LR
  A[20 onions<br>how many are bad?] --> C
  B[ICAR storage trial<br>starting estimate] --> C
  C[How fast this<br>heap is spoiling] --> D
  E[Weight lost<br>to drying] --> D
  D[Share left on<br>the chosen day] --> F
  G[Today's price] --> F
  F{Price to beat}
  F --> H[Waiting can pay]
  F --> I[Too close to say]
  F --> J[Sell today]
  classDef in fill:#F9EDF3,stroke:#A3245F,color:#3A1428
  classDef green fill:#D9EDC8,stroke:#2F7A34,color:#3A1428
  classDef yellow fill:#FFEFB8,stroke:#C28A17,color:#3A1428
  classDef pink fill:#FBD5E1,stroke:#A3245F,color:#3A1428
  class A,B,C,D,E,F,G in
  class H green
  class I yellow
  class J pink
```

> price to beat = today's price ÷ share of today's good weight still left

**The price to beat, when onions sell at ₹1,200 a quintal today** and have been stored two months:

| Bad out of 20 | Wait 30 days | Wait 60 days | Wait 90 days |
|:---:|:---:|:---:|:---:|
| 0 | ₹1,270 | ₹1,350 | ₹1,430 |
| 2 | ₹1,320 | ₹1,450 | ₹1,590 |
| 5 | ₹1,400 | ₹1,640 | ₹1,910 |
| 8 | ₹1,500 | ₹1,870 | ₹2,340 |

**What it leaves out:** rent, labour, interest and lower prices for poorer onions, and the way rot speeds up in the monsoon. All of these make waiting look better than it is. Parat gives an estimate, and it needs field testing before farmers rely on it.

## Run it

Download the repository and open `site/index.html`. It needs no server and no installation.

To change it and rebuild:

```bash
npm install
npm run build
npm test
node test-ui.mjs   # needs Google Chrome
```

| Folder | What is in it |
|---|---|
| [`site/`](site) | The finished website |
| [`src/`](src) | Source code, the calculation, and every line in 16 languages |
| [`render/`](render) | The 3D scenes behind the onions, soil, grass and store |

Built with plain HTML, CSS and JavaScript, plus [Three.js](https://threejs.org) for the onion. The pictures are 3D renders made for this project, not photographs.

## Sources

1. ICAR, [Multi-module onion storage system](https://icar.org.in/en/multi-module-onion-storage-system-breakthrough-research-boon-onion-growers): the storage trial behind the starting estimate
2. ICAR, [Onion cold storage: potential to stabilize price fluctuation](https://icar.org.in/en/node/4701)
3. Khapte and others, Indian Horticulture, 2023, [An innovative onion storage structure](https://epubs.icar.org.in/index.php/IndHort/article/download/126543/51056/472746)
4. National Horticulture Board, [Onion: post harvest technology](https://www.nhb.gov.in/pdf/vegetable/onion/oni009.pdf): the basis for the store fixes

Fonts: [Anek](https://github.com/EkType/Anek) and others, under the [SIL Open Font License](site/fonts/OFL.txt).

<div align="center">
<br>

**Parat** means "layer" in Hindi and Marathi. In Marathi it also means "back again".

</div>
