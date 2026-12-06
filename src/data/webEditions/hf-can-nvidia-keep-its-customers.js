// Web edition of HF Newsletter (28), 5 December 2026: "Jensen is back, but can Nvidia keep its customers?"
// Published as text with the newsletter's three figures (Max, 6 Dec 2026). Web only extras
// (takeaways, FAQ, glossary, key figures, hero image) are kept under held_* and not rendered. Corrections against the PDF are listed in `corrections` so the
// PDF can be brought in line.
// Rules: no dashes as punctuation in prose; every figure traces to the PDF or to `sources`.

import prices from "./hf-28-prices.js";

const id = "hf-can-nvidia-keep-its-customers";
const base = "/newsletters/web/hf-28";

export default {
  id,
  library: "newsletters",

  // Stands in for the Drive entry until "2026-12 Can Nvidia Keep Its Customers.pdf" is in
  // Department Publishing/Hedge Funds/Newsletters (the sync derives the same id from that name).
  publication: {
    title: "Can Nvidia Keep Its Customers?",
    department: "hf",
    topic: "Nvidia and custom AI chips",
    date: "December 2026",
    description: "Nvidia lost its CEO and over 40% of its market value, reinstated him, and now faces a deeper governance and competitive test with its biggest customers.",
    pdfPath: null,
    downloadPath: null,
    pageCount: 8,
    issue: null,
  },

  // Rendered to look like the PDF (Max, 6 Dec 2026): cover, page header band, two justified
  // columns, the PDF's own figures and the authors grid. See components/web-edition/PdfEdition.jsx.
  layout: "pdf",
  // Each block carries the PDF page it sits on (cover = 1, authors = 8), so the web page breaks
  // into the same pages as the PDF.
  authorsPage: 8,
  cover: {
    // Nvidia's original press photo (newsroom media assets, "NVIDIA Voyager"), 3240x2160. The deck
    // carried a cropped, upscaled copy of the same shot, which looked soft on large screens.
    src: `${base}/nvidia-headquarters-santa-clara-3240.webp`,
    srcSet: [1280, 1920, 2560, 3240].map((w) => `${base}/nvidia-headquarters-santa-clara-${w}.webp ${w}w`).join(", "),
    sizes: "100vw",
    width: 3240,
    height: 2160,
    alt: "Nvidia headquarters in Santa Clara at dusk, with the Nvidia sign in front of the Voyager building",
    credit: "Photo: NVIDIA",
    tag: "Hedge Funds",
    footer: "Newsletter (28) | 05.12.2026",
  },
  issueLabel: "Newsletter (28)",
  headline: "Jensen is back, but can Nvidia keep its customers?",
  dek: "Nvidia lost its chief executive and more than 40% of its market value, brought him back, and now confronts a harder question: its biggest buyers are building their own chips.",
  datePublished: "2026-12-05",
  dateModified: "2026-12-06",
  displayDate: "5 December 2026",
  dataAsOf: "Market data to the 4 December 2026 close",
  readingMinutes: 10,
  held_heroImage: {
    src: `${base}/gpu-package.webp`,
    width: 1600,
    height: 1000,
    alt: "Exploded 3D illustration of an AI accelerator package: compute dies, high bandwidth memory stacks, interposer and substrate",
  },

  seo: {
    title: "Can Nvidia Keep Its Customers? GPUs vs Custom AI Chips | AIS",
    description: "Nvidia lost Jensen Huang and 42% of its value, then got him back. We examine Google TPUs, Trainium and Maia, and what $138.81 implies for 2030.",
    ogImage: `${base}/og.jpg`,
    ogImageAlt: "Nvidia headquarters in Santa Clara at dusk with the headline Can Nvidia keep its customers?",
    keywords: ["Nvidia", "Jensen Huang", "custom AI chips", "Google TPU", "AWS Trainium", "Microsoft Maia", "Meta MTIA", "GPU vs TPU", "Nvidia valuation", "AI inference cost", "hedge funds"],
    section: "Hedge Funds",
  },

  // Entities for structured data (Wikipedia URLs as sameAs).
  about: [
    { type: "Organization", name: "Nvidia", sameAs: "https://en.wikipedia.org/wiki/Nvidia" },
    { type: "Thing", name: "Application-specific integrated circuit", sameAs: "https://en.wikipedia.org/wiki/Application-specific_integrated_circuit" },
    { type: "Thing", name: "Tensor Processing Unit", sameAs: "https://en.wikipedia.org/wiki/Tensor_Processing_Unit" },
  ],
  mentions: [
    { type: "Person", name: "Jensen Huang", sameAs: "https://en.wikipedia.org/wiki/Jensen_Huang" },
    { type: "Organization", name: "Google", sameAs: "https://en.wikipedia.org/wiki/Google" },
    { type: "Organization", name: "Amazon Web Services", sameAs: "https://en.wikipedia.org/wiki/Amazon_Web_Services" },
    { type: "Organization", name: "Microsoft", sameAs: "https://en.wikipedia.org/wiki/Microsoft" },
    { type: "Organization", name: "Meta Platforms", sameAs: "https://en.wikipedia.org/wiki/Meta_Platforms" },
    { type: "Organization", name: "Broadcom", sameAs: "https://en.wikipedia.org/wiki/Broadcom" },
    { type: "Organization", name: "Marvell Technology", sameAs: "https://en.wikipedia.org/wiki/Marvell_Technology" },
    { type: "Organization", name: "AMD", sameAs: "https://en.wikipedia.org/wiki/AMD" },
    { type: "Organization", name: "Oracle", sameAs: "https://en.wikipedia.org/wiki/Oracle_Corporation" },
    { type: "Thing", name: "CUDA", sameAs: "https://en.wikipedia.org/wiki/CUDA" },
  ],

  held_keyFigures: [
    { value: "-42%", label: "Nvidia from its 6 October record to the 4 December close", source: "nasdaq" },
    { value: "$115.8bn", label: "Record Q3 FY27 revenue, up 103% year on year", source: "nvidia-q3" },
    { value: "36%", label: "Revenue from Nvidia's three largest direct customers", source: "nvidia-q3" },
    { value: "28%", label: "Share of our base case 2030 market the price needs at 20x", source: "ais-model" },
  ],

  // Web only extras, held back for now (Max, 6 Dec 2026: publish as text only). Not rendered.
  held_takeaways: [
    "Between its 6 October peak of $239.24 and 4 December ($138.81), Nvidia fell 42% through a chip sell-off, Jensen Huang's 12 November resignation and a reported SEC probe; his return on 23 November reversed only part of the drop.",
    "The operating business remains a cash machine: Q3 FY27 revenue hit $115.8bn (+103% year on year) at a 74.8% gross margin, with 93% from data centers.",
    "Customer concentration is the structural vulnerability. Three direct buyers supplied 36% of revenue, and every major hyperscaler now designs its own silicon, with Google taking TPUs outside its own cloud for the first time (Oracle OCI from 2027, plus Anthropic's multigigawatt deal).",
    "Inference is the real margin pressure point: on SemiAnalysis's InferenceX benchmark, Google's Ironwood TPU modelled at $0.181 per million tokens against $0.222 on Nvidia's B200.",
    "At $138.81 the market is already pricing in severe damage: Nvidia needs only 28% of our $1.15tn base case 2030 market at a 20x exit multiple (or 45% at 12x), leaving only our bear case below what the stock implies.",
  ],

  // Text of the PDF (5 December 2026), with the factual corrections listed in `corrections`.
  sections: [
    {
      "id": "introduction",
      "nav": "Introduction",
      "title": "(1) Introduction",
      "blocks": [
        {
          "page": 2,
          "type": "p",
          "text": "In today’s newsletter, we cover how Nvidia lost its chief executive and over 40% of its market value, reinstated him, and now faces a deeper governance and competitive test with its biggest customers."
        },
        {
          "page": 2,
          "type": "p",
          "text": "Since early October, Nvidia’s share price had been sliding as investors grew concerned that hyperscalers were overspending on AI infrastructure. On 12 November 2026, Nvidia announced the immediate resignation of CEO Jensen Huang from his roles as CEO, president, and board member. The exit followed reports of extramarital affairs, including with Alice Huang, a former executive at Megaspeed whom US officials, according to The New York Times, suspected of being a Chinese intelligence asset (assessments within the US government differ). Five days later, Nvidia posted record quarterly revenue of $115.8bn, yet the stock kept falling, underscoring how closely investors tie Nvidia’s outlook to Huang. The board unanimously reinstated Huang on 22-23 November, sparking a sharp rally, but scrutiny soon returned: after closed-door House testimony on 1 December and a public Senate hearing on 3 December, Nvidia delayed its Q3 10-Q filing on 4 December and disclosed material weaknesses in internal financial-reporting controls alongside an open board probe."
        },
        {
          "page": 2,
          "type": "p",
          "text": "The underlying business is still extraordinarily profitable, yet it depends on a small group of customers building their own chips. In this issue, we examine how Nvidia makes its money, how far its customers’ custom-silicon efforts have come, how the market and hedge funds reacted over the past two months, and three 2030 scenarios for Nvidia. The key question is whether this episode is a governance overhang, or the catalyst that accelerates customers’ shift to their own chips."
        }
      ]
    },
    {
      "id": "franchise",
      "nav": "The Franchise",
      "title": "(2) The Franchise",
      "blocks": [
        {
          "page": 2,
          "type": "p",
          "text": "Nvidia has transformed its business from supplying gaming chips to supplying the computing infrastructure for the AI boom. Its portfolio spans graphics processing units (GPUs), networking equipment, and integrated data center systems used to train and run AI models. In Q3 FY27, Nvidia generated $115.8bn in revenue, up 103% year-on-year to a new record. Accounting for 93% of total revenue, its Data Center business alone generated $107.6bn, up 110% year-on-year."
        },
        {
          "page": 2,
          "type": "p",
          "text": "Equally impressive are Nvidia’s profitability figures. Its Q3 FY27 gross margin reached 74.8%, meaning it retained nearly three-quarters of revenue after direct production costs, up from 73.4% a year earlier on a higher mix of Blackwell Ultra systems. Strong AI compute demand, its integrated hardware and software stack, and the rollout of its next-generation Vera Rubin platform (which reached general availability on AWS on 1 December) continue to support its pricing power."
        },
        {
          "page": 2,
          "type": "p",
          "text": "Yet this success comes with high customer concentration. In Q3 FY27, three direct customers represented 14%, 11%, and 11% of total revenue. Although Nvidia does not disclose their names, hyperscalers such as Microsoft, Google, Amazon, and Meta are the primary buyers of AI infrastructure, and every one of them is developing its own custom chips."
        },
        {
          "page": 3,
          "type": "p",
          "text": "Nvidia’s strongest competitive moat is its CUDA software ecosystem, which provides tools and libraries for its GPUs to developers. Switching to alternative chips requires major software adjustments, testing, and engineering resources, creating a lock-in effect that makes lower hardware prices insufficient on their own."
        },
        {
          "page": 3,
          "type": "p",
          "text": "This creates a paradox: Nvidia’s largest customers are financing its exceptional growth while simultaneously developing their own chips. The central question is whether Nvidia’s hardware and software lead will hold as custom alternatives mature."
        }
      ]
    },
    {
      "id": "challengers",
      "nav": "The Challengers",
      "title": "(3) The Challengers",
      "blocks": [
        {
          "page": 3,
          "type": "p",
          "text": "Looking at the unit economics of building an AI data center, it is logical for Nvidia’s hyperscaler customers to design their own ASICs (Application-Specific Integrated Circuits: custom chips built specifically for AI workloads, unlike general-purpose GPUs) and stop financing Nvidia’s margins. In the current market, 60% of all datacenter CapEx goes to Nvidia, which in turn converts 45% of all datacenter CapEx into gross profit."
        },
        {
          "page": 3,
          "type": "p",
          "text": "Unlike a GPU, which is a general-purpose chip handling graphics, simulation, and broader compute, Google’s Tensor Processing Unit (TPU) is a custom ASIC designed purely for the matrix math inside AI models. Google is furthest ahead in custom silicon, having rented TPUs inside its own cloud since early 2018 and now moving to sell them externally. Its eighth-generation TPUs, the 8t (for training large language models) and 8i (for inference, the active serving of AI models), were announced in April 2026 and joined on 9 November by specialized variants for confidential workloads (8tx) and long-context inference (8i Max). On 2 December, Google also rolled out Gemini 4 Live and Live Translate on its in-house stack, underscoring its ability to ship low-latency flagship models without relying solely on Nvidia hardware."
        },
        {
          "page": 3,
          "type": "p",
          "text": "Because custom chips operated mostly inside Google’s own cloud for years, analysts have been quick to dismiss the threat to Nvidia’s compute lead. Bank of America analyst Vivek Arya, for example, has noted that Google has built TPUs for over a decade while Nvidia’s GPU business still scaled exponentially. That argument is harder to sustain now that TPUs are leaving Google Cloud: in October 2026, Oracle became the first rival cloud provider to agree to offer Google TPUs via Oracle Cloud Infrastructure (OCI) from 2027. External AI labs are committing too. Anthropic has used Google TPUs since at least 2023, expanded that partnership into a multigigawatt 2027 deal with Google and Broadcom, and expects $125-150bn in additional TPU procurement costs for 2028-31. Driven by this external demand, Morgan Stanley estimates that selling TPU systems to outside customers could bring Google $108bn of TPU-related revenue in 2028. In October 2026, Google also open-sourced TorchTPU (a native PyTorch backend for TPUs), lowering the switching cost for developers moving off Nvidia."
        },
        {
          "page": 4,
          "type": "p",
          "text": "Other hyperscalers are pursuing the same dual-track strategy, generally using Broadcom and Marvell as co-design partners. Amazon’s 1 December launch of Ergo, its open-weight reasoning model, illustrates the split: Amazon pretrained Ergo on AWS GPU clusters, post-trained it on a mix including Trainium, and serves the standard model on Trainium3 ($1 per million input tokens and $3 per million output tokens, with up to 2,200 output tokens per second on its Trainium3SR preview). At the same event, AWS said Trainium4 is on track for H2 2027 with upgraded specifications (10x compute and 5x memory bandwidth versus Trainium3), while making Nvidia’s Vera Rubin NVL72 systems generally available the same day. Microsoft runs significant Copilot inference on Maia 200 ahead of Maia 300 in 2027, and Meta is co-designing MTIA 450 and 500 with Broadcom. Co-design suppliers are already seeing the volume: Broadcom’s AI chip revenue jumped 221% year-on-year to $16.7bn in its fiscal Q3 2026 (quarter ended 2 August; Q4 FY26 results due 9 December), and on 1 December Marvell posted $3.16bn in Q3 FY27 revenue (+52% year-on-year), with Data Center up 75% to 84% of sales. Longer-dated US manufacturing ambitions, such as Tesla and SpaceX’s Texas Terafab campus, remain years from confirmed wafer volume, and Tesla’s own AI5 chip has slipped to mid-2027."
        },
        {
          "page": 4,
          "type": "p",
          "text": "Inference is where Nvidia is most exposed, as workloads are predictable and buyers care most about cost per token. On SemiAnalysis’s InferenceX benchmark (running Qwen3.5-397B at 100 output tokens per second per user), Google’s Ironwood TPU modeled $0.181 per million total tokens versus $0.222 on Nvidia’s B200 and $0.276 on B300, though Nvidia still leads on raw throughput and at some latency points. Nvidia had already moved on inference in December 2025, signing a $17bn licensing deal with Groq, a startup focused on low-latency inference. Headline share still looks strong: Epoch AI estimates Nvidia’s compute additions more than doubled (+109% year-on-year) in Q2 2026 to hold 62.5%, even as Google rose from 13.7% to 25.4% over two years. Because custom chips take 1.5 to 3 years from design to gigawatt-scale deployment, today’s figures reflect 2023-24 decisions; the real test arrives with the 2027-28 ramp of external TPUs, Trainium4, Maia 300, and MTIA."
        },
        {
          "page": 4,
          "type": "p",
          "text": "China remains far behind in deployed capacity, with politically restricted Huawei and Cambricon at just 3.4% of tracked compute additions today, yet its design pipeline is expanding rapidly. At ISSCC, the premier global chip-design conference, China accounted for 96 accepted papers in 2026, nearly double the US, and has 124 of the 274 papers in the 2027 programme against 54 for the whole Americas. Closing the manufacturing gap may take years, but hyperscaler ASICs scaling from 2027 alongside a growing Chinese design base put steady pressure on Nvidia’s pricing power and gross margins."
        }
      ]
    },
    {
      "id": "shock",
      "nav": "The Shock and the Positioning",
      "title": "(4) The Shock and the Positioning",
      "blocks": [
        {
          "page": 4,
          "type": "p",
          "text": "On 6 October 2026, Nvidia closed at an all-time high of $239.24 a share. About six and a half weeks later, it had lost nearly half its value in a three-step sell-off: a post-midterm semiconductor pullback (-9.3% on 5 November), a governance crisis (board probe on 8 November; Huang’s resignation on 12 November), and reports of an SEC accounting probe on 20 November that sent the stock down 14% to $125.53 despite record Q3 results on 17 November, erasing roughly $2.7tn in market value."
        },
        {
          "page": 5,
          "type": "figure",
          "n": 1,
          "src": "/newsletters/web/hf-28/nvidia-share-price-vs-broadcom-amd-chip-etf-2026.webp",
          "width": 1440,
          "height": 780,
          "caption": "Figure 1: Nvidia fell further than its rivals and lost ground again after Huang’s return",
          "source": "Source: Nasdaq daily closes (6 October to 4 December 2026), own calculations. Rebased to 100 at the 6 October record close.",
          "alt": "Line chart of Nvidia, Broadcom, AMD and the SMH chip ETF rebased to 100 on 6 October 2026. By 4 December Nvidia stands at 58 (42% below its peak), against Broadcom 84, the chip ETF 70 and AMD 69. Annotations mark Huang's resignation on 12 November, the reported SEC probe on 20 November (47.5% below peak) and his reinstatement on 23 November (+31.5% in one day)."
        },
        {
          "page": 5,
          "type": "p",
          "text": "The rebound proved fragile. On 22-23 November, Nvidia’s board unanimously reinstated Huang, lifting the stock 31.5% in one day to $165.05 (its biggest gain since 2003). By 4 December, however, shares fell another 15.9% to $138.81 (roughly $3.34tn market cap, 42% below peak) as scrutiny widened (Figure 1). Huang gave closed-door House testimony on 1 December (transcript released 4 December, noting chip-diversion reports and limited recall of Megaspeed diligence) and testified to Senate Banking on 3 December. After the 4 December close, Nvidia filed Form NT 10-Q delaying its Q3 filing (~9 December), disclosing material internal-control weaknesses and an open board and export-control probe."
        },
        {
          "page": 5,
          "type": "p",
          "text": "Multiples captured that Nvidia-specific discount. Forward P/E divides share price by consensus next-twelve-month earnings. From nearly 20x at its October peak (versus Broadcom at 24x; Figure 2), Nvidia compressed to 10.4x on 20 November while Broadcom held 19.4x and the S&P 500 traded at 18.3x; on 4 December, Nvidia sits at 11.5x versus Broadcom’s 20.3x."
        },
        {
          "page": 5,
          "type": "p",
          "text": "Hedge funds entered the shock split. In Q3 13F filings (as of 30 September), Renaissance Technologies had exited almost its entire stake and Bridgewater cut 30%, whereas Tiger Global and Coatue added and Third Point opened a new position. Across the market, short sellers made roughly $13.7bn in aggregate mark-to-market gains over the final seven days of the sell-off before losing around $12bn on Huang’s return."
        },
        {
          "page": 6,
          "type": "figure",
          "n": 2,
          "src": "/newsletters/web/hf-28/nvidia-forward-pe-vs-broadcom-amd-2026.webp",
          "width": 1440,
          "height": 700,
          "caption": "Figure 2: Nvidia dropped from near Broadcom’s multiple to barely half of it",
          "source": "Source: Nasdaq daily closes through 4 December 2026; Nasdaq consensus EPS as of 13 November (via FourWeekMBA); FactSet for the S&P 500; own calculations. Earnings held fixed, so only the price moves.",
          "alt": "Bar chart of forward P/E at the 6 October record close, the 20 November trough and the 4 December close: Nvidia 19.8x, 10.4x and 11.5x; Broadcom 24.0x, 19.4x and 20.3x; AMD 48.5x, 31.7x and 33.7x; a dashed line marks the S&P 500 at 18.3x."
        }
      ]
    },
    {
      "id": "outlook",
      "nav": "Five-Year Outlook",
      "title": "(5) Five-Year Outlook",
      "blocks": [
        {
          "page": 6,
          "type": "p",
          "text": "For an outlook beyond the recent sell-off, we built three 2030 scenarios based on the size of the AI chip market and Nvidia’s revenue share of it (Figure 3). Excluding networking and other segments, Nvidia’s AI accelerator sales are tracking roughly $314bn this year. At an estimated 80% revenue share (79% in Goldman Sachs’s 2026 forecast, distinct from Epoch AI’s 62.5% compute-addition share in Section 3), that implies an AI chip market of around $390bn today."
        },
        {
          "page": 6,
          "type": "p",
          "text": "In the bear case, the market reaches $800bn by 2030, based on TechInsights’ January forecast. Because 2026 sales have already outpaced its near-term trajectory, we treat it as a stress test: if custom chips and AMD take 55% of the market, Nvidia’s 45% share yields $360bn in chip revenue, 34% below what Nvidia’s 75% growth outlook implies for next year. In the base case, the market grows roughly 30% a year to $1.15tn, with Nvidia holding a 60% revenue share (between Goldman Sachs’s 54% forecast for 2028 and the low end of Bloomberg Intelligence’s 70-75% range). The bull case uses AMD’s $1.5tn market forecast with Nvidia keeping 70% share ($1.05tn). Because custom silicon can cap pricing even where Nvidia holds share, we assume gross margins decline from 74.8% today to 60%, 68%, and 73%."
        },
        {
          "page": 6,
          "type": "p",
          "text": "At the 4 December close of $138.81, the stock prices in steeper damage than our base case. Using a 12% discount rate (5.08% 10-year US Treasury yield as of 3 December plus Damodaran’s 4.41% equity risk premium times a 1.52 semiconductor beta), including 2027-30 shareholder cash flows, and applying Nvidia’s October peak multiple of 20x to 2030 earnings, Nvidia would need only about 28% of the base-case market (just 4% total chip-sales growth over four years) to justify $138.81. Even at a compressed 12x exit multiple, it would need roughly 45% of the base-case market (about $520bn), still well below our 60% base case and above the $360bn of our bear case."
        },
        {
          "page": 7,
          "type": "figure",
          "n": 3,
          "src": "/newsletters/web/hf-28/nvidia-2030-ai-chip-revenue-scenarios.webp",
          "width": 1456,
          "height": 832,
          "caption": "Figure 3: Only the bear case falls short of what the 4 December share price requires",
          "source": "Source: Nvidia filings (incl. 4 Dec Form NT 10-Q); TechInsights; Bloomberg Intelligence; AMD; IDC; Goldman Sachs Research; FRED; NYU Stern (Damodaran); Nasdaq; AIS estimates.",
          "alt": "Bar chart of Nvidia AI chip revenue by scenario in US$ bn: FY26E about 314 and FY27E about 550 in each case, then 2030 revenue of 360 (bear), 690 (base) and 1,050 (bull) against the revenue needed to justify $138.81 of 715, 326 and 240."
        },
        {
          "page": 7,
          "type": "p",
          "text": "Goldman Sachs’s November model points the same way: at $138.81, Nvidia trades at 7.7x its 2027 EPS forecast ($18.00) and 9.8x its zero-growth 2028 bear case ($14.12). Even if custom silicon costs Nvidia 20 points of share and seven points of margin, today’s price implies heavier customer defection or a lasting legal, control, and governance discount."
        },
        {
          "page": 7,
          "type": "p",
          "text": "Four signposts will determine which scenario plays out. First, 2027 capex plans from hyperscalers and neoclouds (such as CoreWeave, Nebius, and Crusoe), due early next year. Second, real custom-chip volumes: Broadcom’s AI revenue (Q4 FY26 due 9 December), Marvell’s Data Center growth, and external TPU and Trainium3/4 adoption. Third, Nvidia’s gross margin (guided to bottom at 71-72% in Q4 and recover to 72-73% next year). Fourth, the delayed Q3 10-Q and outcome of the board, export-control, and regulatory probes."
        }
      ]
    },
    {
      "id": "conclusion",
      "nav": "Conclusion",
      "title": "(6) Conclusion",
      "blocks": [
        {
          "page": 7,
          "type": "p",
          "text": "Will Nvidia retain its biggest customers? Mostly yes, especially in frontier training, as AWS’s dual rollout of Vera Rubin alongside Trainium3/4 shows. The harder question is defending its 75% gross margin as inference shifts to custom silicon. Our bear case (45% of $800bn) leaves $360bn in chip sales at a 60% margin; our base case puts Nvidia at 60% of $1.15tn ($690bn, 68% margin) and bull at 70% of $1.5tn ($1.05tn, 73%). At $138.81, the market implies just 28% base-case share at 20x (45% at 12x), leaving only our bear case below what the stock prices in. November’s CEO shock has widened into an active controls and compliance overhang; over the next two years, margins against external TPUs, H2 2027 Trainium4, Maia 300, and MTIA will show whether fundamentals crack too."
        }
      ]
    }
  ],

  timeline: {
    events: [
      { date: "2026-10-06", label: "Record close", text: "Nvidia closes at an all-time high of $239.24." },
      { date: "2026-11-05", label: "Sector pullback", text: "Post-midterm semiconductor sell-off; Nvidia falls 9.3%." },
      { date: "2026-11-08", label: "Board probe", text: "Mr Huang admits to extramarital affairs in a staff note; the board opens an independent investigation." },
      { date: "2026-11-12", label: "Huang resigns", text: "Nvidia announces his immediate resignation; CFO Colette Kress becomes interim CEO." },
      { date: "2026-11-17", label: "Record Q3", text: "Revenue hits $115.8bn (+103%); the 10-Q is not filed with the results." },
      { date: "2026-11-20", label: "SEC probe report", text: "Reports of an SEC accounting probe send the stock down 14% to $125.53, 47.5% below peak." },
      { date: "2026-11-23", label: "Huang reinstated", text: "Board votes on 22 November, announced 23 November; shares jump 31.5% to $165.05." },
      { date: "2026-12-01", label: "House testimony", text: "Closed-door testimony; transcript released on 4 December." },
      { date: "2026-12-03", label: "Senate hearing", text: "Mr Huang testifies before the Senate Banking Committee." },
      { date: "2026-12-04", label: "NT 10-Q", text: "Close of $138.81, 42% below peak; after the bell Nvidia delays its Q3 10-Q and discloses material control weaknesses." },
    ],
  },

  charts: {
    priceIndex: {
      kind: "line",
      title: "Nvidia fell further than its rivals and gave back half its rebound",
      subtitle: "Daily close, rebased to 100 at Nvidia's 6 October record",
      seriesOrder: ["NVDA", "AVGO", "AMD", "SMH"],
      labels: { NVDA: "Nvidia", AVGO: "Broadcom", AMD: "AMD", SMH: "Chip ETF (SMH)" },
      highlight: "NVDA",
      prices,
      fallbackImage: { src: `${base}/fig1.webp`, width: 1440, height: 780 },
      source: "Daily closes, 6 October to 4 December 2026 (Yahoo Finance daily history); AIS calculations.",
      sourceIds: ["S1"],
    },
    forwardPE: {
      kind: "dots",
      title: "Nvidia's multiple compressed to barely half of Broadcom's",
      subtitle: "Forward P/E (price over consensus next twelve month EPS), x",
      unit: "x",
      columns: [
        { key: "peak", label: "6 Oct record close" },
        { key: "trough", label: "20 Nov trough" },
        { key: "latest", label: "4 Dec close" },
      ],
      rows: [
        { label: "Nvidia", values: { peak: 19.8, trough: 10.4, latest: 11.5 }, highlight: true },
        { label: "Broadcom", values: { peak: 24.0, trough: 19.4, latest: 20.3 } },
        { label: "AMD", values: { peak: 48.5, trough: 31.7, latest: 33.7 } },
      ],
      reference: { label: "S&P 500, 20 Nov", value: 17.1 },
      domain: [0, 50],
      source: "Daily closes through 4 December 2026; consensus EPS as of 13 November; FactSet Earnings Insight (20 November) for the S&P 500; AIS calculations. EPS held fixed, so only the price moves.",
      sourceIds: ["S1", "S43"],
    },
    inferenceCost: {
      kind: "dots",
      title: "Google's Ironwood TPU came in cheapest per token on InferenceX",
      subtitle: "Cost per million total tokens, US$, Qwen3.5-397B at 100 output tokens per second per user",
      unit: "$",
      decimals: 3,
      columns: [{ key: "cost", label: "Cost per million tokens" }],
      rows: [
        { label: "Google Ironwood TPU", values: { cost: 0.181 }, highlight: true },
        { label: "Nvidia B200", values: { cost: 0.222 } },
        { label: "Nvidia B300", values: { cost: 0.276 } },
      ],
      domain: [0, 0.3],
      source: "SemiAnalysis InferenceX (September 2026). Nvidia still leads on raw throughput.",
      sourceIds: ["S25"],
    },
  },

  tables: {
    gpuVsAsic: {
      caption: "GPU vs custom ASIC at a glance",
      columns: ["", "Nvidia GPU", "Hyperscaler ASIC"],
      rows: [
        ["Designed by", "Nvidia, sold to every buyer", "Each hyperscaler, usually with Broadcom or Marvell"],
        ["Best at", "Any model, new architectures, fast deployment", "Stable, high-volume workloads, especially inference"],
        ["Software", "CUDA, the industry default", "In-house stacks (for Google, XLA and TorchTPU, its open-sourced PyTorch backend)"],
        ["Who captures the margin", "Buyers pay Nvidia's ~75% gross margin", "Buyers pay manufacturing cost plus co-design partner fees"],
        ["Examples in this issue", "B200, B300, Vera Rubin", "TPU 8t and 8i, Trainium3, Maia 200, MTIA"],
      ],
    },
    customChips: {
      caption: "Where the hyperscalers' own chips stand",
      columns: ["Company", "Chips", "Status in this issue"],
      rows: [
        ["Google", "TPU 8t (training) and 8i (inference), plus 8tx and 8i Max", "Leaving Google Cloud for the first time: Oracle OCI from 2027, Anthropic's multigigawatt 2027 deal"],
        ["Amazon (AWS)", "Trainium3, Trainium4", "Serves Ergo on Trainium3; Trainium4 on track for the second half of 2027"],
        ["Microsoft", "Maia 200, Maia 300", "Maia 200 runs heavy Copilot inference; Maia 300 due in 2027"],
        ["Meta", "MTIA 450 and 500", "Co-designed with Broadcom"],
        ["Tesla", "AI5", "Slipped to mid 2027; Terafab years from confirmed wafer volume"],
      ],
    },
    positioning: {
      caption: "Q3 13F positioning in Nvidia (holdings at 30 September 2026)",
      columns: ["Fund", "Change in Q3"],
      rows: [
        ["Renaissance Technologies", "Exited almost its entire stake"],
        ["Bridgewater Associates", "Cut by about 30%"],
        ["Tiger Global", "Added"],
        ["Coatue", "Added"],
        ["Third Point", "Opened a new position"],
      ],
    },
  },

  // 2030 scenarios (Figure 3 of the PDF). "required" is the 2030 Nvidia AI chip revenue at which
  // the 4 December price is justified at that scenario's gross margin (20x exit, 12% discount rate).
  scenarios: {
    priceUsd: 138.81,
    priceDate: "4 December 2026",
    revenue2026: 314,
    outlook2027: 550,
    cases: [
      { key: "bear", label: "Bear", market: 800, share: 45, margin: 60, required: 715 },
      { key: "base", label: "Base", market: 1150, share: 60, margin: 68, required: 326 },
      { key: "bull", label: "Bull", market: 1500, share: 70, margin: 73, required: 240 },
    ],
    method: "Scenario revenue equals the 2030 AI chip market times Nvidia's revenue share. The threshold is the 2030 chip revenue needed to justify $138.81 under our model: a 12% discount rate (5.08% 10-year Treasury yield on 3 December plus a 1.52 beta times Damodaran's 4.41% equity risk premium; his 1 December 4.62% figure gives 12.1%, leaving the result unchanged), 2027 to 2030 shareholder cash flows, and a 20x exit multiple on 2030 earnings. Lower margins require more revenue to produce the same profit, so the threshold rises as margins fall.",
    source: "Nvidia filings (incl. the 4 December NT 10-Q); TechInsights; Bloomberg Intelligence; AMD; IDC; Goldman Sachs Research; FRED; NYU Stern (Damodaran); Nasdaq; AIS estimates.",
  },

  held_faq: [
    { q: "Why did Nvidia lose over 40% of its market value despite record earnings?", a: "Three shocks hit in six and a half weeks: a post-midterm chip sell-off on 5 November, Jensen Huang's sudden resignation on 12 November amid reports of personal and Megaspeed-related scrutiny, and reports of an SEC accounting probe on 20 November. Although Mr Huang was reinstated on 23 November and Q3 revenue doubled to $115.8bn, congressional hearings and a delayed Q3 10-Q disclosing material control weaknesses kept a governance discount on the stock." },
    { q: "Can hyperscalers actually replace Nvidia with their own chips?", a: "Not wholesale, and not soon in frontier model training, where CUDA's software ecosystem remains hard to match. The real threat is in inference, where workloads are predictable and hyperscalers have a huge incentive to stop paying Nvidia's 75% gross margin. Google offering TPUs on Oracle's cloud from 2027 and AWS scaling Trainium4 in late 2027 will test Nvidia's pricing power far more than its customer count." },
    { q: "What does Nvidia's share price at $138.81 assume for 2030?", a: "In our model, $138.81 requires only 28% of a $1.15tn 2030 AI chip market at a 20x exit multiple (or 45% at 12x), compared with our 60% base case. Only our bear case (45% of an $800bn market at a 60% gross margin) falls short of what the market is already pricing in." },
  ],

  held_glossary: [
    { term: "GPU (graphics processing unit)", def: "Originally built to render video games, now the workhorse of AI. Its thousands of small, programmable cores make it flexible enough to train almost any new model architecture." },
    { term: "ASIC (application-specific integrated circuit)", def: "A chip stripped down to do one job well. Hyperscalers build AI ASICs such as TPUs and Trainium to cut power use and avoid paying Nvidia's 75% gross margin on high-volume workloads." },
    { term: "TPU (Tensor Processing Unit)", def: "Google's custom AI chip, first deployed inside its own data centers in 2018 and now moving onto rival clouds such as Oracle's. The eighth generation splits into the 8t for training and 8i for inference." },
    { term: "HBM (high bandwidth memory)", def: "Vertical stacks of memory chips wired right beside the processor. Because AI models spend much of their time waiting on data, HBM is both a technical bottleneck and one of the priciest parts of an AI chip." },
    { term: "Interposer", def: "A thin silicon layer carrying thousands of microscopic connections between the processor and its memory stacks. TSMC's CoWoS packaging lines for these interposers remain a key supply choke point for Nvidia and its rivals alike." },
    { term: "CUDA", def: "Nvidia's proprietary programming platform and software libraries. Because most AI code was written for CUDA first, switching to rival hardware carries heavy engineering costs." },
    { term: "PyTorch", def: "The open-source software framework most AI researchers use to write and train models. Native support on non-Nvidia chips, such as Google's TorchTPU, lowers the cost of moving off CUDA." },
    { term: "Training and inference", def: "Training teaches an AI model from vast datasets; inference runs the finished model to answer user queries. Training rewards flexibility, whereas inference is an ongoing operating expense judged ruthlessly on cost per token." },
    { term: "Tokens", def: "The chunks of text (roughly three quarters of a word in English) that language models read and generate. AI inference economics are priced per million input and output tokens." },
    { term: "Hyperscaler", def: "One of the giant cloud and internet operators (Microsoft, Google, Amazon and Meta) whose capital budgets fund most of the world's AI infrastructure." },
    { term: "Neocloud", def: "A specialist cloud provider built specifically to rent out AI chip clusters, such as CoreWeave, Nebius and Crusoe, often financed heavily with debt backed by Nvidia GPUs." },
    { term: "Capex (capital expenditure)", def: "Long-term spending on physical assets such as data centers, servers and chips. Hyperscaler capex budgets are the single best leading indicator of Nvidia's revenue." },
    { term: "Gross margin", def: "Revenue left over after direct manufacturing costs, expressed as a percentage of sales. At nearly 75%, Nvidia earns software-like margins on physical silicon." },
    { term: "Forward P/E", def: "A company's share price divided by consensus analyst earnings estimates for the next twelve months, the quickest gauge of how much future profit investors are willing to pay for." },
    { term: "Exit multiple", def: "The valuation multiple (such as 12x or 20x earnings) assumed at the end of a multi-year forecast to estimate what a business will be worth at that future date." },
    { term: "Discount rate", def: "The annual return investors demand to hold a risky asset, used to translate future cash flows into today's dollars. Higher risk means a higher discount rate and a lower present value." },
    { term: "Short selling and mark-to-market", def: "Short sellers borrow and sell shares betting the price will fall. Mark-to-market gains or losses measure their paper profit or loss at current market prices before positions are closed." },
    { term: "13F filing", def: "A quarterly SEC disclosure of US-listed long equity holdings by institutional managers running more than $100m. Filed up to 45 days after quarter end, it shows who held a stock entering a move, not who sold into it." },
    { term: "NT 10-Q", def: "An SEC notice that a company cannot file its quarterly financial report on time, granting a brief grace period and flagging the underlying reason (in Nvidia's case, material weaknesses in internal controls)." },
  ],

  authors: [
    { name: "David Billiet", role: "Head of Hedge Funds", photo: "/team/david-billiet.jpg", linkedin: "https://www.linkedin.com/in/david-billiet/" },
    { name: "Max Henkes", role: "Vice President & Hedge Fund Analyst", photo: "/team/max-henkes-2026.jpg", linkedin: "https://www.linkedin.com/in/maxhenkeshireme/" },
    { name: "Annabel Howard", role: "Hedge Fund Analyst", photo: "/team/annabel-howard.jpg", linkedin: "https://www.linkedin.com/in/annabel-howard-040b53333/" },
    { name: "Kian Adham", role: "Hedge Fund Analyst", photo: "/team/kian-adham.jpg", linkedin: "https://www.linkedin.com/in/kianadham" },
    { name: "Linus Deecke", role: "Hedge Fund Analyst", photo: "/team/linus-deecke.jpg", linkedin: "https://www.linkedin.com/in/linusdeecke" },
    { name: "Cian Michael Broderick", role: "Hedge Fund Analyst", photo: "/team/cian-michael-broderick.jpg", linkedin: "https://www.linkedin.com/in/cian-michael-broderick-687984349/" },
  ],

  disclaimer: "Written by student analysts of the ESCP Alternative Investment Society for educational purposes. It is not investment advice or a recommendation to buy or sell any security. Figures are as of the dates stated and may since have changed.",

  // From the 5 December fact check (primary sources first). Ids are referenced by charts.
  sources: [
    {"id": "S1", "title": "NVDA, AVGO, AMD and SMH daily price history", "publisher": "Yahoo Finance (via Firecrawl Alexandria)", "url": "https://finance.yahoo.com/quote/NVDA/history/", "date": "2026-12-05"},
    {"id": "S3", "title": "Form 8-K, Item 5.02 (resignation of Jen-Hsun Huang)", "publisher": "NVIDIA Corporation via SEC EDGAR", "url": "https://www.sec.gov/Archives/edgar/data/1045810/000104581026000082/nvda-20261111.htm", "date": "2026-11-12"},
    {"id": "S4", "title": "Megaspeed says Alice Huang left in 2025 as it launches internal probe into reports about its business", "publisher": "CNBC", "url": "https://www.cnbc.com/2026/11/15/megaspeed-alice-huang-probe-nvidia-scandal.html", "date": "2026-11-15"},
    {"id": "S5", "title": "Form 12b-25 (NT 10-Q) Notification of Late Filing, quarter ended 25 October 2026", "publisher": "NVIDIA Corporation via SEC EDGAR", "url": "https://www.sec.gov/Archives/edgar/data/1045810/000104581026000095/q3fy27nt10-q.htm", "date": "2026-12-04"},
    {"id": "S7", "title": "Nvidia responds to report Jensen Huang was target of Chinese asset, says diversion allegations were 'investigated and debunked'", "publisher": "CNBC", "url": "https://www.cnbc.com/2026/10/29/nvidia-jensen-huang-chinese-intelligence-asset.html", "date": "2026-10-29"},
    {"id": "S8", "title": "NVIDIA Announces Financial Results for Third Quarter Fiscal 2027 (Form 8-K Exhibit 99.1)", "publisher": "NVIDIA Corporation via SEC EDGAR", "url": "https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27pr.htm", "date": "2026-11-17"},
    {"id": "S9", "title": "Form 8-K, Item 5.02 (reinstatement of Jen-Hsun Huang)", "publisher": "NVIDIA Corporation via SEC EDGAR", "url": "https://www.sec.gov/Archives/edgar/data/1045810/000104581026000090/nvda-20261122.htm", "date": "2026-11-23"},
    {"id": "S10", "title": "Huang transcript shows Nvidia CEO unaware of key company details, unsure why Megaspeed was blacklisted", "publisher": "CNBC", "url": "https://www.cnbc.com/2026/12/04/jensen-huang-testimony-transcript-live-updates.html", "date": "2026-12-04"},
    {"id": "S11", "title": "CFO Commentary on Third Quarter Fiscal 2027 Results", "publisher": "NVIDIA Corporation via SEC EDGAR", "url": "https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/q3fy27cfocommentary.htm", "date": "2026-11-17"},
    {"id": "S12", "title": "NVIDIA and AWS Bring Vera Rubin to General Availability on Amazon EC2", "publisher": "NVIDIA Blog", "url": "https://blogs.nvidia.com/blog/aws-vera-rubin-general-availability-amazon-ec2-agentic-physical-ai/", "date": "2026-12-01"},
    {"id": "S13", "title": "Amazon unveils Trainium3SR, a faster AI inference chip, plus new Trainium, Graviton, and Nitro advancements", "publisher": "Amazon", "url": "https://www.aboutamazon.com/news/aws/aws-trainium3sr-ai-inference-chip", "date": "2026-12-01"},
    {"id": "S14", "title": "Supplemental Financial Information, quarter ended 25 October 2026", "publisher": "NVIDIA Corporation via SEC EDGAR", "url": "https://www.sec.gov/Archives/edgar/data/1045810/000104581026000088/supplementalfinancialinfor.htm", "date": "2026-11-17"},
    {"id": "S15", "title": "Google’s custom TPU machine learning accelerators are now available in beta", "publisher": "TechCrunch", "url": "https://techcrunch.com/2018/02/12/googles-custom-tpu-machine-learning-accelerators-are-now-available-in-beta/", "date": "2018-02-12"},
    {"id": "S16", "title": "Google unveils new TPUs to power next wave of AI training and inference", "publisher": "SiliconANGLE", "url": "https://siliconangle.com/2026/04/22/google-unveils-new-tpus-power-next-wave-ai-training-inference/", "date": "2026-04-22"},
    {"id": "S17", "title": "Google launches TPU 8tx, TPU 8i Max", "publisher": "Constellation Research", "url": "https://www.constellationr.com/insights/news/google-launches-tpu-8tx-tpu-8i-max", "date": "2026-11-09"},
    {"id": "S18", "title": "TPU Challenges GPU, but BofA Recommends Buying NVIDIA, Broadcom, and AMD", "publisher": "Tiger Brokers (Deep News)", "url": "https://www.itiger.com/news/1154735243", "date": "2025-11-27"},
    {"id": "S19", "title": "Oracle Brings Google TPUs to Oracle Cloud Infrastructure", "publisher": "Google Cloud Press Corner", "url": "https://www.googlecloudpresscorner.com/2026-10-27-Oracle-Brings-Google-TPUs-to-Oracle-Cloud-Infrastructure", "date": "2026-10-27"},
    {"id": "S20", "title": "Google Announces Expansion of AI Partnership with Anthropic", "publisher": "Google Cloud Press Corner", "url": "https://www.googlecloudpresscorner.com/2023-11-08-Google-Announces-Expansion-of-AI-Partnership-with-Anthropic", "date": "2023-11-08"},
    {"id": "S21", "title": "Expanding our use of Google Cloud TPUs", "publisher": "Anthropic", "url": "https://www.anthropic.com/news/expanding-our-use-of-google-cloud-tpus-and-services", "date": "2025-10-23"},
    {"id": "S22", "title": "Anthropic expands Google and Broadcom compute deal", "publisher": "Anthropic", "url": "https://www.anthropic.com/news/google-broadcom-partnership-compute"},
    {"id": "S23", "title": "Google Stock Forecast: Morgan Stanley Sees TPUs Generating $200 Billion Over Next Two Years", "publisher": "TradingKey", "url": "https://www.tradingkey.com/analysis/stocks/us-stocks/262130956-google-googl-tpu-cloud-morgan-stanley-revenue-200-billion-price-prediction-tradingkey", "date": "2026-08-25"},
    {"id": "S24", "title": "Google open-sourced TorchTPU, so PyTorch on TPUs just got a lot easier", "publisher": "Help Net Security", "url": "https://www.helpnetsecurity.com/2026/10/21/torchtpu-pytorch-on-tpus/", "date": "2026-10-21"},
    {"id": "S25", "title": "TPU Inference Externalization Full Steam Ahead, InferenceX", "publisher": "SemiAnalysis", "url": "https://newsletter.semianalysis.com/p/tpu-inferencex-full-steam", "date": "2026-09-07"},
    {"id": "S26", "title": "Introducing Amazon Ergo", "publisher": "Amazon", "url": "https://www.aboutamazon.com/amazon-ergo", "date": "2026-12-01"},
    {"id": "S27", "title": "Microsoft to launch Maia 300 inference chip in 2027", "publisher": "Constellation Research", "url": "https://www.constellationr.com/insights/news/microsoft-launch-maia-300-inference-chip-2027", "date": "2026-10-12"},
    {"id": "S28", "title": "Expanding Meta’s Custom Silicon to Power Our AI Workloads", "publisher": "Meta", "url": "https://about.fb.com/news/2026/03/expanding-metas-custom-silicon-to-power-our-AI-workloads/", "date": "2026-03-11"},
    {"id": "S29", "title": "Meta Partners With Broadcom to Co-Develop Custom AI Silicon", "publisher": "Meta", "url": "https://about.fb.com/news/2026/04/meta-partners-with-broadcom-to-co-develop-custom-ai-silicon/", "date": "2026-04-14"},
    {"id": "S30", "title": "Broadcom Inc. Announces Third Quarter Fiscal Year 2026 Financial Results (Form 8-K Exhibit 99.1)", "publisher": "Broadcom Inc. via SEC EDGAR", "url": "https://www.sec.gov/Archives/edgar/data/1730168/000173016826000076/avgo-08022026x8kxex99.htm", "date": "2026-09-02"},
    {"id": "S31", "title": "Broadcom Inc. to Announce Fourth Quarter and Fiscal Year 2026 Financial Results on Wednesday, December 9, 2026", "publisher": "Broadcom Inc. (PR Newswire via Finviz)", "url": "https://finviz.com/news/418980/broadcom-inc-to-announce-fourth-quarter-and-fiscal-year-2026-financial-results-on-wednesday-december-9-2026", "date": "2026-11-09"},
    {"id": "S32", "title": "Marvell Technology, Inc. Reports Third Quarter of Fiscal Year 2027 Financial Results", "publisher": "Marvell Technology", "url": "https://investor.marvell.com/news-events/press-releases/detail/1045/marvell-technology-inc-reports-third-quarter-of-fiscal-year-2027-financial-results-and-provides-update-on-lumentum-transaction", "date": "2026-12-01"},
    {"id": "S33", "title": "Marvell Technology Q3 2027: Data Center Now 84% of Revenue", "publisher": "24/7 Wall St.", "url": "https://247wallst.com/cards/marvell-technology-q3-2027-earnings-mrvl-01m8ss1pn82m1rfr39r7bnsxjy", "date": "2026-12-01"},
    {"id": "S34", "title": "Tesla and SpaceX announce $25B ‘Terafab’ chip factory", "publisher": "Electrek", "url": "https://electrek.co/2026/03/22/tesla-spacex-terafab-chip-factory-ai-desperation/", "date": "2026-03-22"},
    {"id": "S35", "title": "Form 10-K for fiscal year ended 25 January 2026 (Note 2, Groq)", "publisher": "NVIDIA Corporation via SEC EDGAR", "url": "https://www.sec.gov/Archives/edgar/data/1045810/000104581026000021/nvda-20260125.htm", "date": "2026-02-25"},
    {"id": "S36", "title": "Nvidia’s $20 billion Groq IP deal bolsters AI market domination", "publisher": "Tom’s Hardware", "url": "https://www.tomshardware.com/tech-industry/semiconductors/nvidia-confirms-20-billion-groq-deal-to-bolster-ai-inference-dominance", "date": "2025-12-24"},
    {"id": "S37", "title": "New global AI computing capacity is doubling every 9 months (data: AI chip sales by designer, H100e)", "publisher": "Epoch AI", "url": "https://epoch.ai/data-insights/ai-computing-capacity-additions-doubling", "date": "2026-10-29"},
    {"id": "S38", "title": "AI chip market share by designer", "publisher": "Epoch AI", "url": "https://epoch.ai/graphs/ai-chip-market-share-by-designer", "date": "2026-12-02"},
    {"id": "S39", "title": "ISSCC 2027: 45% of accepted papers from China", "publisher": "EE Times Japan", "url": "https://eetimes.itmedia.co.jp/ee/articles/2612/01/news045.html", "date": "2026-12-01"},
    {"id": "S40", "title": "China submits 96 papers to top chip design conference, nearly double US and South Korea", "publisher": "DigiTimes", "url": "https://www.digitimes.com/news/a20251126PD206.html", "date": "2025-11-26"},
    {"id": "S41", "title": "AI stocks plunge after US election, driving down markets", "publisher": "Al Jazeera / Reuters", "url": "https://www.aljazeera.com/economy/2026/11/5/ai-stocks-plunge-after-election-driving-down-us-markets", "date": "2026-11-05"},
    {"id": "S42", "title": "Form 10-Q for quarter ended 26 July 2026 (cover page share count)", "publisher": "NVIDIA Corporation via SEC EDGAR", "url": "https://www.sec.gov/Archives/edgar/data/1045810/000104581026000075/nvda-20260726.htm", "date": "2026-08-26"},
    {"id": "S43", "title": "Earnings Insight, 20 November 2026", "publisher": "FactSet", "url": "https://advantage.factset.com/hubfs/Website/Resources%20Section/Research%20Desk/Earnings%20Insight/EarningsInsight_112026.pdf", "date": "2026-11-20"},
    {"id": "S44", "title": "Renaissance Technologies Form 13F-HR, Q3 2026 and Q2 2026 information tables", "publisher": "SEC EDGAR", "url": "https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=0001037389&type=13F-HR", "date": "2026-11-12"},
    {"id": "S45", "title": "Bridgewater Associates Form 13F-HR, Q3 2026 and Q2 2026 information tables", "publisher": "SEC EDGAR", "url": "https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=0001350694&type=13F-HR", "date": "2026-11-16"},
    {"id": "S46", "title": "Tiger Global Management Form 13F-HR, Q3 2026 and Q2 2026 information tables", "publisher": "SEC EDGAR", "url": "https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=0001167483&type=13F-HR", "date": "2026-11-16"},
    {"id": "S47", "title": "Coatue Management Form 13F-HR, Q3 2026 and Q2 2026 information tables", "publisher": "SEC EDGAR", "url": "https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=0001135730&type=13F-HR", "date": "2026-11-16"},
    {"id": "S48", "title": "Third Point LLC Form 13F-HR, Q3 2026 and Q2 2026 information tables", "publisher": "SEC EDGAR", "url": "https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=0001040273&type=13F-HR", "date": "2026-11-16"},
    {"id": "S49", "title": "NVDA Shorts Lose $12B As Huang’s Return Erases Nearly 90% Of Recent Gains, Says S3 Partners", "publisher": "Stocktwits", "url": "https://stocktwits.com/news-articles/markets/equity/nvda-shorts-lose-12-b-as-huang-s-return-erases-nearly-90-of-recent-gains-says-s3-partners/cNbp1PYR9jq", "date": "2026-11-23"},
    {"id": "S50", "title": "Narrative: Datacenter AI Accelerators Q3 2025, Google’s AI Powerhouse Shines", "publisher": "TechInsights", "url": "https://www.techinsights.com/blog/narrative-datacenter-ai-accelerators-q3-2025-googles-ai-powerhouse-shines", "date": "2026-01-16"},
    {"id": "S51", "title": "NVIDIA Q3 Fiscal 2027 Earnings Call, final transcript", "publisher": "NVIDIA Investor Relations (Bloomberg transcript)", "url": "https://s201.q4cdn.com/141608511/files/content_files/NVDA-3Q27-Earnings-Transcript.pdf", "date": "2026-11-17"},
    {"id": "S52", "title": "Nvidia’s Trillion-Dollar Chip Market Has Friends and Foes Closing In", "publisher": "Bloomberg News via Advisor Perspectives", "url": "https://www.advisorperspectives.com/articles/2026/08/24/nvidias-trillion-dollar-chip-market-friends-foes-closing", "date": "2026-08-24"},
    {"id": "S53", "title": "Lisa Su Calls 2026 “Year of Inference” as AMD Lifts 2030 CPU TAM Forecast to $200B+", "publisher": "TrendForce", "url": "https://www.trendforce.com/news/2026/10/13/ocp-in-focus-lisa-su-calls-2026-year-of-inference-as-amd-lifts-2030-cpu-tam-forecast-to-200b/", "date": "2026-10-13"},
    {"id": "S54", "title": "10-Year Treasury Constant Maturity Rate (DGS10)", "publisher": "Federal Reserve Bank of St. Louis (FRED)", "url": "https://fred.stlouisfed.org/series/DGS10", "date": "2026-12-03"},
    {"id": "S55", "title": "Damodaran Online, implied equity risk premium (home page)", "publisher": "Aswath Damodaran, NYU Stern", "url": "https://pages.stern.nyu.edu/~adamodar/New_Home_Page/home.htm", "date": "2026-12-01"},
    {"id": "S56", "title": "Betas by Sector (US), January 2026", "publisher": "Aswath Damodaran, NYU Stern", "url": "https://pages.stern.nyu.edu/~adamodar/New_Home_Page/datafile/Betas.html", "date": "2026-01-01"},
    {"id": "S57", "title": "Goldman Sachs Defends Nvidia with $300 Price Target, Sees 61% Upside", "publisher": "Roic News", "url": "https://www.roic.ai/news/goldman-sachs-defends-nvidia-with-300-price-target-sees-61-upside-11-09-2026", "date": "2026-11-09"},
    {"id": "S63", "title": "Google overtook Anthropic in OpenRouter spend, for just one day", "publisher": "The New Stack", "url": "https://thenewstack.io/google-overtakes-anthropic-openrouter/", "date": "2026-11-30"},
  ],

  // Changes in this web edition against the 5 December PDF (mirror them in the PDF).
  corrections: [
    "Alice Huang: \"a former managing director at Megaspeed whom US intelligence officials suspect of ties to Chinese intelligence\" changed to \"a former executive at Megaspeed whom US officials, according to The New York Times, suspected of being a Chinese intelligence asset (assessments within the US government differ)\".",
    "Typo \"goes to to Nvidia\" fixed.",
    "Google Cloud TPUs: \"since late 2018\" changed to \"since early 2018\" (Cloud TPU beta, February 2018).",
    "Oracle: \"agree to buy 8t and 8i chips to rent via OCI\" changed to \"agree to offer Google TPUs via OCI\" (the 27 October release names neither a purchase nor 8t/8i).",
    "Anthropic: \"trained part of its models on Google TPUs since late 2024\" changed to \"used Google TPUs since at least 2023\" (announced November 2023).",
    "Morgan Stanley $108bn: reworded to TPU related revenue from selling TPU systems to outside customers in 2028, as in the note.",
    "TorchTPU: \"its TPU software layer comparable to CUDA\" changed to \"a native PyTorch backend for TPUs\".",
    "Trainium4: \"pushed its Trainium4 target to H2 2027\" changed to \"said Trainium4 is on track for H2 2027\"; MXFP4 dropped (not in Amazon's release).",
    "Broadcom: \"$16.7bn in Q2 2026\" changed to \"in its fiscal Q3 2026 (quarter ended 2 August)\".",
    "Terafab: \"no disclosed link to Tesla's Q2 2027 AI5 chip target\" changed to \"Tesla's own AI5 chip has slipped to mid 2027\" (Terafab is meant to make Tesla inference chips).",
    "InferenceX: \"Nvidia still leads at stricter latency settings\" changed to \"leads on raw throughput and at some latency points\".",
    "Groq: \"Aware of that gap, Nvidia signed\" changed to \"Nvidia had already moved on inference in December 2025, signing\" (the deal predates the benchmark).",
    "ISSCC: authors since 2023 changed to accepted papers by affiliation (China 96 in 2026; 124 of 274 in the 2027 programme against 54 for the Americas).",
    "\"Seven weeks later\" changed to \"About six and a half weeks later\" (6 October to 20 November).",
    "12x case: \"roughly 45% share, matching our bear case\" changed to \"roughly 45% of the base-case market (about $520bn) ... above the $360bn of our bear case\" (same percentage, different market size).",
    "Number ranges written with a plain hyphen instead of an en dash (house style).",
    "Not changed, needs the team: S&P 500 forward P/E on 20 November is 17.1x per FactSet Earnings Insight, not 18.3x (also in Figure 2).",
  ],
};
