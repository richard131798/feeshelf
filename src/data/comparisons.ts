import {
  DATA_AUDIT_DATE,
  MARKETPLACE_BY_ID,
  calculateMarketplaceFee,
  fmtUsd,
  type FeeInput,
  type MarketplaceId,
  type MarketplaceResult,
  type MarketplaceSpec,
} from './marketplaces';

export const COMPARE_BENCHMARK_PRICES = [30, 60, 150] as const;

export const COMPARE_ASSUMPTIONS: Omit<FeeInput, 'salePrice'> = {
  buyerShipping: 0,
  sellerShippingCost: 6,
  cogs: 0,
  salesTaxPct: 8,
  monthlyOrders: 20,
};

export type ComparisonGroup =
  | 'Resale & Apparel'
  | 'Handmade & Owned Store'
  | 'High-Volume Retail';

export interface ComparisonRow {
  price: number;
  leftResult: MarketplaceResult;
  rightResult: MarketplaceResult;
  winnerId: MarketplaceId;
  dollarGap: number;
  feeGap: number;
}

export interface ComparisonSpec {
  slug: string;
  leftId: MarketplaceId;
  rightId: MarketplaceId;
  group: ComparisonGroup;
  headline: string;
  metaTitle: string;
  metaDescription: string;
  overallWinnerId: MarketplaceId;
  runnerUpId: MarketplaceId;
  uniqueIntro: string;
  decisiveVerdict: string;
  whenRunnerUpWins: { title: string; detail: string }[];
  whoShouldSkip: string[];
  faqs: { q: string; a: string }[];
  relatedGuideSlugs: string[];
  shippingContextNote?: string;
}

export interface ComparisonRecord extends ComparisonSpec {
  left: MarketplaceSpec;
  right: MarketplaceSpec;
  overallWinner: MarketplaceSpec;
  runnerUp: MarketplaceSpec;
  rows: ComparisonRow[];
  benchmark60: ComparisonRow;
  auditDate: string;
}

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

function computeRows(leftId: MarketplaceId, rightId: MarketplaceId): ComparisonRow[] {
  const left = MARKETPLACE_BY_ID[leftId];
  const right = MARKETPLACE_BY_ID[rightId];
  return COMPARE_BENCHMARK_PRICES.map((price) => {
    const input: FeeInput = { salePrice: price, ...COMPARE_ASSUMPTIONS };
    const leftResult = calculateMarketplaceFee(left, input);
    const rightResult = calculateMarketplaceFee(right, input);
    const leftWins =
      leftResult.netPayout > rightResult.netPayout ||
      (leftResult.netPayout === rightResult.netPayout && leftResult.totalFees <= rightResult.totalFees);
    return {
      price,
      leftResult,
      rightResult,
      winnerId: leftWins ? leftId : rightId,
      dollarGap: round2(Math.abs(leftResult.netPayout - rightResult.netPayout)),
      feeGap: round2(Math.abs(leftResult.totalFees - rightResult.totalFees)),
    };
  });
}

function rFor(id: MarketplaceId, price: number, overrides?: Partial<FeeInput>): MarketplaceResult {
  return calculateMarketplaceFee(MARKETPLACE_BY_ID[id], {
    salePrice: price,
    ...COMPARE_ASSUMPTIONS,
    ...overrides,
  });
}

const r = {
  ebay30: rFor('ebay', 30),
  ebay60: rFor('ebay', 60),
  ebay150: rFor('ebay', 150),
  ebaySneaker150: rFor('ebay', 150, { ebayCategory: 'sneakers150' }),
  mercari30: rFor('mercari', 30),
  mercari60: rFor('mercari', 60),
  mercari150: rFor('mercari', 150),
  posh30: rFor('poshmark', 30),
  posh60: rFor('poshmark', 60),
  posh150: rFor('poshmark', 150),
  posh60BuyerShip: rFor('poshmark', 60, { sellerShippingCost: 0 }),
  depop30: rFor('depop', 30),
  depop60: rFor('depop', 60),
  depop150: rFor('depop', 150),
  depop60Boost: rFor('depop', 60, { adRatePct: 8 }),
  etsy30: rFor('etsy', 30),
  etsy60: rFor('etsy', 60),
  etsy150: rFor('etsy', 150),
  etsy60Offsite: rFor('etsy', 60, { etsyOffsiteAds: true }),
  shopify30: rFor('shopify', 30),
  shopify60: rFor('shopify', 60),
  shopify150: rFor('shopify', 150),
  shopify60At5: rFor('shopify', 60, { monthlyOrders: 5 }),
  shopify60At50: rFor('shopify', 60, { monthlyOrders: 50 }),
  shopify60Cac15: rFor('shopify', 60, { adRatePct: 15 }),
  amazon30: rFor('amazon', 30),
  amazon60: rFor('amazon', 60),
  amazon150: rFor('amazon', 150),
  amazon60Pro50: rFor('amazon', 60, { amazonProPlan: true, monthlyOrders: 50 }),
};

const gap = (a: MarketplaceResult, b: MarketplaceResult) => fmtUsd(round2(Math.abs(a.netPayout - b.netPayout)));

const RAW_COMPARISONS: ComparisonSpec[] = [
  {
    slug: 'ebay-vs-mercari',
    leftId: 'ebay',
    rightId: 'mercari',
    group: 'Resale & Apparel',
    headline: 'eBay vs Mercari Seller Fees (2026): Exact Net Payout Audit',
    metaTitle: 'eBay vs Mercari Fees 2026: Which Pays Sellers More?',
    metaDescription: `On a $60 item (8% tax, $6 ship), Mercari nets ${fmtUsd(r.mercari60.netPayout)} vs eBay's ${fmtUsd(r.ebay60.netPayout)} — a ${gap(r.mercari60, r.ebay60)} Mercari win. Exact $30/$60/$150 math.`,
    overallWinnerId: 'mercari',
    runnerUpId: 'ebay',
    uniqueIntro: `Mercari beats eBay on seller payout at every standard price tier in 2026. On a $60 free-shipping sale with 8% sales tax and a $6 label, Mercari deducts exactly ${fmtUsd(r.mercari60.totalFees)} (${r.mercari60.effectiveFeePct.toFixed(1)}%) and nets ${fmtUsd(r.mercari60.netPayout)}, while eBay deducts ${fmtUsd(r.ebay60.totalFees)} (${r.ebay60.effectiveFeePct.toFixed(2)}%, including ${fmtUsd(r.ebay60.taxFeeDrag)} tax-on-fee drag) and nets ${fmtUsd(r.ebay60.netPayout)} — leaving ${gap(r.mercari60, r.ebay60)} more in your pocket on Mercari.`,
    decisiveVerdict: `List everyday collectibles, toys, and consumer flips under $200 on Mercari first to save ${gap(r.mercari60, r.ebay60)} per $60 order and ${gap(r.mercari150, r.ebay150)} per $150 order. Move to eBay only when you need global search liquidity, heavy calculated freight, or eBay's 8% sneaker ($150+) and 6.7% guitar fee brackets.`,
    whenRunnerUpWins: [
      {
        title: 'Authenticated Sneakers ($150+) & Guitars',
        detail: `On a $150 sneaker sale, eBay's 8.0% sneaker tier drops fees to ${fmtUsd(r.ebaySneaker150.totalFees)} (${fmtUsd(r.ebaySneaker150.netPayout)} net), beating Mercari's flat 10% fee of ${fmtUsd(r.mercari150.totalFees)} by ${gap(r.ebaySneaker150, r.mercari150)}.`,
      },
      {
        title: 'Niche Parts, Vintage Electronics & Heavy Freight',
        detail: 'eBay exposes listings to 130M+ global search buyers and supports dimensional UPS/FedEx freight above 20 lbs, whereas Mercari is strictly US app-first.',
      },
      {
        title: 'Buyer Checkout Conversion on Commodity SKUs',
        detail: 'Mercari charges buyers a 3.6% Buyer Protection fee at checkout; on price-sensitive electronics where buyers compare landed cost to the dollar, eBay closes faster.',
      },
    ],
    whoShouldSkip: [
      'Skip eBay for standard $25–$120 collectibles and casual flips that sell well in the US — paying 15%+ effective fees (with sales-tax drag) surrenders $3–$7 per order.',
      'Skip Mercari if your inventory weighs over 20 lbs, requires international shipping, or consists of B2B industrial/auto parts that rarely get searched inside a mobile app.',
      'Skip paying Mercari Instant Pay ($2.00) on sub-$40 flips — standard ACH direct deposit is $0.00 and preserves your entire fee advantage over eBay.',
    ],
    faqs: [
      {
        q: 'How much more do I make on Mercari vs eBay on a $60 item?',
        a: `With $6 seller shipping and 8% buyer sales tax, Mercari takes ${fmtUsd(r.mercari60.totalFees)} (10.0% flat) for a ${fmtUsd(r.mercari60.netPayout)} payout, while eBay Standard takes ${fmtUsd(r.ebay60.totalFees)} (${r.ebay60.effectiveFeePct.toFixed(2)}%) for ${fmtUsd(r.ebay60.netPayout)}. You keep ${gap(r.mercari60, r.ebay60)} more on Mercari.`,
      },
      {
        q: 'Does Mercari charge fees on sales tax like eBay does?',
        a: `No. Mercari calculates its flat 10% fee strictly on item price plus buyer-paid shipping ($0.00 tax-on-fee drag). eBay applies its 13.6% Final Value Fee to state sales tax too, costing an extra ${fmtUsd(r.ebay60.taxFeeDrag)} on a $60 sale and ${fmtUsd(r.ebay150.taxFeeDrag)} on a $150 sale at 8% tax.`,
      },
      {
        q: 'Is eBay ever cheaper than Mercari in 2026?',
        a: `Yes, in two specific categories: authenticated sneakers priced $150+ (8.0% FVF, netting ${fmtUsd(r.ebaySneaker150.netPayout)} vs Mercari's ${fmtUsd(r.mercari150.netPayout)}) and guitars/basses (6.7% FVF). Across standard categories, Mercari wins on pure fees.`,
      },
    ],
    relatedGuideSlugs: ['ebay-sales-tax-fee-trap-2026', 'reverse-pricing-for-target-net-profit'],
  },
  {
    slug: 'ebay-vs-poshmark',
    leftId: 'ebay',
    rightId: 'poshmark',
    group: 'Resale & Apparel',
    headline: 'eBay vs Poshmark Fees (2026): 13.6% + Tax vs Flat 20%',
    metaTitle: 'eBay vs Poshmark Fees 2026: Exact Payout Comparison',
    metaDescription: `On a $60 sale with equal $6 shipping, eBay nets ${fmtUsd(r.ebay60.netPayout)} vs Poshmark's ${fmtUsd(r.posh60.netPayout)} (+${gap(r.ebay60, r.posh60)} eBay). See the exact 5-lb heavy-item exception.`,
    overallWinnerId: 'ebay',
    runnerUpId: 'poshmark',
    shippingContextNote:
      'Uniform table deducts $6 seller shipping on both platforms for fee-to-fee parity. If your Poshmark buyer pays the $7.97 USPS Priority label (up to 5 lbs) with $0 seller shipping discount, Poshmark nets $48.00 at $60 — beating eBay free shipping ($44.79) by $3.21.',
    uniqueIntro: `eBay beats Poshmark on transaction fees at every single price point above $15. Under identical $6 shipping and 8% sales tax at $60, eBay deducts ${fmtUsd(r.ebay60.totalFees)} (${r.ebay60.effectiveFeePct.toFixed(2)}%) for a ${fmtUsd(r.ebay60.netPayout)} net payout, whereas Poshmark's flat 20% takes ${fmtUsd(r.posh60.totalFees)} and nets ${fmtUsd(r.posh60.netPayout)} — a ${gap(r.ebay60, r.posh60)} eBay lead that widens to ${gap(r.ebay150, r.posh150)} at $150.`,
    decisiveVerdict: `Choose eBay for lightweight apparel under 1 lb, high-ticket items above $80, and any non-fashion category — eBay saves ${gap(r.ebay60, r.posh60)} at $60 and ${gap(r.ebay150, r.posh150)} at $150 on equal shipping. Use Poshmark strictly for heavy 2–5 lb boots, coats, and multi-item bundles where the buyer-paid $7.97 Priority label saves you $12–$16 in postage.`,
    whenRunnerUpWins: [
      {
        title: 'Heavy 2–5 lb Shoes, Coats & Multi-Item Bundles Under $75',
        detail: `When a Poshmark buyer pays the $7.97 Priority label ($0 seller postage), a $60 winter coat nets ${fmtUsd(r.posh60BuyerShip.netPayout)} on Poshmark vs ${fmtUsd(r.ebay60.netPayout)} on eBay with $6 free shipping (or far less if eBay postage hits $13).`,
      },
      {
        title: 'Zero Sales-Tax Fee Drag & Zero Promoted Listings Pressure',
        detail: `Poshmark never charges its 20% fee on sales tax (${fmtUsd(0)} drag vs eBay's ${fmtUsd(r.ebay150.taxFeeDrag)} at $150) and does not require a 5%–10% Promoted Listings ad spend to stay visible in closet search.`,
      },
      {
        title: 'Fast 3-Day Finality vs 30-Day Return Window',
        detail: 'Poshmark buyers have 72 hours post-delivery to inspect and accept; fit returns are prohibited, eliminating the 30-day apparel return drag common on eBay.',
      },
    ],
    whoShouldSkip: [
      'Skip Poshmark for $100+ lightweight designer tops, watches, or handbags under 1 lb — handing over 20% ($30 on $150) vs eBay Standard ($22.43) or Depop ($5.80) destroys margin.',
      'Skip Poshmark for items under $15 — the $2.95 flat fee equals a brutal 29.5% effective cut on a $10 listing.',
      'Skip eBay for 4–5 lb sub-$50 denim bundles if you offer free shipping — USPS Ground Advantage zone 7–8 postage ($12–$16) wipes out eBay’s fee savings.',
    ],
    faqs: [
      {
        q: 'Which has lower fees in 2026, eBay or Poshmark?',
        a: `eBay is cheaper on pure selling fees at every price: ${fmtUsd(r.ebay30.totalFees)} vs ${fmtUsd(r.posh30.totalFees)} at $30, ${fmtUsd(r.ebay60.totalFees)} vs ${fmtUsd(r.posh60.totalFees)} at $60, and ${fmtUsd(r.ebay150.totalFees)} vs ${fmtUsd(r.posh150.totalFees)} at $150 (at 8% sales tax).`,
      },
      {
        q: 'Does Poshmark’s buyer-paid shipping make it beat eBay?',
        a: `Only when your eBay shipping cost exceeds the fee difference. At $60, Poshmark's fee is ${gap(r.ebay60, r.posh60)} higher than eBay's; if shipping the item free on eBay costs you more than $2.79 (which almost all parcels do), buyer-paid Poshmark shipping nets more — unless you charge buyers shipping on eBay too.`,
      },
      {
        q: 'What happens to Poshmark profit when I send Offer to Likers?',
        a: 'Poshmark requires a mandatory seller-paid shipping discount ($2.02–$7.97) on Offer to Likers, deducted dollar-for-dollar from your payout on top of the 20% commission.',
      },
    ],
    relatedGuideSlugs: ['depop-0-percent-fee-vs-poshmark-20-percent', 'ebay-sales-tax-fee-trap-2026'],
  },
  {
    slug: 'depop-vs-poshmark',
    leftId: 'depop',
    rightId: 'poshmark',
    group: 'Resale & Apparel',
    headline: 'Depop vs Poshmark Fees (2026): 0% Seller Fee vs Flat 20%',
    metaTitle: 'Depop vs Poshmark Fees 2026: Save $9.41 on a $60 Flip',
    metaDescription: `Depop takes just ${fmtUsd(r.depop60.totalFees)} on a $60 apparel sale vs Poshmark's ${fmtUsd(r.posh60.totalFees)} — a ${gap(r.depop60, r.posh60)} Depop win. Full $30/$60/$150 payout table.`,
    overallWinnerId: 'depop',
    runnerUpId: 'poshmark',
    shippingContextNote:
      'On uniform $6 seller shipping, Depop leads by $9.41 at $60. Even if the Poshmark buyer pays shipping ($0 seller postage -> $48.00 net) while the Depop seller eats a $6 label ($51.41 net), Depop STILL wins by $3.41.',
    uniqueIntro: `Depop crushes Poshmark on payout across almost every apparel price point in 2026 because US Depop charges 0% standard selling commission (only 3.3% + $0.45 processing). On a $60 hoodie with 8% sales tax and $6 shipping, Depop deducts ${fmtUsd(r.depop60.totalFees)} (${r.depop60.effectiveFeePct.toFixed(2)}%) and nets ${fmtUsd(r.depop60.netPayout)}, while Poshmark takes ${fmtUsd(r.posh60.totalFees)} (20.0%) and nets ${fmtUsd(r.posh60.netPayout)} — a massive ${gap(r.depop60, r.posh60)} gap on one item.`,
    decisiveVerdict: `Sell streetwear, Y2K vintage, denim, and $40+ fashion on Depop first: you pocket ${gap(r.depop30, r.posh30)} more at $30, ${gap(r.depop60, r.posh60)} more at $60, and ${gap(r.depop150, r.posh150)} more at $150. Even if you pay $6 free shipping on Depop while Poshmark buyers cover their own label, Depop still beats Poshmark on every lightweight item over $36.`,
    whenRunnerUpWins: [
      {
        title: 'Heavy 4–5 lb Winter Coats & Leather Boots Under $85',
        detail: 'When shipping a 4–5 lb box costs $14–$17.50 out of pocket on Depop free shipping, Poshmark’s buyer-paid $7.97 Priority label nets $4.59–$8.09 more on a $60 sale.',
      },
      {
        title: 'Mature Women’s Luxury & Contemporary Brands (35+ Demographic)',
        detail: 'Workwear, Eileen Fisher, Tory Burch, and classic officewear turn significantly faster on Poshmark than on Gen-Z-skewed Depop feeds.',
      },
      {
        title: 'If You Leave Depop Boosted Listings (+8%) On Permanently',
        detail: `Turning on Depop Boosted Listings raises $60 fees from ${fmtUsd(r.depop60.totalFees)} to ${fmtUsd(r.depop60Boost.totalFees)} (${r.depop60Boost.effectiveFeePct.toFixed(2)}%) — still cheaper than Poshmark's ${fmtUsd(r.posh60.totalFees)}, though the cushion narrows to ${gap(r.depop60Boost, r.posh60)}.`,
      },
    ],
    whoShouldSkip: [
      'Skip Poshmark for any sub-1-lb garment priced $40 or higher — paying 20% when Depop charges 4.32% effective is pure margin leakage.',
      'Skip Depop if you rely on classic women’s business attire, home decor, or heavy 5-lb bundles under $50 where Poshmark buyers gladly pay the flat Priority label.',
      'Skip Poshmark for sub-$15 items — the $2.95 minimum fee consumes up to 29.5% of gross revenue compared to Depop’s ~$0.81 on a $10 tee.',
    ],
    faqs: [
      {
        q: 'How much more money do you make on Depop vs Poshmark in 2026?',
        a: `On equal $6 shipping and 8% sales tax, Depop pays ${gap(r.depop30, r.posh30)} more at $30, ${gap(r.depop60, r.posh60)} more at $60, and ${gap(r.depop150, r.posh150)} more at $150. Over 50 apparel sales at $60, that equals $470.50 extra profit.`,
      },
      {
        q: 'Is Depop still cheaper than Poshmark if I use Boosted Listings?',
        a: `Yes. Even with Depop's optional 8% Boosted Listings fee turned on, total fees on a $60 sale are ${fmtUsd(r.depop60Boost.totalFees)} (${r.depop60Boost.effectiveFeePct.toFixed(2)}%) vs Poshmark's ${fmtUsd(r.posh60.totalFees)} (20.0%) — Depop still wins by ${gap(r.depop60Boost, r.posh60)}.`,
      },
      {
        q: 'At what package weight does Poshmark beat Depop?',
        a: 'If you offer free shipping on Depop while Poshmark buyers pay the $7.97 label, Poshmark wins on 4-lb coats priced under $88 ($14 Depop postage) and 5-lb boots priced under $110 ($17.50 Depop postage). Above those prices, Depop wins regardless of weight.',
      },
    ],
    relatedGuideSlugs: ['depop-0-percent-fee-vs-poshmark-20-percent', 'reverse-pricing-for-target-net-profit'],
  },
  {
    slug: 'depop-vs-mercari',
    leftId: 'depop',
    rightId: 'mercari',
    group: 'Resale & Apparel',
    headline: 'Depop vs Mercari Seller Fees (2026): 0% + 3.3% vs Flat 10%',
    metaTitle: 'Depop vs Mercari Fees 2026: Exact Seller Payout Math',
    metaDescription: `Depop nets ${fmtUsd(r.depop60.netPayout)} on a $60 sale vs Mercari's ${fmtUsd(r.mercari60.netPayout)} — saving ${gap(r.depop60, r.mercari60)} per order. Compare $30, $60 & $150 exact fees.`,
    overallWinnerId: 'depop',
    runnerUpId: 'mercari',
    uniqueIntro: `Depop beats Mercari on seller fees across every price bracket in 2026. On a $60 item (8% tax, $6 seller shipping), Depop takes only ${fmtUsd(r.depop60.totalFees)} (${r.depop60.effectiveFeePct.toFixed(2)}% effective) for a ${fmtUsd(r.depop60.netPayout)} net payout, whereas Mercari's flat 10% takes ${fmtUsd(r.mercari60.totalFees)} and nets ${fmtUsd(r.mercari60.netPayout)} — a ${gap(r.depop60, r.mercari60)} Depop advantage.`,
    decisiveVerdict: `List fashion, streetwear, sneakers, and vintage apparel on Depop to keep ${gap(r.depop60, r.mercari60)} more per $60 order and ${gap(r.depop150, r.mercari150)} more per $150 order. Use Mercari for everything outside fashion — toys, electronics, video games, collectibles, and beauty — where Depop buyer traffic barely exists.`,
    whenRunnerUpWins: [
      {
        title: 'Non-Apparel Categories (Electronics, Toys, Collectibles, Home)',
        detail: 'Depop is overwhelmingly a fashion marketplace; listing Nintendo Switch games, Lego sets, or kitchen appliances on Mercari produces 5x–10x faster sell-through.',
      },
      {
        title: 'When Depop Boosted Listings (+8%) Are Enabled',
        detail: `Adding Depop's 8% Boosted fee pushes a $60 sale's fees to ${fmtUsd(r.depop60Boost.totalFees)} (${r.depop60Boost.effectiveFeePct.toFixed(2)}%), making Mercari's flat ${fmtUsd(r.mercari60.totalFees)} (10.0%) cheaper by ${gap(r.mercari60, r.depop60Boost)}.`,
      },
      {
        title: 'Zero Tax-on-Fee Drag & Simple Accounting',
        detail: `Mercari charges $0.00 fee on sales tax and bundles payment processing into one flat 10% line item with $0 ACH payouts, avoiding Depop's ${fmtUsd(r.depop150.taxFeeDrag)} tax-inclusive processing drag on a $150 order.`,
      },
    ],
    whoShouldSkip: [
      'Skip Mercari for vintage tees, hoodies, and streetwear that already match Depop’s core buyer base — you give up 5.68% of revenue at $60 for no traffic benefit.',
      'Skip Depop if you sell consumer electronics, tools, trading cards, or home goods — low category demand will force you into 8% Boosted Listings, making Depop more expensive than Mercari.',
      'Skip Depop Boosted Listings on items already cross-listed to Mercari — once Boosted triggers (+8%), your combined 12.32% Depop fee loses to Mercari’s flat 10%.',
    ],
    faqs: [
      {
        q: 'Is Depop cheaper to sell on than Mercari in 2026?',
        a: `Yes, without Boosted Listings. At $60 (8% tax), Depop deducts ${fmtUsd(r.depop60.totalFees)} (${r.depop60.effectiveFeePct.toFixed(2)}%) vs Mercari's ${fmtUsd(r.mercari60.totalFees)} (10.0%), saving you ${gap(r.depop60, r.mercari60)} per sale.`,
      },
      {
        q: 'Which platform wins if I turn on Depop Boosted Listings?',
        a: `Mercari wins. With Depop Boosted Listings (+8%) active on a $60 order, Depop fees jump to ${fmtUsd(r.depop60Boost.totalFees)} (${r.depop60Boost.effectiveFeePct.toFixed(2)}%), which is ${gap(r.mercari60, r.depop60Boost)} MORE expensive than Mercari's ${fmtUsd(r.mercari60.totalFees)}.`,
      },
      {
        q: 'Can I cross-list the same hoodie on both Depop and Mercari?',
        a: 'Yes, and you should price Mercari roughly 6% higher than Depop to hit the exact same net dollar profit ($56.67 on Mercari vs $53.35 on Depop for a $25 target profit on a $20 COGS item).',
      },
    ],
    relatedGuideSlugs: ['reverse-pricing-for-target-net-profit', 'depop-0-percent-fee-vs-poshmark-20-percent'],
  },
  {
    slug: 'etsy-vs-shopify',
    leftId: 'etsy',
    rightId: 'shopify',
    group: 'Handmade & Owned Store',
    headline: 'Etsy vs Shopify Basic Fees (2026): Per-Order Break-Even Math',
    metaTitle: 'Etsy vs Shopify Fees 2026: Exact Monthly Break-Even Audit',
    metaDescription: `At 20 orders/mo ($60 AOV), Shopify nets ${fmtUsd(r.shopify60.netPayout)} vs Etsy's ${fmtUsd(r.etsy60.netPayout)} (+${gap(r.shopify60, r.etsy60)}). See the exact 10-order break-even and CAC trap.`,
    overallWinnerId: 'shopify',
    runnerUpId: 'etsy',
    uniqueIntro: `At 20 monthly organic orders ($60 AOV, 8% tax, $6 shipping), Shopify Basic beats Etsy by ${gap(r.shopify60, r.etsy60)} per order — deducting ${fmtUsd(r.shopify60.totalFees)} (${r.shopify60.effectiveFeePct.toFixed(2)}%, including its $1.95 share of the $39/mo subscription) vs Etsy's ${fmtUsd(r.etsy60.totalFees)} (${r.etsy60.effectiveFeePct.toFixed(2)}%). If Etsy triggers a 15% Offsite Ad on that same $60 order, Etsy fees spike to ${fmtUsd(r.etsy60Offsite.totalFees)} — making Shopify ${gap(r.shopify60, r.etsy60Offsite)} cheaper per sale.`,
    decisiveVerdict: `Run Shopify Basic once you generate 10+ monthly orders from owned channels (Instagram, TikTok, email, repeat buyers) — at 50 orders/month you save $166.50/mo ($1,998/yr) vs Etsy organic. Stay on Etsy if you rely on marketplace search traffic and would otherwise burn 15%+ of revenue on Meta/Google ads to feed a Shopify store.`,
    whenRunnerUpWins: [
      {
        title: 'New Shops Under 10 Orders/Month (Zero Fixed Overhead)',
        detail: `At 5 monthly orders ($60 AOV), Shopify's $39/mo plan adds $7.80/order (total ${fmtUsd(r.shopify60At5.totalFees)}/order), making Etsy (${fmtUsd(r.etsy60.totalFees)}/order) cheaper by ${gap(r.etsy60, r.shopify60At5)} per order.`,
      },
      {
        title: 'Paid Acquisition Trap (15%+ CAC on Shopify)',
        detail: `If you spend 15% of revenue ($9.00/order) on Meta/Google ads to drive Shopify traffic, your $60 order cost jumps to ${fmtUsd(r.shopify60Cac15.totalFees)} — ${gap(r.etsy60, r.shopify60Cac15)} MORE expensive than Etsy organic (${fmtUsd(r.etsy60.totalFees)}).`,
      },
      {
        title: 'High-Intent Gift & Personalized Search Discovery',
        detail: 'Etsy delivers ready-to-buy shoppers searching for custom gifts and digital downloads with $0 upfront ad spend.',
      },
    ],
    whoShouldSkip: [
      'Skip Shopify Basic if you sell fewer than 10 items a month and have zero email list or social following — paying $39/mo plus paid ads burns cash faster than Etsy’s 10.5% organic fees.',
      'Skip keeping repeat customers on Etsy once you cross $10,000/yr — Etsy locks you into mandatory 12% Offsite Ads (pushing fees above 22% on attributed orders), whereas Shopify owns your customer email forever.',
      'Skip third-party gateways (PayPal-only without Shopify Payments) on Shopify Basic — Shopify tacks on a +2.0% surcharge that wipes out almost half your savings over Etsy.',
    ],
    faqs: [
      {
        q: 'How many monthly orders does it take for Shopify to beat Etsy?',
        a: `On a $60 average order (organic traffic, 8% tax), Shopify's variable card fee is $2.18 vs Etsy's ${fmtUsd(r.etsy60.totalFees)} — saving $4.11/order. Divide the $39/mo Shopify Basic plan by $4.11 and break-even lands at exactly 10 monthly orders.`,
      },
      {
        q: 'How much does Etsy Offsite Ads change the Etsy vs Shopify math?',
        a: `Dramatically. On a $60 sale, a 15% Offsite Ad raises Etsy fees from ${fmtUsd(r.etsy60.totalFees)} to ${fmtUsd(r.etsy60Offsite.totalFees)} (${r.etsy60Offsite.effectiveFeePct.toFixed(2)}%). At 20 orders/mo, Shopify Basic costs just ${fmtUsd(r.shopify60.totalFees)} — saving ${gap(r.shopify60, r.etsy60Offsite)} on every Offsite-attributed order.`,
      },
      {
        q: 'Should I close my Etsy shop when I launch Shopify?',
        a: 'No. Use Etsy as a paid customer-acquisition channel for first-time gift buyers, include a thank-you insert with a 10% repeat-order code for your Shopify store, and shift repeat purchases onto Shopify’s 2.9% + $0.30 rail.',
      },
    ],
    relatedGuideSlugs: ['shopify-vs-marketplace-fees-break-even', 'etsy-offsite-ads-break-even-math'],
  },
  {
    slug: 'ebay-vs-etsy',
    leftId: 'ebay',
    rightId: 'etsy',
    group: 'Handmade & Owned Store',
    headline: 'eBay vs Etsy Seller Fees (2026): 13.6% FVF vs 6.5% + 3% Stack',
    metaTitle: 'eBay vs Etsy Fees 2026: Exact Payout & Offsite Ads Audit',
    metaDescription: `Etsy organic beats eBay by ${gap(r.etsy60, r.ebay60)} on a $60 sale (${fmtUsd(r.etsy60.totalFees)} vs ${fmtUsd(r.ebay60.totalFees)}), unless Etsy Offsite Ads hit (${fmtUsd(r.etsy60Offsite.totalFees)}).`,
    overallWinnerId: 'etsy',
    runnerUpId: 'ebay',
    uniqueIntro: `Etsy organic orders beat eBay Standard at every price tier in 2026. On a $60 sale (8% sales tax, $6 shipping), Etsy's 3-layer stack ($0.20 listing + 6.5% transaction + 3% + $0.25 processing) totals ${fmtUsd(r.etsy60.totalFees)} (${r.etsy60.effectiveFeePct.toFixed(2)}%), leaving ${fmtUsd(r.etsy60.netPayout)} net — compared to eBay's ${fmtUsd(r.ebay60.totalFees)} (${r.ebay60.effectiveFeePct.toFixed(2)}%) and ${fmtUsd(r.ebay60.netPayout)} net, a ${gap(r.etsy60, r.ebay60)} Etsy win.`,
    decisiveVerdict: `List qualifying vintage (20+ years old), handmade goods, craft supplies, and digital printables on Etsy to save ${gap(r.etsy60, r.ebay60)} at $60 and ${gap(r.etsy150, r.ebay150)} at $150 on organic orders. Use eBay for modern resale, electronics, collectibles under 20 years old, or whenever Etsy's mandatory 12%–15% Offsite Ads push effective fees past 22%.`,
    whenRunnerUpWins: [
      {
        title: 'Any Etsy Order Attributed to Offsite Ads (12%–15%)',
        detail: `When an Etsy buyer clicks an Offsite Ad on a $60 order, Etsy fees jump from ${fmtUsd(r.etsy60.totalFees)} to ${fmtUsd(r.etsy60Offsite.totalFees)} (25.48%) — making eBay (${fmtUsd(r.ebay60.totalFees)}) cheaper by ${gap(r.ebay60, r.etsy60Offsite)}.`,
      },
      {
        title: 'Modern Resale, Electronics & Collectibles Under 20 Years Old',
        detail: 'Etsy strictly prohibits reselling non-vintage mass-produced items; eBay allows everything from used laptops to modern action figures with zero policy-suspension risk.',
      },
      {
        title: 'Zero Upfront Listing Renewal Fees on Slow-Moving Stock',
        detail: 'eBay gives non-store sellers 250 free monthly insertions, whereas Etsy charges $0.20 every 4 months per listing regardless of whether the item sells.',
      },
    ],
    whoShouldSkip: [
      'Skip Etsy entirely if you resell thrift-store electronics, modern brand-name apparel, or retail arbitrage — Etsy’s automated policy sweeps permanently suspend non-handmade/non-vintage shops.',
      'Skip eBay for handmade personalized gifts, digital templates, and curated 20+ year vintage decor — eBay’s 15%+ effective fee (with tax drag) and bargain-hunter audience under-monetize craft items.',
      'Skip Etsy on sub-$10 physical trinkets — the combined $0.45 fixed fee ($0.20 listing + $0.25 payment) eats 4.5%+ before commissions even start.',
    ],
    faqs: [
      {
        q: 'Which takes a bigger cut in 2026: eBay or Etsy?',
        a: `On organic sales, eBay takes significantly more: ${fmtUsd(r.ebay60.totalFees)} (${r.ebay60.effectiveFeePct.toFixed(2)}%) vs Etsy's ${fmtUsd(r.etsy60.totalFees)} (${r.etsy60.effectiveFeePct.toFixed(2)}%) on a $60 sale. However, if Etsy attributes the sale to an Offsite Ad (+15%), Etsy jumps to ${fmtUsd(r.etsy60Offsite.totalFees)} and becomes more expensive than eBay.`,
      },
      {
        q: 'Do both eBay and Etsy charge fees on sales tax?',
        a: `Yes, but eBay's tax drag is nearly 5x larger. eBay applies its full 13.6% Final Value Fee to sales tax (${fmtUsd(r.ebay60.taxFeeDrag)} on $60 at 8% tax), whereas Etsy only applies its 3.0% payment processing fee to sales tax (${fmtUsd(r.etsy60.taxFeeDrag)} on $60).`,
      },
      {
        q: 'Should vintage sellers list on eBay or Etsy?',
        a: 'List curated aesthetic vintage (mid-century decor, vintage jewelry, 1980s–1990s clothing) on Etsy first for higher selling prices and ~5% lower organic fees; list branded collectibles, cameras, and electronics on eBay for deeper search demand.',
      },
    ],
    relatedGuideSlugs: ['etsy-offsite-ads-break-even-math', 'ebay-sales-tax-fee-trap-2026'],
  },
  {
    slug: 'ebay-vs-amazon',
    leftId: 'ebay',
    rightId: 'amazon',
    group: 'High-Volume Retail',
    headline: 'eBay vs Amazon Seller Fees (2026): 13.6% + Tax vs 15% + $0.99',
    metaTitle: 'eBay vs Amazon Fees 2026: Which Nets More Profit?',
    metaDescription: `On a $60 item (8% tax), eBay nets ${fmtUsd(r.ebay60.netPayout)} vs Amazon Individual's ${fmtUsd(r.amazon60.netPayout)} (+${gap(r.ebay60, r.amazon60)} eBay). Full $30/$60/$150 + Pro Plan breakdown.`,
    overallWinnerId: 'ebay',
    runnerUpId: 'amazon',
    uniqueIntro: `eBay edges out Amazon Individual on seller payout across every standard price tier in 2026. On a $60 sale (8% sales tax, $6 shipping), eBay deducts ${fmtUsd(r.ebay60.totalFees)} (${r.ebay60.effectiveFeePct.toFixed(2)}%) for a ${fmtUsd(r.ebay60.netPayout)} net payout, compared to Amazon Individual's ${fmtUsd(r.amazon60.totalFees)} (${r.amazon60.effectiveFeePct.toFixed(2)}%, including the $0.99 per-item fee) and ${fmtUsd(r.amazon60.netPayout)} net — a ${gap(r.ebay60, r.amazon60)} eBay lead.`,
    decisiveVerdict: `Sell used, one-off, vintage, or unbranded items under 40 units/month on eBay: you save ${gap(r.ebay60, r.amazon60)} at $60, avoid Amazon's $0.99 per-unit fee and brand gating, and get paid in 1–2 days instead of 14 days. Choose Amazon Professional ($39.99/mo) strictly for replenishable UPC-barcoded SKUs clearing 41+ units/month where Prime volume dominates.`,
    whenRunnerUpWins: [
      {
        title: 'Consumer Electronics & PC Hardware (8% Amazon Referral)',
        detail: 'Amazon slashes its referral fee to 8.0% on personal computers and consumer electronics (excluding sales tax), decisively undercutting eBay’s 13.6% + tax-inclusive FVF.',
      },
      {
        title: 'High-Tax States on Amazon Professional Plan (41+ Orders/Mo)',
        detail: `At 50 orders/month, Amazon Pro ($39.99/50 = $0.80/order) trims $60 fees to ${fmtUsd(r.amazon60Pro50.totalFees)} with $0.00 tax-on-fee drag; in 10.25% sales tax states, eBay ($9.40) and Amazon Pro converge within $0.40.`,
      },
      {
        title: 'High-Velocity Replenishable Branded Products',
        detail: 'Prime search conversion on commodity UPC products routinely runs 3x–5x higher than eBay, offsetting the 15% referral fee through sheer unit velocity.',
      },
    ],
    whoShouldSkip: [
      'Skip Amazon Individual ($0.99/item) for casual reselling — combining 15% referral + $0.99/unit produces an 18.30% effective fee on a $30 item before FBA or shipping.',
      'Skip Amazon for one-of-a-kind used items without UPC barcodes — brand-gating approvals, IP complaints, and 14-day payout holds cripple solo resellers.',
      'Skip eBay for brand-new replenishable consumer electronics where Amazon’s 8% referral tier saves 7%+ per unit.',
    ],
    faqs: [
      {
        q: 'Are eBay fees lower than Amazon fees in 2026?',
        a: `For most standard categories, yes. At $60 (8% tax), eBay Standard takes ${fmtUsd(r.ebay60.totalFees)} (${r.ebay60.effectiveFeePct.toFixed(2)}%) vs Amazon Individual's ${fmtUsd(r.amazon60.totalFees)} (${r.amazon60.effectiveFeePct.toFixed(2)}%) and Amazon Pro at 50 orders/mo (${fmtUsd(r.amazon60Pro50.totalFees)}).`,
      },
      {
        q: 'Why is the fee gap between eBay and Amazon smaller than the 13.6% vs 15% headline?',
        a: `Sales tax. eBay charges 13.6% on buyer sales tax (${fmtUsd(r.ebay60.taxFeeDrag)} extra on $60 at 8% tax), bringing its true effective rate to ${r.ebay60.effectiveFeePct.toFixed(2)}%. Amazon excludes sales tax from its 15% referral base, narrowing the real gap to ${gap(r.ebay60, r.amazon60)}.`,
      },
      {
        q: 'When does Amazon Professional beat Amazon Individual?',
        a: 'At exactly 41 monthly orders ($39.99 / $0.99 = 40.4). Below 41 units/month, Individual saves money; at 41+ units/month, Professional saves $0.99 on every additional sale and unlocks Buy Box eligibility.',
      },
    ],
    relatedGuideSlugs: ['amazon-individual-vs-professional-41-order-rule', 'ebay-sales-tax-fee-trap-2026'],
  },
  {
    slug: 'poshmark-vs-mercari',
    leftId: 'poshmark',
    rightId: 'mercari',
    group: 'Resale & Apparel',
    headline: 'Poshmark vs Mercari Seller Fees (2026): Flat 20% vs Flat 10%',
    metaTitle: 'Poshmark vs Mercari Fees 2026: Exact Payout Comparison',
    metaDescription: `Mercari's flat 10% fee beats Poshmark's 20% by ${gap(r.mercari60, r.posh60)} on a $60 sale (${fmtUsd(r.mercari60.netPayout)} vs ${fmtUsd(r.posh60.netPayout)}). Full $30/$60/$150 audit.`,
    overallWinnerId: 'mercari',
    runnerUpId: 'poshmark',
    shippingContextNote:
      'Uniform table deducts $6 seller shipping on both platforms. If a Poshmark buyer pays the $7.97 label ($0 seller postage) while a Mercari seller offers free $6 shipping, both platforms tie at exactly $48.00 net on a $60 sale — and Mercari wins at every price above $60.',
    uniqueIntro: `Mercari cuts Poshmark's selling fee literally in half in 2026: 10.0% flat with $0 ACH payouts vs Poshmark's 20.0% flat ($2.95 minimum under $15). On a $60 item with $6 shipping, Mercari deducts ${fmtUsd(r.mercari60.totalFees)} and nets ${fmtUsd(r.mercari60.netPayout)}, while Poshmark deducts ${fmtUsd(r.posh60.totalFees)} and nets ${fmtUsd(r.posh60.netPayout)} — putting ${gap(r.mercari60, r.posh60)} more cash in your bank account on Mercari.`,
    decisiveVerdict: `List lightweight clothing, shoes under 2 lbs, handbags, beauty, and accessories on Mercari to save ${gap(r.mercari30, r.posh30)} at $30, ${gap(r.mercari60, r.posh60)} at $60, and ${gap(r.mercari150, r.posh150)} at $150. Reserve Poshmark strictly for heavy 3–5 lb coats and bundles under $60 where Poshmark's $7.97 up-to-5-lb Priority label undercuts Mercari's weight-tiered postage.`,
    whenRunnerUpWins: [
      {
        title: 'Heavy 3–5 lb Packages Priced Under $60',
        detail: 'Mercari shipping jumps to $12–$15+ once a box crosses 3 lbs; Poshmark’s buyer-paid $7.97 Priority Mail label up to 5 lbs protects your net payout on heavy boots and jeans bundles.',
      },
      {
        title: 'No Buyer-Side Checkout Fee Sticker Shock',
        detail: 'Mercari adds a 3.6% Buyer Protection fee at buyer checkout; Poshmark hides its 20% fee entirely on the seller side, which keeps listed sticker prices cleaner for luxury buyers.',
      },
      {
        title: 'High-End Women’s Closet Bundles',
        detail: 'Poshmark’s built-in bundle builder lets one buyer combine 3–5 closet pieces under a single $7.97 Priority label.',
      },
    ],
    whoShouldSkip: [
      'Skip Poshmark for any single item priced $65+ weighing under 2 lbs — Poshmark’s 20% cut costs $6.50 to $15.00+ more than Mercari’s 10% flat fee.',
      'Skip Poshmark for sub-$15 flips — $2.95 flat on a $12 top is 24.6% vs $1.20 (10%) on Mercari.',
      'Skip Mercari’s $2.00 Instant Pay button — wait 2–3 business days for the $0.00 ACH deposit so you keep the full 10-point fee advantage.',
    ],
    faqs: [
      {
        q: 'How much cheaper is Mercari than Poshmark in 2026?',
        a: `Exactly 10 percentage points cheaper on sales of $15 or more. On equal $6 shipping, Mercari saves ${gap(r.mercari30, r.posh30)} at $30, ${gap(r.mercari60, r.posh60)} at $60, and ${gap(r.mercari150, r.posh150)} at $150.`,
      },
      {
        q: 'What if the buyer pays shipping on Poshmark ($0 seller postage) vs free $6 shipping on Mercari?',
        a: `At $60, the two tie to the penny: Poshmark nets $60 - $12 = $48.00 and Mercari nets $60 - $6 fee - $6 label = $48.00. Above $60, Mercari wins even when covering free shipping; if the buyer pays shipping on Mercari too, Mercari wins at every price.`,
      },
      {
        q: 'Do Mercari or Poshmark charge seller fees on sales tax?',
        a: 'Neither platform charges seller fees on buyer sales tax ($0.00 tax-on-fee drag on both). Note that Mercari does include buyer-paid shipping in its 10% fee base, while Poshmark excludes its $7.97 label.',
      },
    ],
    relatedGuideSlugs: ['depop-0-percent-fee-vs-poshmark-20-percent', 'reverse-pricing-for-target-net-profit'],
  },
  {
    slug: 'depop-vs-ebay',
    leftId: 'depop',
    rightId: 'ebay',
    group: 'Resale & Apparel',
    headline: 'Depop vs eBay Seller Fees (2026): 0% Seller Fee vs 13.6% + Tax',
    metaTitle: 'Depop vs eBay Fees 2026: Save $6.62 on a $60 Sale',
    metaDescription: `Depop nets ${fmtUsd(r.depop60.netPayout)} vs eBay's ${fmtUsd(r.ebay60.netPayout)} on a $60 sale (+${gap(r.depop60, r.ebay60)} Depop). See exact $30/$60/$150 fees and sneaker rules.`,
    overallWinnerId: 'depop',
    runnerUpId: 'ebay',
    uniqueIntro: `Depop saves sellers more than 10 percentage points per apparel order compared to eBay Standard in 2026. On a $60 sale (8% sales tax, $6 shipping), Depop deducts only ${fmtUsd(r.depop60.totalFees)} (${r.depop60.effectiveFeePct.toFixed(2)}%) and nets ${fmtUsd(r.depop60.netPayout)}, while eBay deducts ${fmtUsd(r.ebay60.totalFees)} (${r.ebay60.effectiveFeePct.toFixed(2)}%, including ${fmtUsd(r.ebay60.taxFeeDrag)} tax drag) and nets ${fmtUsd(r.ebay60.netPayout)} — a ${gap(r.depop60, r.ebay60)} Depop win.`,
    decisiveVerdict: `Always list vintage tees, streetwear, hoodies, and trendy denim on Depop first: you keep ${gap(r.depop30, r.ebay30)} more at $30, ${gap(r.depop60, r.ebay60)} more at $60, and ${gap(r.depop150, r.ebay150)} more at $150. Send non-fashion gear, authenticated $150+ sneakers, and slow-moving vintage menswear to eBay for global buyer liquidity.`,
    whenRunnerUpWins: [
      {
        title: 'Authenticated Sneakers ($150+) & High-Risk Luxury Fraud Protection',
        detail: `eBay drops sneaker fees to 8.0% ($150+ = ${fmtUsd(r.ebaySneaker150.totalFees)} fee) AND includes Authenticity Guarantee inspection, protecting sellers against fake-swap returns that Depop lacks.`,
      },
      {
        title: 'Non-Apparel & Hard-to-Find Vintage Collectibles',
        detail: 'Cameras, video games, car parts, tools, and sports cards sell rapidly on eBay’s 130M-buyer search engine and almost never move on Depop.',
      },
      {
        title: 'International Demand via eBay International Shipping (EIS)',
        detail: 'eBay handles customs, duties, and international return liability automatically once your package reaches the US EIS hub.',
      },
    ],
    whoShouldSkip: [
      'Skip eBay for $25–$100 Gen-Z streetwear and vintage apparel — paying 15.35% effective fees (plus 5% Promoted Listings = 20.75%) surrenders $6.62 to $9.86 per item vs Depop.',
      'Skip Depop for any non-fashion item or $300+ hype sneakers where eBay’s Authenticity Guarantee prevents chargeback fraud.',
      'Skip stacking Depop Boosted Listings (+8%) on slow items without checking eBay sell-through — a fast organic eBay sale often beats sitting 90 days on Depop.',
    ],
    faqs: [
      {
        q: 'How much more profit do I keep on Depop vs eBay?',
        a: `On standard $6 shipping and 8% sales tax, Depop nets ${gap(r.depop30, r.ebay30)} more at $30, ${gap(r.depop60, r.ebay60)} more at $60, and ${gap(r.depop150, r.ebay150)} more at $150 than eBay Standard.`,
      },
      {
        q: 'Why is eBay’s sales-tax fee drag so much higher than Depop’s?',
        a: `Both platforms charge processing on tax-inclusive totals, but Depop only applies 3.3% (${fmtUsd(r.depop60.taxFeeDrag)} on $60 at 8% tax), whereas eBay applies its entire 13.6% Final Value Fee (${fmtUsd(r.ebay60.taxFeeDrag)} on $60 — 4x higher).`,
      },
      {
        q: 'Where should I sell $200 Jordan sneakers: Depop or eBay?',
        a: 'eBay. Even though Depop’s 3.3% + $0.45 fee is slightly lower than eBay’s 8.0% sneaker tier, eBay’s Authenticity Guarantee eliminates "item not as described" swap scams on high-value footwear.',
      },
    ],
    relatedGuideSlugs: ['ebay-sales-tax-fee-trap-2026', 'depop-0-percent-fee-vs-poshmark-20-percent'],
  },
  {
    slug: 'etsy-vs-amazon',
    leftId: 'etsy',
    rightId: 'amazon',
    group: 'Handmade & Owned Store',
    headline: 'Etsy vs Amazon Seller Fees (2026): Organic Craft vs 15% Referral',
    metaTitle: 'Etsy vs Amazon Fees 2026: Exact Seller Payout Math',
    metaDescription: `Etsy organic beats Amazon Individual by ${gap(r.etsy60, r.amazon60)} on a $60 order (${fmtUsd(r.etsy60.totalFees)} vs ${fmtUsd(r.amazon60.totalFees)}). Compare Offsite Ads vs Pro Plan.`,
    overallWinnerId: 'etsy',
    runnerUpId: 'amazon',
    uniqueIntro: `Etsy beats Amazon on pure selling fees across every organic order tier in 2026. On a $60 item (8% sales tax, $6 shipping), Etsy organic deducts ${fmtUsd(r.etsy60.totalFees)} (${r.etsy60.effectiveFeePct.toFixed(2)}%) for a ${fmtUsd(r.etsy60.netPayout)} payout, while Amazon Individual deducts ${fmtUsd(r.amazon60.totalFees)} (${r.amazon60.effectiveFeePct.toFixed(2)}%) for ${fmtUsd(r.amazon60.netPayout)} — saving ${gap(r.etsy60, r.amazon60)} per order on Etsy.`,
    decisiveVerdict: `Keep handmade, personalized, and digital products on Etsy to save ${gap(r.etsy30, r.amazon30)} at $30, ${gap(r.etsy60, r.amazon60)} at $60, and ${gap(r.etsy150, r.amazon150)} at $150 versus Amazon Individual. Switch to Amazon Professional ($39.99/mo, or Amazon Handmade at 15% flat) only when you produce standardized repeatable SKUs at 41+ units/month and want Prime-speed volume.`,
    whenRunnerUpWins: [
      {
        title: 'Etsy Orders Hit by 12%–15% Offsite Ads',
        detail: `A 15% Etsy Offsite Ad pushes $60 fees to ${fmtUsd(r.etsy60Offsite.totalFees)} (25.48%) — making Amazon Individual (${fmtUsd(r.amazon60.totalFees)}) cheaper by ${gap(r.amazon60, r.etsy60Offsite)} and Amazon Pro at 50 orders/mo (${fmtUsd(r.amazon60Pro50.totalFees)}) cheaper by ${gap(r.amazon60Pro50, r.etsy60Offsite)}.`,
      },
      {
        title: 'High-Volume Standardized Goods With FBA Fulfillment',
        detail: 'Amazon Prime 2-day badges lift conversion rates on repeatable gifts, candles, and home accessories far past Etsy’s ceilings once your unit economics support FBA pick-and-pack.',
      },
      {
        title: 'Zero Listing Renewal Fees on Large Catalogs',
        detail: 'Amazon does not charge $0.20 every 4 months to keep unsold SKUs active, helping high-SKU brands avoid listing-fee bleed.',
      },
    ],
    whoShouldSkip: [
      'Skip Amazon if your products require custom engraving, buyer-uploaded photos, or made-to-order personalization — Amazon’s strict late-shipment metrics and automatic refunds punish bespoke makers.',
      'Skip Etsy if you sell mass-manufactured private-label or wholesale goods — Etsy’s creativity standards prohibit generic resale and risk sudden shop suspension.',
      'Skip running both Etsy Offsite Ads and Amazon PPC without tracking blended margin — both platforms can easily exceed 25% total marketing + fee take on sub-$30 items.',
    ],
    faqs: [
      {
        q: 'Which has lower seller fees in 2026: Etsy or Amazon?',
        a: `Etsy organic is roughly 5%–6% cheaper than Amazon: ${fmtUsd(r.etsy60.totalFees)} (${r.etsy60.effectiveFeePct.toFixed(2)}%) vs Amazon Individual's ${fmtUsd(r.amazon60.totalFees)} (${r.amazon60.effectiveFeePct.toFixed(2)}%) or Amazon Pro's ${fmtUsd(r.amazon60Pro50.totalFees)} at 50 orders/mo.`,
      },
      {
        q: 'Does Amazon Handmade waive the $39.99/mo Professional fee?',
        a: 'Approved Amazon Handmade artisans receive a fee waiver on the $39.99/mo Professional subscription, but still pay the 15% referral fee ($9.00 on $60) — which remains $2.71 higher than Etsy’s organic $6.29 fee.',
      },
      {
        q: 'When does Amazon beat Etsy on net profit?',
        a: `Whenever Etsy charges 15% Offsite Ads (${fmtUsd(r.etsy60Offsite.totalFees)} on $60 vs Amazon's ${fmtUsd(r.amazon60.totalFees)}), or when Amazon Prime volume lets you sell 3x–5x more standardized units per month.`,
      },
    ],
    relatedGuideSlugs: ['etsy-offsite-ads-break-even-math', 'amazon-individual-vs-professional-41-order-rule'],
  },
  {
    slug: 'shopify-vs-ebay',
    leftId: 'shopify',
    rightId: 'ebay',
    group: 'High-Volume Retail',
    headline: 'Shopify Basic vs eBay Fees (2026): 2.9% + $39/mo vs 13.6% + Tax',
    metaTitle: 'Shopify vs eBay Fees 2026: Exact Break-Even Volume Audit',
    metaDescription: `At 20 orders/mo ($60 AOV), Shopify nets ${fmtUsd(r.shopify60.netPayout)} vs eBay's ${fmtUsd(r.ebay60.netPayout)} (+${gap(r.shopify60, r.ebay60)}). See the exact 6-order break-even & ad-cost test.`,
    overallWinnerId: 'shopify',
    runnerUpId: 'ebay',
    uniqueIntro: `At 20 monthly organic orders ($60 AOV, 8% tax, $6 shipping), Shopify Basic beats eBay by ${gap(r.shopify60, r.ebay60)} per order — charging ${fmtUsd(r.shopify60.totalFees)} (${r.shopify60.effectiveFeePct.toFixed(2)}%, including $1.95/order subscription share) versus eBay's ${fmtUsd(r.ebay60.totalFees)} (${r.ebay60.effectiveFeePct.toFixed(2)}%). At $150 AOV, Shopify's lead expands to ${gap(r.shopify150, r.ebay150)} per order.`,
    decisiveVerdict: `Move repeat buyers and social/content traffic to Shopify Basic the moment you clear 6+ monthly organic orders ($60 AOV) — at 50 orders/month you save $312.50/mo ($3,750/yr) in eBay Final Value Fees. Keep one-off used flips and zero-audience inventory on eBay, where organic search saves you from paying 15%–25% in Meta/Google ad spend.`,
    whenRunnerUpWins: [
      {
        title: 'Low-Volume Sellers Under 6 Monthly Orders',
        detail: `At 5 orders/month ($60 AOV), Shopify's $39/mo subscription adds $7.80/order (total ${fmtUsd(r.shopify60At5.totalFees)}), making eBay (${fmtUsd(r.ebay60.totalFees)}) cheaper by ${gap(r.ebay60, r.shopify60At5)} per order.`,
      },
      {
        title: 'Paid Traffic Dependency (15%+ Ad CAC on Shopify)',
        detail: `If driving buyers to Shopify costs 15% of revenue ($9.00/order), Shopify's $60 order cost leaps to ${fmtUsd(r.shopify60Cac15.totalFees)} — ${gap(r.ebay60, r.shopify60Cac15)} MORE expensive than eBay's ${fmtUsd(r.ebay60.totalFees)}.`,
      },
      {
        title: 'One-of-a-Kind Vintage, Used Electronics & Auto Parts',
        detail: 'Running paid ads to single-quantity used items destroys ROAS; eBay’s built-in search intent monetizes one-off inventory with zero ad setup.',
      },
    ],
    whoShouldSkip: [
      'Skip Shopify if you resell thrifted one-offs and have no organic audience — $39/mo plus paid customer acquisition loses to eBay every single month.',
      'Skip keeping a repeat-purchase niche brand solely on eBay — paying 15.35% on repeat customers who already know your name costs $3,750/year at just 50 orders/month.',
      'Skip eBay Promoted Listings (+5% to +10%) on branded items you could funnel to a Shopify store with a $0 email newsletter.',
    ],
    faqs: [
      {
        q: 'How many monthly sales does Shopify need to beat eBay on fees?',
        a: `On a $60 order (8% tax, organic traffic), Shopify's variable card fee is $2.18 vs eBay's ${fmtUsd(r.ebay60.totalFees)} — saving $7.03 per sale. Covering the $39/mo Basic plan takes just 6 monthly orders ($29/mo annual takes 5 orders).`,
      },
      {
        q: 'How much does Shopify save vs eBay at 50 orders per month?',
        a: `At 50 organic orders/month ($60 AOV), Shopify Basic costs ${fmtUsd(r.shopify60At50.totalFees)}/order ($148.00/mo total) vs eBay's ${fmtUsd(r.ebay60.totalFees)}/order ($460.50/mo total) — saving $312.50/month or $3,750/year.`,
      },
      {
        q: 'Why can eBay still be more profitable than Shopify?',
        a: `Customer acquisition cost. eBay brings organic buyers searching exact part numbers and brands; if you must pay 15% ($9.00 on $60) in Meta/Google ads on Shopify, Shopify's total cost (${fmtUsd(r.shopify60Cac15.totalFees)}) exceeds eBay's ${fmtUsd(r.ebay60.totalFees)}.`,
      },
    ],
    relatedGuideSlugs: ['shopify-vs-marketplace-fees-break-even', 'ebay-sales-tax-fee-trap-2026'],
  },
  {
    slug: 'amazon-vs-shopify',
    leftId: 'amazon',
    rightId: 'shopify',
    group: 'High-Volume Retail',
    headline: 'Amazon vs Shopify Basic Fees (2026): 15% Referral vs 2.9% + $39/mo',
    metaTitle: 'Amazon vs Shopify Fees 2026: Exact Profit & CAC Audit',
    metaDescription: `At 20 orders/mo ($60 AOV), Shopify nets ${fmtUsd(r.shopify60.netPayout)} vs Amazon's ${fmtUsd(r.amazon60.netPayout)} (+${gap(r.shopify60, r.amazon60)}). Compare 41-order Pro Plan & ad spend.`,
    overallWinnerId: 'shopify',
    runnerUpId: 'amazon',
    uniqueIntro: `Shopify Basic beats Amazon on transaction fees by a wide margin once you drive your own traffic. At 20 monthly orders ($60 AOV, 8% tax, $6 shipping), Shopify deducts ${fmtUsd(r.shopify60.totalFees)} (${r.shopify60.effectiveFeePct.toFixed(2)}%) and nets ${fmtUsd(r.shopify60.netPayout)}, while Amazon Individual deducts ${fmtUsd(r.amazon60.totalFees)} (${r.amazon60.effectiveFeePct.toFixed(2)}%) and nets ${fmtUsd(r.amazon60.netPayout)} — a ${gap(r.shopify60, r.amazon60)} Shopify win that hits ${gap(r.shopify150, r.amazon150)} at $150.`,
    decisiveVerdict: `Build on Shopify Basic for brand-owned DTC products with email, creator, or organic search traffic: at 50 orders/month ($60 AOV), Shopify (${fmtUsd(r.shopify60At50.totalFees)}/order) beats Amazon Professional (${fmtUsd(r.amazon60Pro50.totalFees)}/order) by ${gap(r.shopify60At50, r.amazon60Pro50)} per order ($342/mo saved). Use Amazon only when Prime search demand lets you acquire net-new buyers cheaper than Meta/Google ads.`,
    whenRunnerUpWins: [
      {
        title: 'Zero-Audience Launch Where Paid Ads Exceed 15% ACoS/CAC',
        detail: `At 20 orders/month ($60 AOV), paying 15% Meta/Google CAC on Shopify pushes total cost to ${fmtUsd(r.shopify60Cac15.totalFees)}/order — ${gap(r.amazon60, r.shopify60Cac15)} MORE expensive than an organic Amazon sale (${fmtUsd(r.amazon60.totalFees)}).`,
      },
      {
        title: 'Consumer Electronics (8% Amazon Referral) With Prime Logistics',
        detail: 'Amazon’s 8% electronics referral tier combined with FBA’s discounted 2-day fulfillment often beats self-shipping + paid acquisition on Shopify.',
      },
      {
        title: 'Both Subscriptions Cost $39–$39.99/Mo at Scale',
        detail: 'Amazon Professional ($39.99/mo) and Shopify Basic ($39/mo) have virtually identical monthly fixed costs — the entire spread comes down to Amazon’s 15% referral fee vs your Shopify marketing CAC.',
      },
    ],
    whoShouldSkip: [
      'Skip Shopify if you sell generic commodity gadgets with no brand moat and plan to buy cold Meta/TikTok traffic — high CAC will exceed Amazon’s 15% referral fee.',
      'Skip Amazon if your product relies on repeat refills (coffee, skincare, supplements) — Amazon blocks direct customer email marketing, forcing you to pay 15% (plus PPC) on every reorder forever.',
      'Skip Amazon Individual ($0.99/unit) once you hit 41 orders/month — switching to Amazon Pro ($39.99/mo) immediately saves money on every unit.',
    ],
    faqs: [
      {
        q: 'How much cheaper is Shopify than Amazon per order in 2026?',
        a: `On a $60 organic order (8% tax) at 50 monthly orders, Shopify Basic costs ${fmtUsd(r.shopify60At50.totalFees)} (${r.shopify60At50.effectiveFeePct.toFixed(2)}%) vs Amazon Pro's ${fmtUsd(r.amazon60Pro50.totalFees)} (${r.amazon60Pro50.effectiveFeePct.toFixed(2)}%) — saving ${gap(r.shopify60At50, r.amazon60Pro50)} per order, or $342/month.`,
      },
      {
        q: 'When does Amazon beat Shopify on total profitability?',
        a: `Whenever your Shopify paid acquisition cost (CAC) exceeds roughly 11.4% of order value on a $60 item (at 50 orders/mo). Above 11.4% CAC, Shopify's 2.9% + $0.30 + sub + ad spend costs more than an organic 15% Amazon sale.`,
      },
      {
        q: 'Does Amazon charge fees on sales tax like Shopify Payments does?',
        a: `No. Amazon excludes sales tax from its 15% referral fee ($0.00 drag), while Shopify Payments charges 2.9% on tax-inclusive card totals (${fmtUsd(r.shopify60.taxFeeDrag)} on $60 at 8% tax) — a minor factor compared to the 12.1-point headline fee gap.`,
      },
    ],
    relatedGuideSlugs: ['shopify-vs-marketplace-fees-break-even', 'amazon-individual-vs-professional-41-order-rule'],
  },
];

export const COMPARISONS: ComparisonRecord[] = RAW_COMPARISONS.map((spec) => {
  const rows = computeRows(spec.leftId, spec.rightId);
  return {
    ...spec,
    left: MARKETPLACE_BY_ID[spec.leftId],
    right: MARKETPLACE_BY_ID[spec.rightId],
    overallWinner: MARKETPLACE_BY_ID[spec.overallWinnerId],
    runnerUp: MARKETPLACE_BY_ID[spec.runnerUpId],
    rows,
    benchmark60: rows[1],
    auditDate: DATA_AUDIT_DATE,
  };
});

export const COMPARISON_BY_SLUG: Record<string, ComparisonRecord> = Object.fromEntries(
  COMPARISONS.map((c) => [c.slug, c])
);

export function getComparisonsForMarketplace(id: MarketplaceId): ComparisonRecord[] {
  return COMPARISONS.filter((c) => c.leftId === id || c.rightId === id);
}
