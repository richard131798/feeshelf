import { SITE } from '../config/site';
import {
  DATA_AUDIT_DATE,
  MARKETPLACE_BY_ID,
  calculateMarketplaceFee,
  compareAllMarketplaces,
  fmtUsd,
  type FeeInput,
  type MarketplaceId,
} from '../data/marketplaces';

export type SupportedLang = 'ja' | 'es';

export interface HreflangLink {
  lang: 'en' | 'ja' | 'es' | 'x-default';
  href: string;
}

function normalizePath(path: string): string {
  const clean = String(path || '/').trim().replace(/^https?:\/\/[^/]+/i, '');
  const withLead = clean.startsWith('/') ? clean : `/${clean}`;
  if (withLead === '/') return '/';
  return withLead.endsWith('/') ? withLead : `${withLead}/`;
}

/**
 * Builds strict bidirectional hreflang links using exact https://feeshelf.com/.../ canonical URLs.
 */
export function buildHreflang(enPath: string, jaPath: string, esPath: string): HreflangLink[] {
  const base = SITE.url.replace(/\/+$/, '');
  const enHref = `${base}${normalizePath(enPath)}`;
  const jaHref = `${base}${normalizePath(jaPath)}`;
  const esHref = `${base}${normalizePath(esPath)}`;
  return [
    { lang: 'en', href: enHref },
    { lang: 'ja', href: jaHref },
    { lang: 'es', href: esHref },
    { lang: 'x-default', href: enHref },
  ];
}

export function localizedCalcPath(lang: SupportedLang, slug: string): string {
  return `/${lang}/${slug}-fee-calculator/`;
}

export interface LocalizedMarketplaceContent {
  displayName: string;
  badgeText: string;
  headlineRate: string;
  shortRate: string;
  payoutSpeed: string;
  trafficModel: string;
  uniqueIntro: string;
  hiddenTrapLabel: string;
  hiddenTrapDetail: string;
  bestFor: string;
  whoShouldSkip: string;
  categoryNotes: { category: string; rate: string; note: string }[];
  faqs: { q: string; a: string }[];
}

export const LOCALIZED_MARKETPLACES: Record<SupportedLang, Record<MarketplaceId, LocalizedMarketplaceContent>> = {
  ja: {
    depop: {
      displayName: 'Depop（米国）',
      badgeText: '米国出品手数料 0%',
      headlineRate: '出品手数料 0% + 決済 3.3% + $0.45',
      shortRate: '0% + 3.3%',
      payoutSpeed: '配達完了後 2〜3営業日',
      trafficModel: 'Z世代・ヴィンテージ古着・ストリート系アプリ',
      uniqueIntro:
        '米国Depopは2024年に従来の10%出品者手数料を廃止し、2026年も標準出品手数料0%を維持しています。負担するのは決済処理手数料（3.3% + $0.45）のみのため、$60のパーカー（米国売上税8%）でも手数料はわずか$2.59（実質4.3%）に収まり、Poshmark（$12.00）より1取引あたり$9.41多く手元に残ります。',
      hiddenTrapLabel: 'Boosted Listings（+8%）と米国売上税への課金',
      hiddenTrapDetail:
        '基本の販売手数料は0%ですが、Boosted Listingsをオンにすると商品価格＋送料の8%が追加されます。さらに決済手数料3.3%＋$0.45は購入者が支払う米国売上税（Sales Tax）を含めた合計金額に対して課金されます。',
      bestFor: 'ヴィンテージ古着、Y2Kファッション、日本の裏原・ストリート系ブランド（$25〜$120帯）の越境・米国転売。',
      whoShouldSkip:
        '家電・カメラ・自動車パーツ・大型日用品を扱う出品者はDepopを避けるべきです。購入層がファッションに特化しているため回転率が低く、販促のBoosted（8%）を使うと利益が一気に削られます。',
      categoryNotes: [
        { category: '米国・標準出品（全カテゴリー）', rate: '0% + 3.3% + $0.45', note: '決済手数料は商品価格＋送料＋米国売上税の合計に適用されます。' },
        { category: 'Boosted Listings（任意広告）', rate: '+8.0% + 3.3% + $0.45', note: '広告クリックから28日以内に購入された場合のみ8%が加算されます。' },
        { category: '米国以外のアカウント基準', rate: '0%（UK）/ 10%（その他）', note: '本計算機は米国Depop Payments（USD建て・3.3%+$0.45）を基準にしています。' },
      ],
      faqs: [
        {
          q: '2026年も米国Depopの出品手数料は本当に0%ですか？',
          a: 'はい。2024年7月以降に作成された米国リスティングは販売手数料0%です。ただしDepop Paymentsの決済手数料（売上税・送料込み総額の3.3%＋$0.45）は毎回発生し、Boosted Listings利用時のみ追加8%がかかります。',
        },
        {
          q: '$60の古着を売る場合、DepopとPoshmarkで手取りはいくら違いますか？',
          a: '米国売上税8%・送料無料（出品者送料$6負担）の条件で、Depopの手数料は$2.59、Poshmarkは$12.00（20%）です。1着売るだけでDepopの方が$9.41多く手取りが残ります。',
        },
        {
          q: 'Depopの手数料は購入者の米国売上税（Sales Tax）にもかかりますか？',
          a: 'はい。3.3%の決済処理手数料は「商品価格＋購入者負担送料＋州売上税」の決済総額に対して計算されます。売上税9.5%のカリフォルニア州向け注文では、税金分だけで手数料が約$0.19〜$0.31上乗せされます。',
        },
      ],
    },
    ebay: {
      displayName: 'eBay（米国輸出）',
      badgeText: '世界最大級の越境市場',
      headlineRate: '13.6% + $0.40（商品＋送料＋米国売上税）',
      shortRate: '13.6% + $0.40',
      payoutSpeed: '1〜2営業日（Managed Payments）',
      trafficModel: '世界1.3億人超のアクティブ購入者による検索流入',
      uniqueIntro:
        '日本の越境EC・輸出転売で最も定番の米国eBayは、2026年時点で標準カテゴリーの落札手数料（Final Value Fee）が13.6%＋$0.40（$10以下は$0.30）です。最大の注意点は「商品価格＋送料＋購入者の米国売上税（Sales Tax）」のすべてに13.6%が課金される仕組みで、売上税8%の州では実質手数料率が15%超に跳ね上がります。',
      hiddenTrapLabel: '米国売上税にも13.6%がかかる「税込み手数料」の罠',
      hiddenTrapDetail:
        'eBay Managed Paymentsでは、出品者が受け取らない米国州売上税（Sales Tax）まで落札手数料とPromoted Listings広告費の計算ベースに含まれます。売上税8.5%の州で$100売ると、名目14.0%のはずが実質15.16%まで膨らみます（海外決済・為替コストは別途発生します）。',
      bestFor: '中古カメラ・レンズ、ゲーム機・トレカ、アニメ・コレクターズ品、自動車パーツ、$150以上のスニーカー（8%優遇）やギター（6.7%）のeBay輸出。',
      whoShouldSkip:
        '$10〜$20の低単価アパレルや薄利な日用品で、露出のために8%以上のPromoted Listingsが必須になる出品者はeBayを避けるべきです。固定費$0.40＋売上税課金＋広告費で利益が吹き飛びます。',
      categoryNotes: [
        { category: '標準カテゴリー（家電・カメラ・ホビー等）', rate: '13.6% + $0.40', note: '注文総額$10.00以下の場合は固定費$0.30。すべて税込み総額に課金。' },
        { category: 'スニーカー（$150以上・真贋保証対象）', rate: '8.0% + $0.40', note: '商品価格$150以上で8%に大幅引き下げ（ストア契約不要）。' },
        { category: '書籍・映画・音楽メディア', rate: '15.3% + $0.40', note: '標準より料率が高いため、$15未満の低単価本は赤字に注意。' },
        { category: 'ギター・ベース（楽器本体）', rate: '6.7% + $0.40', note: '最大$7,500まで6.7%と、高単価な日本製楽器の輸出に極めて有利です。' },
      ],
      faqs: [
        {
          q: 'eBay輸出で実際の手数料が13.6%より高くなるのはなぜですか？',
          a: 'eBayは「商品価格＋購入者送料＋米国州売上税（Sales Tax）」の合計に13.6%を課金するためです。例えば売上税8%の州で$60売ると、$4.80の税金部分にも13.6%（$0.65）がかかり、固定費$0.40と合わせて手数料$9.21（実質15.35%）になります。',
        },
        {
          q: 'eBay Basic Store（年払$21.95/月）に加入すると手数料は安くなりますか？',
          a: 'はい。多くの標準カテゴリーで落札手数料が約0.9%下がり（13.6%→12.7%前後）、無料出品枠も増えます。月間売上（GMV）が約$2,500を超えると月額費用の元が取れる計算です。',
        },
        {
          q: '日本からのeBay輸出では、この計算結果以外にどのようなコストを見込むべきですか？',
          a: '本計算機は米国eBay公式のUSD建て手数料（FVF・固定費・広告費・売上税課金）を厳密に算出します。日本からの越境出品では、国際送料を「出品者負担送料」欄に入力し、別途Payoneer等の為替スプレッドや海外手数料（International Fee）も利益バッファとして見積もると安全です。',
        },
      ],
    },
    etsy: {
      displayName: 'Etsy（米国ハンドメイド）',
      badgeText: 'ハンドメイド・デジタル販売',
      headlineRate: '$0.20 + 6.5% + 決済 3% + $0.25（広告+12〜15%）',
      shortRate: '6.5% + 3%',
      payoutSpeed: '毎日・毎週の銀行振込',
      trafficModel: 'ハンドメイド・名入れ・デジタル商品・和雑貨の高意欲検索',
      uniqueIntro:
        '米国Etsyは出品料$0.20、取引手数料6.5%（商品＋送料）、さらにEtsy Payments決済手数料3.0%＋$0.25（売上税込み総額）の3層構造です。自然検索での販売なら$60注文で手数料$6.28（10.5%）に収まりますが、Offsite Ads経由で購入されると15%（年商$10,000超は強制12%）が加算され、一晩で実質25%超へ急騰します。',
      hiddenTrapLabel: '年商$10,000超で強制になるOffsite Ads（12〜15%）',
      hiddenTrapDetail:
        '通常注文は実質約10.5%に見えますが、GoogleやMetaの外部広告経由（Offsite Ads）で成約すると商品＋送料に15%（上限$100）が上乗せされます。さらに過去365日の売上が$10,000を超えるとオプトアウト不可（強制12%）になり、粗利の薄い商品は赤字化します。',
      bestFor: '粗利率60%以上のハンドメイド作品、日本の伝統工芸・和雑貨、ヴィンテージ品、送料ゼロのデジタルデータ販売。',
      whoShouldSkip:
        '既製品の単純転売（Etsy規約違反）や、$8〜$12の低単価物理商品を扱う出品者はEtsyを避けるべきです。固定費$0.45とOffsite Ads（12〜15%）で手元利益がほぼ消滅します。',
      categoryNotes: [
        { category: '自然検索での標準販売（米国）', rate: '$0.20 + 6.5% + 3% + $0.25', note: '決済手数料3%＋$0.25は商品＋送料＋米国売上税の合計に課金されます。' },
        { category: 'Offsite Ads（年商$10,000未満）', rate: '+15.0%（任意解除可）', note: '外部広告クリック経由のみ課金。1注文あたり上限$100。' },
        { category: 'Offsite Ads（年商$10,000以上）', rate: '+12.0%（強制適用）', note: '過去12ヶ月の売上が$10,000に達すると設定解除できなくなります。' },
      ],
      faqs: [
        {
          q: 'Etsyの実質手数料が「6.5%+3%=9.5%」より高くなるのはなぜですか？',
          a: '固定費（出品料$0.20＋決済固定費$0.25＝合計$0.45）が低単価商品で重くなる点、3%決済手数料が購入者の米国売上税にもかかる点、そしてOffsite Ads（12〜15%）が突発的に発生する点の3つが原因です。',
        },
        {
          q: 'EtsyのOffsite Ads（外部広告手数料）はオフにできますか？',
          a: '過去365日のショップ売上が$10,000 USD未満であれば管理画面からオフにできます。$10,000を超えると強制適用となり、料率は12%（1注文上限$100）に固定されます。',
        },
        {
          q: 'Etsyのデジタルダウンロード販売でも手数料構造は同じですか？',
          a: 'はい。送料が$0になるだけで、出品料$0.20・取引手数料6.5%・決済手数料3%+$0.25は同一です。$12のデジタル商品では固定費$0.45の比重が大きく、実質手数料率は13%以上になる点にご注意ください。',
        },
      ],
    },
    mercari: {
      displayName: 'Mercari US（米国メルカリ）',
      badgeText: '一律 10% 販売手数料',
      headlineRate: '販売手数料 一律10.0%（ACH出金 $0）',
      shortRate: '一律 10%',
      payoutSpeed: '受取評価後3日（ACH無料 / 即時$2）',
      trafficModel: '米国アプリ主体の総合フリマ・コレクター市場',
      uniqueIntro:
        '米国版メルカリ（Mercari US）は現在、出品料ゼロ・決済加算ゼロ・米国売上税への手数料課金ゼロの一律10%販売手数料と、無料ACH銀行出金（$0）を採用しています。$60の商品（送料無料）なら手数料はきっちり$6.00で、米国eBay標準より$3.21、Poshmarkより$6.00安く抑えられます。',
      hiddenTrapLabel: '購入者負担送料にも10%課金＋購入者側3.6%手数料',
      hiddenTrapDetail:
        '出品者側の手数料構造は非常に明快（売上税は課金対象外）ですが、購入者負担の送料には10%が適用されます。また購入者側に3.6%のBuyer Protection手数料がかかるため、相場がシビアな定番商品では値付けの工夫が必要です。',
      bestFor: 'アニメ・フィギュア・トレーディングカード、おもちゃ、中価格帯ガジェット（$250以下）など、eBayの13.6%が重く感じる商材。',
      whoShouldSkip:
        '20ポンド超の大型・重量商品やニッチな法人向け部品を扱う出品者はMercari USを避けるべきです。検索トラフィックはeBayの約10分の1で、大型配送の計算機能もeBayが圧倒的に優れています。',
      categoryNotes: [
        { category: '標準販売手数料（全カテゴリー）', rate: '一律 10.0%', note: '商品価格＋購入者負担送料に適用。米国州売上税には課金されません。' },
        { category: '銀行振込出金（ACH）', rate: '$0.00', note: '通常出金は無料。Instant Pay（即時出金）のみ1回$2.00。' },
        { category: 'Buyer Protection手数料（購入者負担）', rate: '3.6%', note: '決済時に購入者が支払うため、出品者の入金額からは差し引かれません。' },
      ],
      faqs: [
        {
          q: '2026年のMercari USでは決済処理手数料が別途かかりますか？',
          a: 'いいえ。決済手数料は一律10%の販売手数料に含まれており、通常のACH銀行出金も無料（$0）です。即時出金（Instant Pay）を使う場合のみ$2.00がかかります。',
        },
        {
          q: 'Mercari USは購入者の米国売上税（Sales Tax）にも10%を課金しますか？',
          a: 'いいえ。eBayやEtsyと異なり、Mercari USは売上税を手数料の計算ベースから除外しています。課税対象は商品価格と購入者負担送料のみです。',
        },
        {
          q: '日本のメルカリと米国Mercari USの手数料は同じですか？',
          a: '販売手数料が一律10%という点は同じですが、Mercari USはUSD建て決済で米国居住者・米国銀行口座向けのプラットフォームであり、購入者側に3.6%の保護手数料が設定されている点が異なります。',
        },
      ],
    },
    amazon: {
      displayName: 'Amazon（米国FBA/自社発送）',
      badgeText: '購買意欲No.1',
      headlineRate: '販売手数料 15.0%（小口$0.99 / 大口$39.99/月）',
      shortRate: '15% + $0.99',
      payoutSpeed: '14日ごとの定期入金',
      trafficModel: '米国最大のPrime会員・指名検索トラフィック',
      uniqueIntro:
        '米国Amazonの販売手数料（Referral Fee）は多くのカテゴリーで15%（PC・家電は8%、$20超アパレルは17%）で、商品価格＋購入者送料に適用され、米国売上税は対象外です。小口出品（Individual）は1点ごとに$0.99が加算されるため、月間販売数が41個を超えた時点で大口出品（Professional $39.99/月）の方が確実に安くなります。',
      hiddenTrapLabel: '小口$0.99/個の固定費とFBA配送・保管・返品コスト',
      hiddenTrapDetail:
        '小口出品では15%に加えて1個あたり$0.99がかかるため低単価品ほど圧迫されます（月41個で月額$39.99の大口と逆転）。さらにFBAを利用する場合は、本計算機の販売手数料に加えて1個あたり$3.22〜$6.50以上のFBA出荷手数料と月額保管料が別途発生します。',
      bestFor: 'リピート性の高いブランド品、日本製の文具・美容・キッチン用品、月40個以上を安定出荷できる大口アカウント。',
      whoShouldSkip:
        '一点物のヴィンテージ古着、JAN/UPCコードのないハンドメイド品、月20個未満の副業転売にはAmazonは不向きです。出品規制（ゲーティング）、高い返品率、$0.99/個の固定費が利益を圧迫します。',
      categoryNotes: [
        { category: '標準カテゴリー（ホーム・玩具・キッチン等）', rate: '15.0%（最低$0.30）', note: '商品価格＋購入者送料に適用。米国州売上税は手数料対象外。' },
        { category: '家電・パソコン周辺機器', rate: '8.0%', note: '主要カテゴリー最安水準ですが、返品リスクの見込みが必須です。' },
        { category: '小口出品 vs 大口出品プラン', rate: '$0.99/個 vs $39.99/月', note: '損益分岐点は正確に月間41注文。41個以上は大口へ切替推奨。' },
      ],
      faqs: [
        {
          q: '米国Amazonの小口出品（$0.99/個）から大口（$39.99/月）への切り替え目安は？',
          a: '単純な手数料比較の損益分岐点は月40.4注文（$39.99 ÷ $0.99）です。月41個以上販売する場合、またはカート獲得（Buy Box）やスポンサープロダクト広告を使う場合は即座に大口出品が有利になります。',
        },
        {
          q: '米国Amazonは購入者の売上税（Sales Tax）にも15%の手数料をかけますか？',
          a: 'いいえ。Marketplace Facilitator制度で徴収される州売上税は販売手数料（15%）の計算対象外です。ただし購入者が支払った送料やギフト包装料は計算対象に含まれます。',
        },
        {
          q: 'Amazon FBAを使う場合、この計算機にはどう入力すればよいですか？',
          a: 'FBA出荷代行手数料（$3.22〜$6.50程度）を「出品者負担送料」欄に、PPC広告のACoS見込みを「広告・ブースト率」欄に入力すると、1個あたりの実質純利益と損益分岐販売価格を正確にシミュレーションできます。',
        },
      ],
    },
    poshmark: {
      displayName: 'Poshmark（米国アパレル）',
      badgeText: '一律20%（$15未満$2.95）',
      headlineRate: '20.0%（$15未満は一律$2.95）・送料購入者負担',
      shortRate: '一律 20%',
      payoutSpeed: '配達検収後3日',
      trafficModel: 'クローゼット共有型SNS・米国ブランドアパレル',
      uniqueIntro:
        '米国Poshmarkの販売手数料は主要プラットフォームの中で最も高い一律20%（$15未満は一律$2.95）です。唯一の数学的な強みは、購入者が支払う$7.97のUSPS Priority Mailラベル（5ポンド＝約2.26kgまで均一）で、重いブーツや冬物コート、まとめ買いセットでは出品者送料が$0になるためeBayを上回るケースがあります。',
      hiddenTrapLabel: '業界最高の20%手数料＋Offer to Likersの送料割引強制',
      hiddenTrapDetail:
        '20%の手数料自体が重い上、$10の商品では最低額$2.95により実質29.5%が引かれます。さらに「いいね」したユーザーへ値下げオファー（Offer to Likers）を送る際、出品者負担の送料割引（$2.02〜$7.97）が強制され、手取りがさらに削られます。',
      bestFor: '重量2〜5ポンドの革靴・ブーツ、冬用コート、複数点のまとめ売り（バンドル）など、自社発送すると$12〜$16の送料がかかるアパレル商材。',
      whoShouldSkip:
        '1ポンド未満の軽量Tシャツや$40〜$200のストリート系・ブランド小物にはPoshmarkを避けるべきです。$100の商品で$20引かれるため、Depop（$3.75）やMercari（$10.00）に比べて丸ごと利益を失います。',
      categoryNotes: [
        { category: '$15.00未満の販売', rate: '一律 $2.95', note: '$10販売だと実質29.5%の重い手数料率になります。' },
        { category: '$15.00以上の販売', rate: '一律 20.0%', note: '決済手数料の追加なし。米国売上税・送料は手数料対象外。' },
        { category: 'USPS Priorityラベル（5ポンドまで）', rate: '$7.97（購入者負担）', note: 'オファー割引を出さない限り、出品者の送料負担は$0です。' },
      ],
      faqs: [
        {
          q: '手数料20%のPoshmarkがeBayよりお得になるのはどんな商品ですか？',
          a: '重さ2〜5ポンド（約0.9〜2.2kg）のブーツやデニムジャケット等で、販売価格が$25〜$55帯のケースです。eBayで送料無料にすると$11〜$15の送料がかかりますが、Poshmarkは購入者が$7.97の均一ラベルを負担するため逆転します。',
        },
        {
          q: 'Poshmarkは送料や米国売上税にも20%の手数料をかけますか？',
          a: 'いいえ。20%の手数料は商品価格のみに適用され、売上税や購入者負担送料にはかかりません。ただしOffer to Likersで付与した送料割引額は手取りから全額差し引かれます。',
        },
        {
          q: '計算機で「Poshmark購入者ラベル」をオンにすると何が変わりますか？',
          a: 'Poshmarkのみ出品者負担送料を$0として再計算します。ブーツやコートなど重い商品の場合、他サイト（送料出品者負担）とPoshmark（購入者ラベル負担）のリアルな純利益差が一目で比較できます。',
        },
      ],
    },
    shopify: {
      displayName: 'Shopify Basic（自社EC）',
      badgeText: '1件あたり決済費最安',
      headlineRate: '決済 2.9% + $0.30（＋月額 $39）',
      shortRate: '2.9% + $0.30',
      payoutSpeed: '2営業日（Shopify Payments）',
      trafficModel: 'モール内集客なし（SNS・SEO・広告の自社集客）',
      uniqueIntro:
        'Shopify Basic（米国基準）はShopify Payments利用時の決済手数料が2.9%＋$0.30と主要プラットフォーム中最安で、$100の注文でも変動費はわずか$3.20（税別）です。ただし月額$39（年払$29/月）の固定費と集客コスト（SNS運用・広告費）が別途かかるため、月10〜25件以上の自社流入があるブランド向けの選択肢です。',
      hiddenTrapLabel: '月額$39の固定費負担＋外部決済ゲートウェイ2%追加課金',
      hiddenTrapDetail:
        '月5件しか売れない段階では月額$39が1注文あたり$7.80の固定費となり、eBayやMercariより割高になります。さらにShopify Paymentsを使わず外部決済（PayPal等のみ）を使うと、カード手数料とは別に2.0%の追加取引手数料が発生します。',
      bestFor: 'リピーターのつく自社ブランド、SNSフォロワーを持つ越境D2Cセラー、月25件以上の自然流入・メール販売が見込めるストア。',
      whoShouldSkip:
        '既存フォロワーや集客経路を持たず、月10件未満の一点物を販売する出品者はShopifyを避けるべきです。月額$39と広告獲得単価（CAC）を払うより、集客力のあるeBay・Etsy・Depopの方が手残りが増えます。',
      categoryNotes: [
        { category: 'Basicプラン（米国Shopify Payments）', rate: '2.9% + $0.30 + $39/月', note: '年払いは$29/月。Shopify側の販売手数料は0%です。' },
        { category: 'Grow / Shopifyプラン', rate: '2.7% + $0.30 + $105/月', note: 'Basicとの損益分岐点は月間カード売上約$33,000です。' },
        { category: '外部決済ゲートウェイ利用時', rate: '+2.0% 追加手数料', note: 'Shopify Paymentsを無効にした場合に追加課金されます。' },
      ],
      faqs: [
        {
          q: '月何件売れればShopifyはeBayやEtsyより手数料が安くなりますか？',
          a: '単価$60の注文なら、変動手数料だけでeBayより約$6.50、Etsyより約$4.20安くなります。自然検索やSNSの無料集客なら月6〜10件で月額$39の元が取れます（有料広告を使う場合はCACを加味してください）。',
        },
        {
          q: 'Shopify Paymentsの2.9%は送料や米国売上税にもかかりますか？',
          a: 'はい。StripeやSquareと同じカード決済の仕組み上、送料と徴収した州売上税を含めたカード請求総額に対して2.9%＋$0.30が適用されます。',
        },
        {
          q: '日本の越境EC事業者が米国向けShopifyストアを作る場合の注意点は？',
          a: '本計算機は米国Basicプラン（$39/月・2.9%+$0.30）をモデルにしています。日本法人で多通貨決済を行う場合は、為替手数料や国際カード手数料が数%上乗せされるため、「広告・ブースト率」欄に予備マージンを入れて試算するのがおすすめです。',
        },
      ],
    },
  },
  es: {
    depop: {
      displayName: 'Depop (EE. UU.)',
      badgeText: '0% Comisión de Venta',
      headlineRate: '0% venta + 3.3% + $0.45 procesamiento',
      shortRate: '0% + 3.3%',
      payoutSpeed: '2–3 días hábiles tras la entrega',
      trafficModel: 'Moda vintage, streetwear y compradores Gen-Z',
      uniqueIntro:
        'Depop en EE. UU. eliminó su comisión de venta del 10% en 2024 y mantiene el 0% estándar en 2026: solo pagas el procesamiento de Depop Payments (3.3% + $0.45). En una sudadera de $60 con 8% de impuesto sobre ventas, Depop descuenta solo $2.59 (4.3% efectivo) frente a $12.00 en Poshmark (20%), ahorrándote $9.41 en un solo pedido.',
      hiddenTrapLabel: 'Boosted Listings (+8%) y cobro sobre el impuesto de ventas',
      hiddenTrapDetail:
        'Aunque la comisión base es 0%, activar Boosted Listings añade un 8% sobre artículo + envío. Además, el procesamiento del 3.3% + $0.45 se calcula sobre el total pagado por el comprador, incluyendo el impuesto estatal sobre ventas (sales tax).',
      bestFor: 'Ropa vintage, streetwear, moda Y2K y reventa textil de $25 a $120 donde el 20% de Poshmark devora tu margen.',
      whoShouldSkip:
        'Evita Depop si vendes electrónica, repuestos de autos o artículos pesados para el hogar: la demanda se concentra casi por completo en moda y pagar 8% por Boosted Listings destruye márgenes en productos de rotación lenta.',
      categoryNotes: [
        { category: 'Publicaciones estándar en EE. UU.', rate: '0% + 3.3% + $0.45', note: 'El procesamiento se aplica a precio + envío + sales tax.' },
        { category: 'Boosted Listings (Opcional)', rate: '+8.0% + 3.3% + $0.45', note: 'Solo se cobra si el comprador hace clic en el anuncio dentro de 28 días.' },
        { category: 'Vendedores fuera de EE. UU.', rate: '0% (UK) / 10% (Resto)', note: 'Esta calculadora usa la tarifa oficial de Depop Payments en EE. UU.' },
      ],
      faqs: [
        {
          q: '¿Depop realmente cobra 0% de comisión de venta en EE. UU. en 2026?',
          a: 'Sí. Los artículos publicados en EE. UU. desde julio de 2024 tienen 0% de comisión de venta. Solo pagas la tarifa de procesamiento de Depop Payments (3.3% + $0.45 sobre el total con envío e impuestos) y 8% adicional únicamente si activas Boosted Listings.',
        },
        {
          q: '¿Cuánto dinero extra conservo al vender un artículo de $60 en Depop frente a Poshmark?',
          a: 'Con 8% de sales tax y $6 de envío asumido por el vendedor, Depop te cobra $2.59 mientras Poshmark descuenta $12.00 (20%). Conservas $9.41 más de ganancia neta por prenda en Depop.',
        },
        {
          q: '¿Depop cobra el 3.3% sobre el impuesto estatal (sales tax)?',
          a: 'Sí. Al igual que los procesadores de tarjeta, el 3.3% + $0.45 se calcula sobre el cargo bruto completo de la tarjeta del comprador, lo cual incluye el envío pagado por el comprador y el sales tax.',
        },
      ],
    },
    ebay: {
      displayName: 'eBay (EE. UU.)',
      badgeText: 'Mayor Tráfico de Reventa',
      headlineRate: '13.6% + $0.40 sobre artículo + envío + impuesto',
      shortRate: '13.6% + $0.40',
      payoutSpeed: '1–2 días hábiles (Managed Payments)',
      trafficModel: 'Búsqueda global masiva (más de 130M de compradores)',
      uniqueIntro:
        'En 2026 la comisión estándar (Final Value Fee) de eBay en EE. UU. es de 13.6% + $0.40 por pedido superior a $10 en la mayoría de categorías, con descuentos fuertes en sneakers de $150+ (8%) y guitarras (6.7%). La gran trampa de margen es la base de cálculo: eBay aplica ese 13.6% también sobre el impuesto estatal (sales tax) que paga el comprador, elevando tu costo real por encima del 15%.',
      hiddenTrapLabel: '13.6% cobrado sobre el sales tax + Promoted Listings',
      hiddenTrapDetail:
        'eBay calcula su 13.6% (y cualquier tasa de Promoted Listings) sobre TODO el checkout del comprador: artículo, envío cobrado y sales tax estatal. En un estado con 8.5% de impuesto, una venta de $100 salta de 14.0% nominal a 15.16% real antes de anuncios.',
      bestFor: 'Electrónica usada, coleccionables, autopartes, cámaras, herramientas y sneakers de $150+ (tarifa preferencial del 8%) que necesitan liquidez rápida.',
      whoShouldSkip:
        'Evita eBay para ropa básica de $10–$20 si dependes de 8%+ en Promoted Listings para lograr visibilidad: entre los $0.40 fijos, el arrastre por sales tax y la publicidad, Depop (0%) o lotes en Poshmark dejan mucho más efectivo.',
      categoryNotes: [
        { category: 'Mayoría de categorías (Estándar)', rate: '13.6% + $0.40', note: 'Tarifa fija de $0.30 si el pedido total es de $10.00 o menos.' },
        { category: 'Sneakers / Tenis ($150 o más)', rate: '8.0% + $0.40', note: 'Baja a 8% cuando el precio del artículo es $150+ sin requerir tienda.' },
        { category: 'Libros, películas y música', rate: '15.3% + $0.40', note: 'Categoría más cara; vigila el margen en artículos menores a $15.' },
        { category: 'Guitarras y bajos', rate: '6.7% + $0.40', note: 'Una de las comisiones más bajas de eBay para alto valor (hasta $7,500).' },
      ],
      faqs: [
        {
          q: '¿Por qué eBay me descuenta más del 13.6% del precio de venta?',
          a: 'Porque eBay aplica el 13.6% sobre el total del pago del comprador, incluyendo el envío y el impuesto estatal sobre ventas (sales tax). En una venta de $60 con 8% de impuesto ($4.80), eBay cobra $0.65 extra solo sobre el impuesto, llevando la comisión total a $9.21 (15.35% efectivo).',
        },
        {
          q: '¿Conviene pagar la suscripción eBay Basic Store ($21.95/mes anual) para bajar comisiones?',
          a: 'Una Basic Store reduce el Final Value Fee estándar en cerca de 0.9% (de 13.6% a ~12.7% en muchas categorías) y añade 1,000 publicaciones gratis. El punto de equilibrio está cerca de $2,500 USD en ventas mensuales.',
        },
        {
          q: '¿Cómo afectan los Promoted Listings a mi ganancia neta en eBay?',
          a: 'El porcentaje de Promoted Listings también se calcula sobre el total con impuestos y envío. Un 5% de publicidad en una venta de $60 con 8% de sales tax añade $3.24 adicionales, subiendo las comisiones totales de $9.21 a $12.45.',
        },
      ],
    },
    etsy: {
      displayName: 'Etsy (EE. UU.)',
      badgeText: 'Artesanal y Digital',
      headlineRate: '$0.20 + 6.5% + 3% + $0.25 (+12–15% Offsite Ads)',
      shortRate: '6.5% + 3%',
      payoutSpeed: 'Depósito bancario diario o semanal',
      trafficModel: 'Búsqueda de alta intención en regalos, artesanal y digital',
      uniqueIntro:
        'Etsy acumula tres capas de comisiones en cada pedido en EE. UU.: $0.20 por publicación, 6.5% de transacción sobre artículo + envío, y 3.0% + $0.25 de Etsy Payments sobre el total con sales tax. Sin anuncios externos, un pedido de $60 cuesta $6.28 (10.5%); pero si llega por Offsite Ads, la comisión salta de golpe a $15.28 (25.5%).',
      hiddenTrapLabel: 'Offsite Ads obligatorios (12%–15%) + renovaciones de $0.20',
      hiddenTrapDetail:
        'Las comisiones orgánicas rondan el 10.5%, pero cualquier compra atribuida a un anuncio externo de Google/Meta que Etsy compra por ti suma un 15% extra (12% obligatorio y permanente al superar $10,000/año), disparando tu tasa efectiva al 22%–26%.',
      bestFor: 'Regalos personalizados, productos artesanales, descargables digitales y artículos vintage con márgenes brutos superiores al 60%.',
      whoShouldSkip:
        'Evita Etsy si revendes productos industriales de arbitraje (viola sus políticas) o artículos físicos de $8–$12 con poco margen, donde los $0.45 fijos más Offsite Ads eliminan toda tu ganancia.',
      categoryNotes: [
        { category: 'Venta orgánica estándar (EE. UU.)', rate: '$0.20 + 6.5% + 3% + $0.25', note: 'El 3% + $0.25 de pago aplica sobre artículo + envío + sales tax.' },
        { category: 'Offsite Ads (tienda < $10k/año)', rate: '+15.0% (se puede desactivar)', note: 'Aplica sobre artículo + envío, con tope de $100 por pedido.' },
        { category: 'Offsite Ads (tienda >= $10k/año)', rate: '+12.0% (obligatorio)', note: 'No se puede desactivar una vez superas $10,000 USD en 12 meses.' },
      ],
      faqs: [
        {
          q: '¿Por qué mi comisión real en Etsy supera el 9.5%?',
          a: 'Por tres factores: las tarifas fijas ($0.20 de publicación + $0.25 de pago = $0.45) pesan fuerte en precios bajos, el 3% de pago se cobra también sobre el sales tax del comprador, y Offsite Ads añade 12%–15% cuando la venta proviene de anuncios externos.',
        },
        {
          q: '¿Puedo desactivar Etsy Offsite Ads en 2026?',
          a: 'Solo si tu tienda ha facturado menos de $10,000 USD en los últimos 365 días. Al cruzar los $10,000, Offsite Ads pasa a ser obligatorio de forma permanente con una tasa reducida del 12% (tope de $100 por orden).',
        },
        {
          q: '¿Cuánto debo subir mis precios en Etsy para protegerme de Offsite Ads?',
          a: 'Activa el interruptor «Etsy Offsite Ads (+15%)» y cambia a modo «Precio Objetivo» en la calculadora superior: verás al instante el precio mínimo de publicación necesario para mantener intacta tu ganancia neta en dólares.',
        },
      ],
    },
    mercari: {
      displayName: 'Mercari (EE. UU.)',
      badgeText: 'Tarifa Plana 10%',
      headlineRate: '10.0% comisión plana (retiro ACH $0)',
      shortRate: '10% Plana',
      payoutSpeed: '3 días tras calificación ($0 ACH / $2 Instant)',
      trafficModel: 'App de reventa general en EE. UU.',
      uniqueIntro:
        'La tarifa plana del 10% de Mercari es una de las más limpias del comercio electrónico en EE. UU.: $0 por publicar, $0 extra por procesamiento de pago, $0 de arrastre por sales tax y retiros bancarios ACH gratis. En una venta de $60 con envío incluido, Mercari descuenta exactamente $6.00 — $3.21 menos que eBay estándar y $6.00 menos que Poshmark.',
      hiddenTrapLabel: 'El 10% incluye envío pagado por comprador + 3.6% al comprador',
      hiddenTrapDetail:
        'Mercari volvió a una comisión simple del 10% sin cobrar sobre el sales tax, pero sí aplica ese 10% sobre el envío cobrado al comprador. Además, los compradores pagan una tarifa de protección del 3.6% en el checkout, lo que puede frenar compras en productos muy comparables.',
      bestFor: 'Coleccionables, juguetes, electrónica de gama media y reventa cotidiana bajo $250 donde el 13.6% de eBay resulta demasiado caro.',
      whoShouldSkip:
        'Evita Mercari para paquetes pesados de más de 20 libras o repuestos técnicos B2B: eBay tiene 10 veces más volumen de búsqueda y calcula mucho mejor envíos dimensionales pesados.',
      categoryNotes: [
        { category: 'Comisión estándar (todas las categorías)', rate: '10.0% plano', note: 'Aplica a precio + envío pagado por el comprador (excluye sales tax).' },
        { category: 'Depósito directo a banco (ACH)', rate: '$0.00', note: 'Transferencia estándar gratuita; Instant Pay cuesta $2.00.' },
        { category: 'Tarifa de protección (paga el comprador)', rate: '3.6%', note: 'La abona el comprador al pagar; no se resta de tu pago neto.' },
      ],
      faqs: [
        {
          q: '¿Mercari cobra comisión aparte por procesamiento de tarjeta en 2026?',
          a: 'No. Mercari integra el procesamiento dentro de su tarifa plana del 10% y ofrece depósitos bancarios ACH gratuitos ($0). Solo el retiro inmediato (Instant Pay) tiene un cargo fijo de $2.00.',
        },
        {
          q: '¿Mercari cobra su 10% sobre el impuesto de ventas (sales tax)?',
          a: 'No. A diferencia de eBay y Etsy, Mercari excluye el sales tax estatal de la base de comisión; solo calcula el 10% sobre el precio del artículo más el envío pagado por el comprador.',
        },
        {
          q: '¿Cuándo conviene vender en Mercari en lugar de eBay?',
          a: 'En artículos populares de $25 a $250 (juguetes, videojuegos, coleccionables, ropa de marca) donde el ahorro del 3.6%+ más cero recargo sobre impuestos te deja entre $3 y $12 adicionales por pedido.',
        },
      ],
    },
    amazon: {
      displayName: 'Amazon (EE. UU.)',
      badgeText: 'Máxima Intención de Compra',
      headlineRate: '15.0% referencia (+ $0.99 Individual / $39.99 Pro)',
      shortRate: '15% + $0.99',
      payoutSpeed: 'Cada 14 días (liquidación quincenal)',
      trafficModel: 'Líder en búsqueda de productos en EE. UU. (Prime)',
      uniqueIntro:
        'Amazon cobra una comisión por referencia del 15% en la mayoría de categorías (8% en electrónica/PC y 17% en ropa superior a $20), aplicada sobre artículo más envío pagado por el comprador (sin sales tax). El plan Individual suma $0.99 por unidad vendida, por lo que el plan Professional de $39.99/mes resulta más económico desde exactamente 41 pedidos mensuales.',
      hiddenTrapLabel: 'Cargo de $0.99 en plan Individual + costos FBA y devoluciones',
      hiddenTrapDetail:
        'Vender en plan Individual añade $0.99 fijos por unidad sobre el 15% (el punto de equilibrio con el plan Pro de $39.99/mes es exactamente 41 ventas/mes). Si usas FBA, además de esta comisión debes sumar $3.22–$6.50+ por empaque y envío de cada unidad.',
      bestFor: 'Productos de marca reabastecibles, belleza, hogar, libros y accesorios que superan las 40 unidades mensuales con plan Professional.',
      whoShouldSkip:
        'Evita Amazon para ropa vintage única, artesanías sin código UPC o reventa ocasional bajo 20 unidades/mes: las restricciones de marca, altas tasas de devolución y el cargo de $0.99 por unidad aplastan al vendedor pequeño.',
      categoryNotes: [
        { category: 'Mayoría de categorías (Hogar, Juguetes, Cocina)', rate: '15.0% (mín. $0.30)', note: 'Sobre artículo + envío al comprador; excluye sales tax.' },
        { category: 'Electrónica de consumo y PC', rate: '8.0%', note: 'Comisión baja, aunque las tasas de devolución suelen ser mayores.' },
        { category: 'Plan Individual vs Professional', rate: '$0.99/u vs $39.99/mes', note: 'Cambia al plan Pro exactamente a partir de 41 pedidos al mes.' },
      ],
      faqs: [
        {
          q: '¿Cuándo debo pasar del plan Amazon Individual ($0.99/artículo) al Professional ($39.99/mes)?',
          a: 'El punto de equilibrio matemático exacto es de 40.4 pedidos al mes ($39.99 ÷ $0.99). Si vendes 41 o más unidades mensuales —o necesitas acceso a Buy Box y anuncios PPC— el plan Professional se paga solo de inmediato.',
        },
        {
          q: '¿Amazon cobra su 15% de comisión sobre el sales tax?',
          a: 'No. Amazon excluye el impuesto estatal recaudado bajo leyes Marketplace Facilitator de la base de comisión, aunque sí incluye el envío pagado por el comprador.',
        },
        {
          q: '¿Cómo simulo costos de Amazon FBA y publicidad PPC en esta calculadora?',
          a: 'Coloca tu tarifa estimada de envío FBA (por ejemplo $4.50) en «Costo de envío (vendedor)» y tu ACoS objetivo en «Anuncios / Boost %». Obtendrás tu ganancia neta real y el precio mínimo de equilibrio al instante.',
        },
      ],
    },
    poshmark: {
      displayName: 'Poshmark (EE. UU.)',
      badgeText: '20% Plano ($2.95 < $15)',
      headlineRate: '20.0% ($2.95 plano bajo $15) · Comprador paga guía',
      shortRate: '20% Plano',
      payoutSpeed: '3 días tras entrega y aceptación',
      trafficModel: 'Clóset social y ropa de marca femenina/unisex',
      uniqueIntro:
        'Poshmark tiene la comisión titular más alta entre los grandes marketplaces de EE. UU.: $2.95 fijos en ventas menores a $15 y 20% plano desde $15 en adelante. Su única ventaja matemática real es la etiqueta USPS Priority Mail de $7.97 pagada por el comprador hasta 5 libras, que puede vencer a eBay en botas, abrigos pesados y paquetes combinados.',
      hiddenTrapLabel: 'Comisión máxima (20%) + descuento de envío obligatorio en ofertas',
      hiddenTrapDetail:
        'El 20% recorta fuertemente tu margen (y en un artículo de $10, los $2.95 equivalen a un 29.5% efectivo). Además, enviar «Offer to Likers» te obliga a subsidiar un descuento de envío ($2.02–$7.97) que se resta directo de tu ganancia.',
      bestFor: 'Botas, zapatos pesados, abrigos de invierno y paquetes (bundles) de 3 a 5 libras donde pagar $12–$16 de envío en eBay te costaría más que la diferencia de comisión.',
      whoShouldSkip:
        'Evita Poshmark para prendas ligeras de menos de 1 libra entre $40 y $200: regalar $20 en una venta de $100 frente a los $3.75 de Depop o $10.00 de Mercari es perder utilidad pura.',
      categoryNotes: [
        { category: 'Ventas menores a $15.00', rate: '$2.95 fijo', note: 'En una venta de $10 representa una comisión efectiva del 29.5%.' },
        { category: 'Ventas de $15.00 o más', rate: '20.0% plano', note: 'Sin cargo extra de tarjeta; excluye sales tax y guía de envío.' },
        { category: 'Etiqueta USPS Priority (hasta 5 lb)', rate: '$7.97 paga comprador', note: 'El vendedor paga $0 salvo que ofrezca descuento en Offer to Likers.' },
      ],
      faqs: [
        {
          q: '¿Cuándo sale más barato vender en Poshmark que en eBay pese al 20%?',
          a: 'Principalmente en artículos pesados de 2 a 5 libras (botas, chaquetas de mezclilla, bolsos) entre $25 y $55 donde ofrecer envío gratis en eBay te costaría $11–$15 de paquetería, mientras en Poshmark el comprador cubre la etiqueta de $7.97.',
        },
        {
          q: '¿Poshmark cobra el 20% sobre el envío o el sales tax?',
          a: 'No. Poshmark calcula el 20% estrictamente sobre el precio de venta del artículo. Sin embargo, cualquier descuento de envío que concedas en Offer to Likers se descuenta dólar por dólar de tu pago neto.',
        },
        {
          q: '¿Qué hace la opción «Guía pagada por comprador en Poshmark» en la calculadora?',
          a: 'Ajusta el costo de envío del vendedor a $0 únicamente para Poshmark, permitiéndote comprobar de inmediato si el ahorro en paquetería pesada compensa su 20% frente a eBay, Depop o Mercari.',
        },
      ],
    },
    shopify: {
      displayName: 'Shopify Basic',
      badgeText: 'Menor Tarifa por Pedido',
      headlineRate: '2.9% + $0.30 (+ suscripción $39/mes)',
      shortRate: '2.9% + $0.30',
      payoutSpeed: '2 días hábiles con Shopify Payments',
      trafficModel: 'Sin tráfico orgánico integrado (audiencia propia / ads)',
      uniqueIntro:
        'Shopify Basic ofrece la tarifa variable más baja de las plataformas principales con 2.9% + $0.30 mediante Shopify Payments: un pedido de $100 cuesta solo $3.20 en procesamiento antes de impuestos. La contrapartida es el costo fijo mensual ($39/mes o $29/mes anual) y la adquisición de tráfico, ya que Shopify no incluye un buscador de marketplace.',
      hiddenTrapLabel: 'Suscripción fija de $39/mes + penalización del 2% en pasarela externa',
      hiddenTrapDetail:
        'La tarifa de 2.9% + $0.30 parece mínima, pero con solo 5 ventas mensuales los $39 añaden $7.80 por pedido. Además, cobrar con pasarelas externas sin activar Shopify Payments dispara un recargo adicional del 2.0%.',
      bestFor: 'Marcas con clientes recurrentes, creadores de TikTok/Instagram y tiendas que superan 25 pedidos al mes con tráfico propio.',
      whoShouldSkip:
        'Evita Shopify si vendes menos de 10 artículos únicos al mes sin audiencia previa: pagar $39/mes más anuncios en Meta o Google pierde contra marketplaces sin mensualidad como Depop, Mercari o eBay.',
      categoryNotes: [
        { category: 'Plan Basic (Shopify Payments EE. UU.)', rate: '2.9% + $0.30 + $39/mes', note: '$29/mes en pago anual; 0% comisión adicional de Shopify.' },
        { category: 'Plan Grow / Shopify', rate: '2.7% + $0.30 + $105/mes', note: 'El punto de equilibrio frente a Basic exige ~$33,000/mes en ventas.' },
        { category: 'Pasarela de pagos externa', rate: '+2.0% recargo', note: 'Se cobra sobre cada venta si desactivas Shopify Payments.' },
      ],
      faqs: [
        {
          q: '¿Con cuántos pedidos al mes Shopify le gana en comisiones a eBay o Etsy?',
          a: 'En un ticket promedio de $60, Shopify ahorra unos $6.50/pedido frente a eBay y $4.20 frente a Etsy en comisiones puras. Cubres los $39/mes del plan Basic con 6 a 10 pedidos orgánicos al mes.',
        },
        {
          q: '¿Shopify Payments cobra el 2.9% sobre impuestos y envío?',
          a: 'Sí. Igual que Stripe o Square, el procesamiento con tarjeta aplica sobre el monto total cobrado al cliente, incluyendo envío y sales tax recaudado.',
        },
        {
          q: '¿Cómo influye el campo «Pedidos / mes» en el cálculo de Shopify?',
          a: 'La calculadora prorratea automáticamente los $39/mes del plan Basic entre tu volumen mensual de pedidos (por ejemplo, $1.95 por orden con 20 ventas/mes) para mostrarte la comisión efectiva real.',
        },
      ],
    },
  },
};

export interface CalcUiCopy {
  cardTitle: string;
  cardSub: string;
  modeAria: string;
  modeForward: string;
  modeReverse: string;
  presetsAria: string;
  presets: {
    id: 'hoodie' | 'sneakers' | 'digital' | 'mug' | 'boots';
    title: string;
    meta: string;
  }[];
  salePriceLabel: string;
  targetNetLabel: string;
  salePriceHint: string;
  targetNetHint: string;
  cogsLabel: string;
  sellerShipLabel: string;
  buyerShipLabel: string;
  salesTaxLabel: string;
  stateTaxPrefix: string;
  shipTipText: string;
  shipTipCta: string;
  rulesHeading: string;
  rulesNote: string;
  ebayCatLabel: string;
  ebayCats: { value: 'standard' | 'sneakers150' | 'books' | 'guitars'; label: string }[];
  adRateLabel: string;
  monthlyOrdersLabel: string;
  etsyOffsiteTitle: string;
  etsyOffsiteSub: string;
  amazonProTitle: string;
  amazonProSub: string;
  poshShipTitle: string;
  poshShipSub: string;
  xrayTitle: string;
  xrayOnEbay: string;
  xrayTemplate: string; // placeholders: {taxPct}, {taxAmt}, {drag}
  kpiBestLabel: string;
  kpiBestReverseLabel: string;
  kpiSpreadLabel: string;
  kpiSpreadReverseLabel: string;
  kpiTaxLabel: string;
  kpiSavePrefix: string;
  kpiPerOrder: string;
  kpiVsPrefix: string;
  kpiFeeWord: string;
  kpiMarginWord: string;
  kpiOnTaxPrefix: string;
  kpiCollectedTaxSuffix: string;
  kpiLowestListPrefix: string;
  kpiForNetSuffix: string;
  kpiListGapPrefix: string;
  ledgerHeadingForward: string;
  ledgerHeadingReverse: string;
  ledgerSub: string;
  pillBest: string;
  pillFocus: string;
  pillWorst: string;
  feeChipSuffix: string;
  payoutLabel: string;
  breakEvenLabel: string;
  marginSuffix: string;
  baselineLabel: string;
  reverseListLabel: string;
  reverseEstFeePrefix: string;
  taxDragSuffix: string;
  zeroTaxDrag: string;
  keptSuffix: string;
  breakdownTitle: string;
  totalFeesLabel: string;
  watchOutPrefix: string;
  deepDiveCta: string;
  sellerCenterCta: string;
  wfTitle: string;
  wfEffLabel: string;
  wfStep1: string;
  wfStep2: string;
  wfStep3: string;
  wfStep4: string;
  wfGrossPrefix: string;
  wfTaxSuffix: string;
  wfIncludesTaxDrag: string;
  wfZeroTaxDrag: string;
  wfShipLabel: string;
  wfCogsLabel: string;
  wfOfferTitle: string;
  wfWalkAway: string;
  mobileSeeAll: string;
  // Breakdown item localized names
  bd: {
    ebayFvf: string;
    ebayFixed: string;
    ebayPromoted: string;
    etsyListing: string;
    etsyTxn: string;
    etsyPayments: string;
    etsyOffsite: string;
    etsyAds: string;
    poshUnder15: string;
    poshComm: string;
    mercariFlat: string;
    depopSelling: string;
    depopPayments: string;
    depopBoost: string;
    amazonRef: string;
    amazonInd: string;
    amazonPro: string;
    amazonPpc: string;
    shopifyCard: string;
    shopifySub: string;
    shopifyAd: string;
    noteTaxIncl: string;
    noteItemShip: string;
    notePoshBuyerShip: string;
    notePoshStandard: string;
    noteMercari: string;
    noteDepopZero: string;
    noteAmazonRef: string;
    noteAmazonInd: string;
    noteShopifyAnnual: string;
  };
  catShort: Record<'standard' | 'sneakers150' | 'books' | 'guitars', string>;
}

export const CALC_UI: Record<SupportedLang, CalcUiCopy> = {
  ja: {
    cardTitle: '取引条件を入力（USD建て）',
    cardSub: '米国7大マーケットプレイスの2026年手数料を即時算出',
    modeAria: '計算モード切替',
    modeForward: '利益を計算',
    modeReverse: '目標利益から逆算',
    presetsAria: '代表的な販売シナリオ',
    presets: [
      { id: 'hoodie', title: '古着パーカー $60', meta: '仕入$18・送料$6' },
      { id: 'sneakers', title: 'スニーカー $220', meta: '仕入$120・eBay 8%' },
      { id: 'digital', title: 'Etsyデジタル', meta: '$12・送料$0' },
      { id: 'mug', title: 'ハンドメイド $38', meta: 'Offsite広告あり' },
      { id: 'boots', title: '重いブーツ 4lb', meta: '$75・購入者ラベル' },
    ],
    salePriceLabel: '販売価格（USD）',
    targetNetLabel: '確保したい純利益（USD）',
    salePriceHint: '$5〜$500 スライダー',
    targetNetHint: '$5〜$250 目標純利益',
    cogsLabel: '仕入れ原価 (COGS)',
    sellerShipLabel: '出品者負担送料',
    buyerShipLabel: '購入者負担送料',
    salesTaxLabel: '米国売上税 (%)',
    stateTaxPrefix: '主要州税:',
    shipTipText: '米国発送の送料を節約：商用レートで1件約$3削減 ・',
    shipTipCta: 'Pirate Ship（月額$0）を見る →',
    rulesHeading: 'プラットフォーム別ルール・月間件数',
    rulesNote: '2026-Q4 米国公式料率',
    ebayCatLabel: 'eBayカテゴリー',
    ebayCats: [
      { value: 'standard', label: '標準 (13.6%)' },
      { value: 'sneakers150', label: 'スニーカー $150+ (8%)' },
      { value: 'books', label: '書籍・メディア (15.3%)' },
      { value: 'guitars', label: 'ギター・ベース (6.7%)' },
    ],
    adRateLabel: '広告・ブースト率',
    monthlyOrdersLabel: '月間注文数',
    etsyOffsiteTitle: 'Etsy Offsite広告 (+15%)',
    etsyOffsiteSub: '年商$10k超は強制12%',
    amazonProTitle: 'Amazon大口 ($39.99/月)',
    amazonProSub: '小口$0.99/個を免除',
    poshShipTitle: 'Poshmark購入者ラベル',
    poshShipSub: '出品者送料$0（5lb以下）',
    xrayTitle: '米国売上税にも手数料がかかる「隠れコスト」',
    xrayOnEbay: 'eBayでの追加負担',
    xrayTemplate:
      '米国売上税{taxPct}%（{taxAmt}）に対し、eBayは税金分にも13.6%を課金するため1注文あたり<strong>{drag}</strong>が余分に引かれます。Mercari・Poshmark・Amazonは売上税への課金<strong>$0.00</strong>です。',
    kpiBestLabel: '1位：最も純利益が残るサイト',
    kpiBestReverseLabel: '最安の出品価格で目標達成',
    kpiSpreadLabel: '最高手数料サイトとの利益差',
    kpiSpreadReverseLabel: '必要出品価格の最大差額',
    kpiTaxLabel: 'eBay売上税課金ロス',
    kpiSavePrefix: '最大 ',
    kpiPerOrder: '/件 お得',
    kpiVsPrefix: '比較: ',
    kpiFeeWord: '手数料',
    kpiMarginWord: '利益率',
    kpiOnTaxPrefix: '売上税 ',
    kpiCollectedTaxSuffix: ' への課金分',
    kpiLowestListPrefix: '目標純利益 ',
    kpiForNetSuffix: ' 達成',
    kpiListGapPrefix: '最安と最高の価格差',
    ledgerHeadingForward: '米国7大マーケットプレイス純利益ランキング',
    ledgerHeadingReverse: '目標純利益を達成するための最低出品価格',
    ledgerSub: '各行をクリックすると手数料内訳と注意点を確認できます',
    pillBest: '利益1位',
    pillFocus: '注目',
    pillWorst: '最高手数料',
    feeChipSuffix: '% 手数料',
    payoutLabel: '入金額',
    breakEvenLabel: '損益分岐',
    marginSuffix: '% 利益率',
    baselineLabel: '基準',
    reverseListLabel: '必要出品価格',
    reverseEstFeePrefix: '想定手数料 ',
    taxDragSuffix: ' 売上税課金 ・ ',
    zeroTaxDrag: '売上税課金 $0 ・ ',
    keptSuffix: '% 残存',
    breakdownTitle: '2026年 手数料の詳細内訳',
    totalFeesLabel: 'プラットフォーム手数料合計',
    watchOutPrefix: '注意点 ・ ',
    deepDiveCta: '詳細計算ページ →',
    sellerCenterCta: '公式セラーページ ↗',
    wfTitle: '精算内訳シミュレーション',
    wfEffLabel: '実質手数料率:',
    wfStep1: '1. 購入者支払総額',
    wfStep2: '2. プラットフォーム手数料',
    wfStep3: '3. 送料＋仕入原価',
    wfStep4: '4. 出品者純利益',
    wfGrossPrefix: '売上 ',
    wfTaxSuffix: ' 州税',
    wfIncludesTaxDrag: 'うち売上税課金 ',
    wfZeroTaxDrag: '売上税課金 $0.00',
    wfShipLabel: '送料',
    wfCogsLabel: '原価',
    wfOfferTitle: '値下げ交渉の利益ライン',
    wfWalkAway: '赤字ライン < ',
    mobileSeeAll: '7社比較を見る ↓',
    bd: {
      ebayFvf: '落札手数料 (FVF)',
      ebayFixed: '注文固定手数料',
      ebayPromoted: 'Promoted Listings広告',
      etsyListing: '出品手数料',
      etsyTxn: '取引手数料 (6.5%)',
      etsyPayments: 'Etsy Payments決済 (3.0% + $0.25)',
      etsyOffsite: 'Offsite Ads外部広告 (15%, 上限$100)',
      etsyAds: 'Etsy広告費',
      poshUnder15: '一律手数料 ($15未満)',
      poshComm: 'Poshmark販売手数料 (20%)',
      mercariFlat: '一律販売手数料 (10%)',
      depopSelling: '米国販売手数料',
      depopPayments: 'Depop Payments決済 (3.3% + $0.45)',
      depopBoost: 'Boosted / 広告手数料',
      amazonRef: '販売手数料 (15%, 最低$0.30)',
      amazonInd: '小口出品・成約料',
      amazonPro: '大口プラン按分',
      amazonPpc: 'Amazon PPC広告費',
      shopifyCard: 'Shopify Payments決済 (2.9% + $0.30)',
      shopifySub: 'Basic月額按分',
      shopifyAd: '広告・獲得コスト',
      noteTaxIncl: '商品＋送料＋米国売上税に適用',
      noteItemShip: '商品価格＋購入者送料に適用',
      notePoshBuyerShip: '購入者が$7.97ラベル負担（5lb以下）・出品者送料$0',
      notePoshStandard: '商品価格のみ対象（売上税・送料除外）',
      noteMercari: '商品＋購入者送料対象・ACH出金$0',
      noteDepopZero: '米国標準出品は販売手数料0%',
      noteAmazonRef: '商品＋購入者送料対象・売上税除外',
      noteAmazonInd: '大口プラン($39.99/月)では$0',
      noteShopifyAnnual: '年払い($29/月)なら20件で$1.45/件',
    },
    catShort: {
      standard: '標準 13.6%',
      sneakers150: 'スニーカー 8.0%',
      books: '書籍 15.3%',
      guitars: 'ギター 6.7%',
    },
  },
  es: {
    cardTitle: 'Datos de tu Venta (USD)',
    cardSub: 'Cálculo instantáneo 2026 en los 7 marketplaces de EE. UU.',
    modeAria: 'Modo de cálculo',
    modeForward: 'Ganancia Neta',
    modeReverse: 'Precio Objetivo',
    presetsAria: 'Ejemplos reales de venta',
    presets: [
      { id: 'hoodie', title: 'Sudadera Vintage $60', meta: 'Costo $18 · Envío $6' },
      { id: 'sneakers', title: 'Sneakers $220 · 8%', meta: 'Costo $120 · eBay 8%' },
      { id: 'digital', title: 'Etsy Digital', meta: '$12 · Envío $0' },
      { id: 'mug', title: 'Taza Artesanal', meta: '$38 · Offsite Ads' },
      { id: 'boots', title: 'Botas 4 lb', meta: '$75 · Guía comprador' },
    ],
    salePriceLabel: 'Precio de Venta (USD)',
    targetNetLabel: 'Ganancia Neta Deseada (USD)',
    salePriceHint: 'Deslizador $5 – $500',
    targetNetHint: 'Meta $5 – $250 neto',
    cogsLabel: 'Costo del Producto (COGS)',
    sellerShipLabel: 'Envío Pagado por Vendedor',
    buyerShipLabel: 'Envío Cobrado al Comprador',
    salesTaxLabel: 'Impuesto de Ventas (%)',
    stateTaxPrefix: 'Sales tax:',
    shipTipText: '¿Pagas tarifas postales de mostrador? Ahorra ~$3/guía ·',
    shipTipCta: 'Ver Pirate Ship ($0/mes) →',
    rulesHeading: 'Reglas por Plataforma y Volumen',
    rulesNote: 'Tarifas EE. UU. 2026-Q4',
    ebayCatLabel: 'Categoría eBay',
    ebayCats: [
      { value: 'standard', label: 'Estándar (13.6%)' },
      { value: 'sneakers150', label: 'Sneakers $150+ (8%)' },
      { value: 'books', label: 'Libros / Media (15.3%)' },
      { value: 'guitars', label: 'Guitarras (6.7%)' },
    ],
    adRateLabel: 'Anuncios / Boost %',
    monthlyOrdersLabel: 'Pedidos / Mes',
    etsyOffsiteTitle: 'Etsy Offsite Ads (+15%)',
    etsyOffsiteSub: '12% obligatorio > $10k/año',
    amazonProTitle: 'Amazon Pro ($39.99/mes)',
    amazonProSub: 'Elimina $0.99/artículo',
    poshShipTitle: 'Guía Comprador Poshmark',
    poshShipSub: '$0 envío vendedor (≤ 5 lb)',
    xrayTitle: 'Alerta: Comisión sobre el Sales Tax (Impuesto)',
    xrayOnEbay: 'extra en eBay',
    xrayTemplate:
      'Con {taxPct}% de sales tax ({taxAmt}), eBay cobra 13.6% sobre el impuesto mismo — restando en silencio <strong>{drag}</strong> por pedido. Mercari, Poshmark y Amazon cobran <strong>$0.00</strong> sobre impuestos.',
    kpiBestLabel: '#1 Mayor Ganancia Neta',
    kpiBestReverseLabel: 'Menor Precio para tu Meta',
    kpiSpreadLabel: 'Ahorro vs Mayor Comisión',
    kpiSpreadReverseLabel: 'Diferencia de Precio Requerido',
    kpiTaxLabel: 'Arrastre por Impuesto (eBay)',
    kpiSavePrefix: 'Ahorra ',
    kpiPerOrder: '/pedido',
    kpiVsPrefix: 'vs ',
    kpiFeeWord: 'comisión',
    kpiMarginWord: 'margen',
    kpiOnTaxPrefix: 'Sobre ',
    kpiCollectedTaxSuffix: ' de sales tax',
    kpiLowestListPrefix: 'Meta neta ',
    kpiForNetSuffix: ' libre',
    kpiListGapPrefix: 'Brecha de precio',
    ledgerHeadingForward: 'Ranking de 7 Marketplaces por Ganancia Neta',
    ledgerHeadingReverse: 'Precio Mínimo de Publicación para tu Ganancia Meta',
    ledgerSub: 'Haz clic en cualquier fila para ver el desglose de comisiones y trampas ocultas',
    pillBest: 'Mayor Ganancia',
    pillFocus: 'Enfocado',
    pillWorst: 'Mayor Comisión',
    feeChipSuffix: '% com.',
    payoutLabel: 'Pago neto',
    breakEvenLabel: 'Equilibrio',
    marginSuffix: '% margen',
    baselineLabel: 'Base',
    reverseListLabel: 'Precio a publicar',
    reverseEstFeePrefix: 'Comisión est. ',
    taxDragSuffix: ' recargo tax · ',
    zeroTaxDrag: '$0 recargo tax · ',
    keptSuffix: '% retenido',
    breakdownTitle: 'Desglose de Comisiones 2026',
    totalFeesLabel: 'Total Comisiones de Plataforma',
    watchOutPrefix: 'Atención · ',
    deepDiveCta: 'Ver análisis completo →',
    sellerCenterCta: 'Abrir Portal de Vendedores ↗',
    wfTitle: 'Auditoría de Liquidación',
    wfEffLabel: 'Tasa efectiva:',
    wfStep1: '1. Pago del Comprador',
    wfStep2: '2. Comisiones',
    wfStep3: '3. Envío + Costo',
    wfStep4: '4. Ganancia Neta',
    wfGrossPrefix: 'Bruto ',
    wfTaxSuffix: ' tax',
    wfIncludesTaxDrag: 'Incluye recargo tax ',
    wfZeroTaxDrag: '$0.00 recargo por impuesto',
    wfShipLabel: 'Envío',
    wfCogsLabel: 'Costo',
    wfOfferTitle: 'Límite para Contraofertas',
    wfWalkAway: 'No bajar de < ',
    mobileSeeAll: 'Ver 7 Plataformas ↓',
    bd: {
      ebayFvf: 'Comisión Final (FVF)',
      ebayFixed: 'Tarifa fija por pedido',
      ebayPromoted: 'Promoted Listings',
      etsyListing: 'Tarifa de publicación',
      etsyTxn: 'Comisión de transacción (6.5%)',
      etsyPayments: 'Etsy Payments (3.0% + $0.25)',
      etsyOffsite: 'Offsite Ads (15%, tope $100)',
      etsyAds: 'Presupuesto Etsy Ads',
      poshUnder15: 'Tarifa fija (< $15)',
      poshComm: 'Comisión Poshmark (20%)',
      mercariFlat: 'Comisión plana (10%)',
      depopSelling: 'Comisión de venta EE. UU.',
      depopPayments: 'Depop Payments (3.3% + $0.45)',
      depopBoost: 'Boosted / Anuncios',
      amazonRef: 'Comisión por referencia (15%, mín. $0.30)',
      amazonInd: 'Tarifa plan Individual',
      amazonPro: 'Prorrateo plan Pro',
      amazonPpc: 'Amazon PPC ACoS',
      shopifyCard: 'Shopify Payments (2.9% + $0.30)',
      shopifySub: 'Prorrateo plan Basic',
      shopifyAd: 'Costo de anuncios / CAC',
      noteTaxIncl: 'Aplicado sobre artículo + envío + sales tax',
      noteItemShip: 'Sobre artículo + envío al comprador',
      notePoshBuyerShip: 'Comprador paga guía $7.97 (≤ 5 lb) · $0 envío vendedor',
      notePoshStandard: 'Solo precio del artículo · excluye tax y envío',
      noteMercari: 'Artículo + envío comprador · retiro ACH $0',
      noteDepopZero: '0% comisión de venta estándar en EE. UU.',
      noteAmazonRef: 'Artículo + envío comprador · excluye sales tax',
      noteAmazonInd: '$0 en plan Pro ($39.99/mes)',
      noteShopifyAnnual: 'Baja a $1.45/pedido en plan anual ($29/mes)',
    },
    catShort: {
      standard: 'Estándar 13.6%',
      sneakers150: 'Sneakers 8.0%',
      books: 'Libros 15.3%',
      guitars: 'Guitarras 6.7%',
    },
  },
};

export interface HubCopy {
  metaTitle: string;
  metaDesc: string;
  eyebrow: string;
  h1: string;
  lead: string;
  kpiSpreadLabel: string;
  kpiTaxLabel: string;
  kpiTaxSub: string;
  quickJumpTitle: string;
  quickJumpLinkText: string;
  tableEyebrow: string;
  tableTitle: string;
  tableLead: string;
  colPlatform: string;
  colFees: string;
  colFeePct: string;
  colTaxDrag: string;
  colPayout: string;
  colProfit: string;
  colBreakEven: string;
  etsyOffsiteRow: string;
  skipTitle: string;
  skipSub: string;
  skipBadge: string;
  skipPrefix: string;
  faqEyebrow: string;
  faqTitle: string;
  faqs: { q: string; a: string }[];
}

export function getHubCopy(lang: SupportedLang): HubCopy {
  const hoodieInput: FeeInput = {
    salePrice: 60,
    buyerShipping: 0,
    sellerShippingCost: 6,
    cogs: 18,
    salesTaxPct: 8,
    adRatePct: 0,
    etsyOffsiteAds: false,
    amazonProPlan: false,
    ebayCategory: 'standard',
    monthlyOrders: 20,
  };
  const ranked = compareAllMarketplaces(hoodieInput);
  const best = ranked[0];
  const worst = ranked[ranked.length - 1];
  const spread = best.netProfit - worst.netProfit;
  const ebay = ranked.find((r) => r.marketplace.id === 'ebay')!;
  const etsyOrg = ranked.find((r) => r.marketplace.id === 'etsy')!;
  const etsyOff = calculateMarketplaceFee(MARKETPLACE_BY_ID.etsy, { ...hoodieInput, etsyOffsiteAds: true });
  const etsyJump = etsyOff.totalFees - etsyOrg.totalFees;

  if (lang === 'ja') {
    return {
      metaTitle: '米国EC・越境転売 手数料計算機（2026年版）— eBay・Amazon・Etsy・Shopify比較',
      metaDesc: `eBay輸出・Amazon米国・Etsy・Mercari US・Depop・Poshmark・Shopifyの2026年USD手数料と純利益を一括比較。米国売上税への課金ロスや逆算価格も0ms算出。`,
      eyebrow: `${DATA_AUDIT_DATE} 米国公式料率検証済み ・ 7大プラットフォーム対応`,
      h1: '米国EC・越境販売の「隠れ手数料」と本当の手取りを1画面で比較。',
      lead: 'eBay輸出・Amazon米国・Etsy・Mercari US・Depop・Poshmark・Shopifyの2026年最新手数料（USD建て）を即時比較。見落としがちな「米国売上税への課金ロス」やEtsy外部広告、目標利益からの逆算価格まで正確に算出します。',
      kpiSpreadLabel: '1注文あたりの最大利益差',
      kpiTaxLabel: 'eBay米国売上税の課金ロス',
      kpiTaxSub: '州売上税にも13.6%が課金',
      quickJumpTitle: 'プラットフォーム別 2026年手数料計算機へ移動',
      quickJumpLinkText: '英語版の2社比較を見る →',
      tableEyebrow: `${DATA_AUDIT_DATE} 同一条件での実測シミュレーション`,
      tableTitle: '$60商品の販売で、各プラットフォームの純利益はいくら変わるか',
      tableLead: `すべて同一条件（販売価格 $60.00・仕入原価 $18.00・出品者送料 $6.00・米国売上税 8.0%・月間20注文）で試算した結果です。最も有利なサイトと不利なサイトの差は1件あたり${fmtUsd(spread)}、月20件で年間${fmtUsd(spread * 240)}の差になります。`,
      colPlatform: 'プラットフォーム',
      colFees: '手数料合計',
      colFeePct: '実質率',
      colTaxDrag: '売上税課金ロス',
      colPayout: '入金額',
      colProfit: '純利益',
      colBreakEven: '損益分岐',
      etsyOffsiteRow: 'Etsy + 15% Offsite広告経由',
      skipTitle: 'プラットフォーム別：利用を避けるべき出品者',
      skipSub: '商材と手数料体系のミスマッチを防ぐための明確な撤退基準です。',
      skipBadge: '明確な判断基準',
      skipPrefix: 'を避けるべきケース',
      faqEyebrow: '計算ロジックと越境ECの注意点',
      faqTitle: '米国マーケットプレイス手数料 よくある質問',
      faqs: [
        {
          q: '2026年時点で米国マーケットプレイスの中で手数料が最も安いのはどこですか？',
          a: `月額固定費なしの転売・越境販売では、販売手数料0%（決済3.3%+$0.45のみ）のDepop（米国）が最安で、$60販売（州税8%）の手数料は${fmtUsd(best.totalFees)}です。月20件以上の自社集客があるブランドはShopify Basic（2.9%+$0.30＋月額$39按分）が最安水準になります。`,
        },
        {
          q: 'eBay輸出で「手数料13.6%」のはずなのに実際は15%以上引かれるのはなぜですか？',
          a: `米国eBayは商品価格だけでなく、購入者送料と米国州売上税（Sales Tax）を含めた総額に13.6%を課金し、さらに$0.40の固定費を加算します。$60・州税8%の注文では税金部分だけで${fmtUsd(ebay.taxFeeDrag)}の余分な手数料が発生し、実質手数料は${fmtUsd(ebay.totalFees)}（${ebay.effectiveFeePct.toFixed(1)}%）になります。`,
        },
        {
          q: 'EtsyのOffsite Ads（15%）が発生すると利益はどう変わりますか？',
          a: `通常注文の$60では手数料${fmtUsd(etsyOrg.totalFees)}（${etsyOrg.effectiveFeePct.toFixed(1)}%）ですが、Offsite Ads経由で購入されると+${fmtUsd(etsyJump)}が加算され、合計${fmtUsd(etsyOff.totalFees)}（${etsyOff.effectiveFeePct.toFixed(1)}%）へ跳ね上がります。年商$10,000超は12%で強制適用となるため事前の値付けが不可欠です。`,
        },
        {
          q: '「目標利益から逆算」モードはどのように使えますか？',
          a: '仕入れ原価と国際・国内送料を入力し、手元に残したい純利益（USD）を指定するだけで、米国売上税課金やPoshmarkの$15未満$2.95ルールまで考慮した「最低出品価格」を7サイト同時に逆算します。',
        },
        {
          q: '日本から越境ECで出品する場合、為替手数料などは含まれていますか？',
          a: '本計算機は米国各社が公式に徴収するUSD建て手数料（販売・決済・月額按分・広告・売上税課金）を厳密に計算します。日本からの輸出時は、国際送料を「出品者負担送料」に入力し、Payoneer等の為替スプレッドや海外決済手数料は「広告・ブースト率」欄に数%上乗せすると実戦的な利益試算ができます。',
        },
        {
          q: 'この計算機に入力した原価や利益データはサーバーに送信されますか？',
          a: 'いいえ。すべての計算はお客様のブラウザ内で100%ローカル実行され、ログインも原価データの外部送信も一切行いません。',
        },
      ],
    };
  }

  return {
    metaTitle: 'Calculadora de Comisiones 2026: eBay, Amazon, Etsy y Más',
    metaDesc: `Compara comisiones reales 2026 en USD en eBay, Amazon, Etsy, Mercari, Depop, Poshmark y Shopify, incluyendo recargo sobre sales tax, Offsite Ads y precio objetivo.`,
    eyebrow: `Tarifas Oficiales EE. UU. ${DATA_AUDIT_DATE} · 7 Marketplaces`,
    h1: 'Descubre tu ganancia neta real tras comisiones ocultas en EE. UU.',
    lead: 'Compara al instante las comisiones 2026 en USD, el recargo oculto sobre el sales tax, Etsy Offsite Ads y el precio mínimo de venta en eBay, Amazon, Etsy, Mercari, Depop, Poshmark y Shopify.',
    kpiSpreadLabel: 'Diferencia Máx. por Pedido',
    kpiTaxLabel: 'Recargo Sales Tax (eBay)',
    kpiTaxSub: '13.6% cobrado sobre el impuesto',
    quickJumpTitle: 'Calculadoras Dedicadas por Plataforma (2026)',
    quickJumpLinkText: 'Ver comparativas cara a cara (EN) →',
    tableEyebrow: `Auditoría Exacta ${DATA_AUDIT_DATE} en USD`,
    tableTitle: 'Números Reales: Dónde Pierdes Margen en una Venta de $60',
    tableLead: `Todas las filas usan exactamente los mismos datos ($60.00 de venta, $18.00 de costo, $6.00 de envío del vendedor, 8.0% de sales tax y 20 pedidos al mes). La diferencia entre la plataforma más rentable y la más cara es de ${fmtUsd(spread)} por pedido — ${fmtUsd(spread * 240)} al año con 20 ventas mensuales.`,
    colPlatform: 'Plataforma',
    colFees: 'Comisiones',
    colFeePct: '% Real',
    colTaxDrag: 'Recargo Tax',
    colPayout: 'Pago Neto',
    colProfit: 'Ganancia',
    colBreakEven: 'Equilibrio',
    etsyOffsiteRow: 'Etsy + 15% Offsite Ads',
    skipTitle: 'Quién Debería Evitar Cada Marketplace',
    skipSub: 'Criterios directos de margen para no perder dinero en la plataforma equivocada.',
    skipBadge: 'Reglas Sin Rodeos',
    skipPrefix: 'Evita ',
    faqEyebrow: 'Metodología de Comisiones 2026',
    faqTitle: 'Preguntas Frecuentes sobre Comisiones en EE. UU.',
    faqs: [
      {
        q: '¿Qué marketplace de EE. UU. cobra menos comisiones en 2026?',
        a: `Para reventa sin mensualidad, Depop (EE. UU.) deja la mayor ganancia neta con 0% de comisión de venta más 3.3% + $0.45 de procesamiento (${fmtUsd(best.totalFees)} en una venta de $60 con 8% de sales tax). Para marcas con audiencia propia y 20+ pedidos al mes, Shopify Basic ofrece la menor tasa variable (2.9% + $0.30 + $39/mes prorrateados).`,
      },
      {
        q: '¿Por qué eBay descuenta más del 13.6% de mi precio de venta?',
        a: `eBay aplica su 13.6% sobre el total del checkout del comprador — artículo, envío cobrado y sales tax estatal — más $0.40 fijos en pedidos mayores a $10. En una venta de $60 con 8% de sales tax, eBay cobra ${fmtUsd(ebay.taxFeeDrag)} extra solo sobre el impuesto, elevando la comisión total a ${fmtUsd(ebay.totalFees)} (${ebay.effectiveFeePct.toFixed(1)}%).`,
      },
      {
        q: '¿Cómo cambia mi ganancia si entra una venta por Etsy Offsite Ads (15%)?',
        a: `Un pedido orgánico de $60 en Etsy cuesta ${fmtUsd(etsyOrg.totalFees)} (${etsyOrg.effectiveFeePct.toFixed(1)}%). Si llega desde un anuncio externo, Etsy suma 15% (+${fmtUsd(etsyJump)}, tope $100), llevando el cobro a ${fmtUsd(etsyOff.totalFees)} (${etsyOff.effectiveFeePct.toFixed(1)}%). Al pasar $10,000/año el cargo es 12% obligatorio.`,
      },
      {
        q: '¿Cómo funciona el modo «Precio Objetivo» (cálculo inverso)?',
        a: 'Cambia al modo Precio Objetivo e ingresa los dólares exactos de ganancia neta que deseas conservar tras comisiones, costo y envío. FeeShelf resuelve las reglas exactas de cada plataforma — incluyendo impuestos sobre comisiones y topes mínimos — para darte el precio exacto al que debes publicar.',
      },
      {
        q: '¿Sirve esta calculadora si vendo en marketplaces de EE. UU. desde Latinoamérica?',
        a: 'Sí. Todas las fórmulas usan las tarifas oficiales en USD de las tiendas de EE. UU. (eBay, Amazon, Etsy, Shopify, etc.). Si operas transfronterizo, suma tu costo real de envío internacional en «Envío Pagado por Vendedor» y cualquier diferencial cambiario en «Anuncios / Boost %».',
      },
      {
        q: '¿Se guardan mis costos o precios en algún servidor?',
        a: 'No. Todos los cálculos corren 100% en tu navegador de forma instantánea, sin registro y sin enviar tus márgenes a ningún servidor externo.',
      },
    ],
  };
}

export const LAYOUT_I18N: Record<
  'en' | 'ja' | 'es',
  {
    brandTag: string;
    homeHref: string;
    nav: { label: string; href: string }[];
    rightCtaHome: { label: string; href: string };
    rightCtaOther: { label: string; href: string };
    menuAria: string;
    footerTagline: string;
    footerCopyright: string;
    footerLocalBadge: string;
    legal: { about: string; privacy: string; terms: string; refund: string };
    nextStepEyebrow: string;
    nextStepContinue: string;
    nextStepOpen: string;
  }
> = {
  en: {
    brandTag: '2026 Fee Engine',
    homeHref: '/',
    nav: [
      { label: 'Calculator', href: '/' },
      { label: 'Compare', href: '/compare/' },
      { label: 'Guides', href: '/guides/' },
      { label: 'Chrome Extension', href: '/extension/' },
      { label: 'About', href: '/about/' },
    ],
    rightCtaHome: { label: 'Chrome Extension', href: '/extension/' },
    rightCtaOther: { label: 'Compare 7 Platforms', href: '/#calculator' },
    menuAria: 'Open navigation menu',
    footerTagline:
      'Independent 2026 US marketplace fee & net-payout engine. Zero-latency browser math across eBay, Etsy, Poshmark, Mercari, Depop, Amazon & Shopify.',
    footerCopyright: 'Verified 2026-Q4 US schedules.',
    footerLocalBadge: '100% Client-Side Computation',
    legal: { about: 'About', privacy: 'Privacy', terms: 'Terms', refund: 'Refund' },
    nextStepEyebrow: 'Recommended Next Steps',
    nextStepContinue: 'Continue on FeeShelf',
    nextStepOpen: 'Open →',
  },
  ja: {
    brandTag: '2026年 米国手数料計算',
    homeHref: '/ja/',
    nav: [
      { label: '7社一括計算', href: '/ja/' },
      { label: 'eBay計算機', href: '/ja/ebay-fee-calculator/' },
      { label: 'Amazon計算機', href: '/ja/amazon-fee-calculator/' },
      { label: 'Etsy計算機', href: '/ja/etsy-fee-calculator/' },
      { label: 'Shopify計算機', href: '/ja/shopify-fee-calculator/' },
    ],
    rightCtaHome: { label: 'eBay輸出を計算', href: '/ja/ebay-fee-calculator/' },
    rightCtaOther: { label: '7社を一括比較', href: '/ja/#calculator' },
    menuAria: 'ナビゲーションメニューを開く',
    footerTagline:
      '米国7大マーケットプレイス（eBay・Amazon・Etsy・Mercari US・Depop・Poshmark・Shopify）の2026年公式USD手数料・純利益をブラウザ内で即時計算します。',
    footerCopyright: '2026-Q4 米国公式料率検証済み',
    footerLocalBadge: '100% ブラウザ内ローカル計算',
    legal: { about: '運営情報', privacy: 'プライバシー', terms: '利用規約', refund: '返金ポリシー' },
    nextStepEyebrow: '次に見るべき計算ツール',
    nextStepContinue: 'FeeShelf 日本語版で比較',
    nextStepOpen: '開く →',
  },
  es: {
    brandTag: 'Motor de Comisiones 2026',
    homeHref: '/es/',
    nav: [
      { label: 'Calculadora 7 en 1', href: '/es/' },
      { label: 'eBay', href: '/es/ebay-fee-calculator/' },
      { label: 'Amazon', href: '/es/amazon-fee-calculator/' },
      { label: 'Etsy', href: '/es/etsy-fee-calculator/' },
      { label: 'Shopify', href: '/es/shopify-fee-calculator/' },
    ],
    rightCtaHome: { label: 'Calcular eBay', href: '/es/ebay-fee-calculator/' },
    rightCtaOther: { label: 'Comparar 7 Plataformas', href: '/es/#calculator' },
    menuAria: 'Abrir menú de navegación',
    footerTagline:
      'Calculadora independiente 2026 de comisiones y ganancia neta en USD para eBay, Amazon, Etsy, Mercari, Depop, Poshmark y Shopify en Estados Unidos.',
    footerCopyright: 'Tarifas EE. UU. 2026-Q4 verificadas.',
    footerLocalBadge: '100% Cálculo Local en tu Navegador',
    legal: { about: 'Acerca de', privacy: 'Privacidad', terms: 'Términos', refund: 'Reembolsos' },
    nextStepEyebrow: 'Siguientes Calculadoras Recomendadas',
    nextStepContinue: 'Continuar en FeeShelf',
    nextStepOpen: 'Abrir →',
  },
};
