# Sources — 6-process-critique / social

Researched 2026-12-13. "Verified" = the page itself was fetched or the official page surfaced in search with matching text. "Secondary" = figure known only via third-party coverage; treat with the confidence noted in the cards. Platform-funded studies are flagged — they are correlational and commercially motivated.

## Platform documentation (official)

| key | Title / author | URL | What was taken | Status |
|---|---|---|---|---|
| tiktok-ads-infeed-specs | TikTok Auction In-Feed Ads specifications (TikTok Ads Help, updated June 2026) | https://ads.tiktok.com/help/article/video-ads-specifications?lang=en | 9:16 ≥ 540×960; ≤ 10 min; ≤ 500 MB; ≥ 516 kbps; safe-zone files depend on caption length/anchors | Verified (fetched) |
| tiktok-topview-specs | TopView ad specifications (TikTok Ads Help) | https://ads.tiktok.com/help/article/tiktok-reservation-topview?lang=en | 5–60 s, 9–15 s recommended, ≥ 2,500 kbps | Search snippet of official page |
| tiktok-creative-codes | Creative Codes (TikTok for Business) | https://ads.tiktok.com/business/en-US/creative-codes | Six codes; hook/body/close + strong CTA; vertical 9:16 ≥ 720p; leave room for UI; sound (Kantar 2021) | Verified (fetched) |
| tiktok-7-top-tips | 7 Top Creative Tips (TikTok PDF) | https://ads.tiktok.com/business/library/7TopCreativeTips.pdf | In-Feed 5–60 s allowed, 21–34 s recommended | Search snippet of official PDF |
| tiktok-works-2023 | TikTok Works: Recut, Remix, Reimagine (TikTok PDF, 2023) | https://ads.tiktok.com/business/library/TikTok_Works_Recut_Remix_Reimagine.pdf | "No magic number" for length (contradicts 21–34 s) | Search snippet |
| tiktok-video-play-metrics | Video play metrics (TikTok Ads Help) | https://ads.tiktok.com/help/article/video-play?lang=en | Views and 100 % completions exclude replays; average watch time includes replays | Secondary summary of official page |
| tiktok-foryou-2020 | How TikTok recommends videos #ForYou (TikTok Newsroom, June 2020) | https://newsroom.tiktok.com/en-us/how-tiktok-recommends-videos-for-you | Interaction signals; finishing a longer video as strong indicator | From prior knowledge; not re-fetched |
| tiktok-upload-limits | TikTok upload length (aggregated guides: Shopify, Kapwing, Sked, Ayrshare API docs) | https://www.shopify.com/blog/tiktok-video-size | Upload up to 60 min, in-app 10 min, API 10 min, 23–60 fps | Secondary, conflicting |
| tiktok-kantar-sound-2021 | Kantar report: brands driving impact with sound on TikTok (TikTok blog, 2021) | https://ads.tiktok.com/business/en-US/blog/kantar-report-how-brands-are-making-noise-and-driving-impact-with-sound-on-tiktok | 88 % say sound essential; 73 % stop for ads with audio; sound-on lifts PI | Official, platform-funded; 88 % attribution inconsistent (Nielsen 2020 vs Kantar 2021) |
| youtube-shorts-3min | Understand three-minute YouTube Shorts (YouTube Help 15424877) | https://support.google.com/youtube/answer/15424877 | Square/vertical ≤ 3 min = Short since 2024-10-15 | Official (search snippet) |
| youtube-encoding | YouTube recommended upload encoding settings (YouTube Help 1722171) | https://support.google.com/youtube/answer/1722171 | 1080p SDR 8 Mbps @24–30, 12 Mbps @48–60; AAC 384 kbps stereo; upload native fps | Official (search snippet) |
| youtube-engaged-views | Engaged views explained (Inside YouTube blog) | https://blog.youtube/inside-youtube/engaged-views-youtube-explained/ | Views from first frame; engaged views threshold unpublished; "viewed vs swiped away" | Official; date of change conflicts (Mar 2025 vs Aug 2026) |
| youtube-ad-safe-zone | Google vertical ads safe-area template, as read by Socialync / Faceless.so | https://www.socialync.io/tools/safe-zones/youtube-shorts | 288 top / 672 bottom / 48 left / 192 right on 1080×1920 | Secondary reading of official template |
| meta-reels-safe-zone | Meta Reels ads safe zone guidance (14 % top / 35 % bottom / 6 % sides; 40 % bottom with disclaimer) via Lilach Bullock, Billo, AdNabu | https://www.lilachbullock.com/instagram-reels-safe-zone/ | Percentages and pixel conversions | Secondary (Meta page not fetched) |
| meta-reels-ad-specs | Meta Reels ad specs via Sprout Social / QuickFrame | https://sproutsocial.com/insights/instagram-ad-sizes/ | ≤ 4 GB, H.264, AAC ≥ 128 kbps, 1 s–15 min | Secondary, conflicting |
| instagram-reels-length | Instagram Reels length (Buffer; Instapect; Mosseri Jan 2025 "up to three minutes") | https://buffer.com/resources/instagram-reels-length/ | 20 min in-app reported (2026 rollout); ≤ 3 min eligible for non-follower recommendations | Secondary |
| instagram-originality | Instagram originality / watermark guidance (Mosseri statements via Hootsuite, Sprout) | https://blog.hootsuite.com/instagram-algorithm/ | Original creators favored; reposts replaced by original; watermark downranking | Secondary |
| mosseri-ranking-signals | Mosseri, Jan 2025: watch time, likes per reach, sends per reach (via Buffer, SocialPilot) | https://buffer.com/resources/instagram-algorithms/ | Signal names; weights undisclosed | Secondary |

## Platform-funded effectiveness research

| key | Title / author | URL | What was taken | Status |
|---|---|---|---|---|
| facebook-iq-3s | Facebook research on mobile feed video (2016) via AdExchanger / Marketing Dive | https://www.marketingdive.com/news/facebook-offers-tips-for-converting-tv-ads-to-mobile/448510/ | ~47 % of value in first 3 s, ~74 % in first 10 s | Secondary, dated |
| facebook-nielsen-brief-views | Facebook–Nielsen brief-view brand lift study via MarTech | https://martech.org/even-brief-video-views-drive-brand-lift-facebook-nielsen-study-finds | Ad recall/awareness lift from ≤ 3 s views | Secondary, dated |
| meta-toluna-2025 | Meta × Toluna: what makes short-form video ads work (c. 2025; 100 ads, 65 variables, DE/UK/IT/TR) | https://tolunacorporate.com/what-makes-short-form-video-ads-work-meta-toluna-study/ | Brand+message ≤ 5 s ≈ 1.7×; brand > once ≈ 1.8×; brand presence < 25 % duration ≈ 4.8×; audio+visual message ≈ 1.8× brand interest | Secondary coverage (ppc.land, Social Media Today); correlational |
| google-abcd | The ABCDs of effective video ads (Google) + Kantar validation (2021, n≈11,000 ads) | https://www.youtube.com/intl/en_ae/ads/abcds-of-effective-video-ads ; https://www.kantar.com/industries/technology-and-telecoms/validating-googles-abcd-framework-with-the-power-of-artificial-intelligence | Brand early/often/richly; +30 % short-term sales likelihood (modelled, not measured) | Official, platform-funded |
| verizon-publicis-2019 | Verizon Media & Publicis Media caption survey (2019, n≈5,616 US adults) via 3Play Media, StreamingMedia | https://www.3playmedia.com/blog/verizon-media-and-publicis-media-find-viewers-want-captions/ | 69 % sound off in public, 25 % private; 80 % more likely to finish with captions (share of respondents) | Secondary |
| warc-tiktok-music | WARC: TikTok insights on music in ads (Kantar/hotspex) | https://www.warc.com/content/feed/tiktok-insights-on-the-effect-of-music-in-ads/en-GB/6561 | Recognisable music better liked / higher PI; instrumentals better brand recall | Secondary |

## Peer-reviewed / academic

| key | Reference | What was taken |
|---|---|---|
| thorpe-1996 | Thorpe, Fize & Marlot (1996). Speed of processing in the human visual system. *Nature* 381 | Scene categorisation within ~150 ms |
| abrams-christ-2003 | Abrams & Christ (2003). Motion onset captures attention. *Psychological Science* 14 | Onset of motion (not motion per se) captures attention |
| franconeri-simons-2003 | Franconeri & Simons (2003). Moving and looming stimuli capture attention. *Perception & Psychophysics* 65 | Looming captures attention; receding does not |
| lang-1993-cuts | Lang, Geiger, Strickwerda & Sumner (1993). Effects of related and unrelated cuts on viewers' attention, processing capacity and memory. *Communication Research* 20(1) | Related cuts cheaper than unrelated cuts |
| lang-1999-pacing | Lang, Bolls, Potter & Kawahara (1999). Effects of production pacing and arousing content on information processing. *J. Broadcasting & Electronic Media* 43(4) | Fast pacing + arousing content → overload |
| lang-orienting-review | Review of cardiac orienting in media (Journal of Cognition) | https://journalofcognition.org/articles/43 — camera changes keep eliciting orienting with repetition |
| loewenstein-1994 | Loewenstein (1994). The psychology of curiosity. *Psychological Bulletin* 116 | Information-gap theory |
| kang-2009 | Kang et al. (2009). The wick in the candle of learning. *Psychological Science* 20 | Inverted-U curiosity vs confidence; reward; better memory | 
| zeigarnik-meta | Ghibellini & Meier, meta-analysis of the Zeigarnik effect (year to verify) | No general memory advantage for unfinished tasks; resumption tendency |
| kahneman-peak-end | Fredrickson & Kahneman (1993) *JPSP* 65; Kahneman et al. (1993) *Psychological Science* 4 | Peak-end rule, duration neglect |
| huron-2006 | Huron (2006). *Sweet Anticipation: Music and the Psychology of Expectation*. MIT Press | ITPRA expectation/reward model |
| reber-2004 | Reber, Schwarz & Winkielman (2004). Processing fluency and aesthetic pleasure. *PSPR* 8(4) — https://pages.ucsd.edu/~pwinkielman/reber-schwarz-winkielman-beauty-PSPR-2004.pdf | Fluency → pleasure; symmetry, contrast |
| berlyne-1971 | Berlyne (1971). *Aesthetics and Psychobiology* | Inverted-U of novelty/complexity and liking |
| gestalt-closure | Wagemans et al. (2012). A century of Gestalt psychology in visual perception. *Psychological Bulletin* 138 | Closure / good form |

## Practice standards

| key | Source | What was taken |
|---|---|---|
| netflix-timed-text | Netflix Timed Text Style Guide (partnerhelp.netflixstudios.com) | Adult reading speed ~17–20 characters/s |
| bbc-subtitles | BBC Subtitle Guidelines (bbc.github.io/subtitle-guidelines) | ~160–180 words per minute |

## Third-party measurements and journalism (lower confidence)

| key | Source | URL | What was taken |
|---|---|---|---|
| clear-cortex-tiktok | Clear Cortex: TikTok safe zones in pixels | https://clear-cortex.com/insights/tiktok-safe-zones | 240/660/120, right 300 below y 840; anchor 812–1,014 bottom; 720×1280 vs 1080×1920 confusion (fetched) |
| vidova-safe-zones | Vidova: TikTok, Reels & Shorts safe zones (Oct–Dec 2026) | https://vidova.ai/blog/instagram-reels-tiktok-youtube-shorts-safe-zones | Organic margins per app (fetched) |
| faceless-shorts | Faceless.so Shorts safe zone template | https://faceless.so/tools/youtube-shorts-safe-zone | Shorts organic 144/470/40/178; ads 288/672/48/192 |
| aicarousels-shorts | aiCarousels Shorts safe-zone checker | https://www.aicarousels.com/free-tools/youtube-safe-zone-checker | Shorts bottom 461, right 173, left 65 |
| sprout-tiktok-views | Sprout Social: how to get more views on TikTok | https://sproutsocial.com/insights/how-to-get-more-views-on-tiktok/ | Loop counting claims (unverified) |
| vendor-completion-benchmarks | ttcalculator completion-by-length; Kapwing short-form stats 2026 | https://ttcalculator.net/data/engagement/completion-rate-by-video-length/ | Completion falls with length; numbers are estimates (low) |
| livescience-oddly-satisfying | Live Science; Discover Magazine on "oddly satisfying" videos | https://www.livescience.com/62091-oddlysatisfying-videos-satisfying.html | No direct studies exist |
