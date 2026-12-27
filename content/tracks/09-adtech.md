# adtech: Ad tech and retail media
Line: An auction in the time it takes a page to load. Great data problems, hard deadlines, and a language of its own.

## ad-tech: How ad tech fits together
Learn who pays whom, and the acronyms stop being noise. Every company here is a buyer's agent, a seller's agent, or a meeting place.

- [ ] Draw the path of one ad request from page to advertiser
- [ ] Say what a DSP, an SSP, an exchange and an ad server each do
- [ ] Follow one dollar and name everyone who takes a share
- [The AdTech Book, 2026 edition](https://www.avenga.com/whitepapers/adtech-book/) by Avenga, formerly Clearcode | book 240m | The standard introduction. Free, but they ask for your details.
- [Real-time bidding](https://developers.google.com/authorized-buyers/rtb/get-started/start) by Google | read 20m | How it looks to an engineer connecting to an exchange.
- [Skillshop](https://skillshop.withgoogle.com/) by Google | course 180m | Free. The buyer's view: campaigns, targeting and measurement.

Drill 40m: Open a news site with the network panel showing. Find the bid requests, count the companies contacted, and look up three of them.

Q: DSP or SSP: which one works for the advertiser?
A: The DSP, or demand-side platform.
Q: What is an impression?
A: One ad shown once. Prices are quoted per thousand, as CPM.
Q: What does an ad server do that an exchange does not?
A: Chooses and delivers the creative, and counts what was shown.

## ad-auctions: Auctions and OpenRTB
Needs: ad-tech
Around 100 milliseconds to read a request, value it, and answer. The auction's rules decide what an honest bid looks like.

- [ ] Read a real OpenRTB bid request
- [ ] Explain why first-price auctions brought bid shading
- [ ] Compute the clearing price with a floor
- [OpenRTB 2.x specification](https://github.com/InteractiveAdvertisingBureau/openrtb2.x) by IAB Tech Lab | ref 60m | Read the object model and the example requests.
- [OpenRTB overview](https://iabtechlab.com/standards/openrtb/) by IAB Tech Lab | read 6m | What the standard covers and how the versions relate.
- [Display advertising with real-time bidding](https://arxiv.org/abs/1610.03013) by Wang, Zhang and Yuan | book 180m | A free monograph on auctions, bidding and pacing. The serious treatment.
- [Prebid documentation source](https://github.com/prebid/prebid.github.io) by Prebid | ref 30m | Header bidding, from the project that defined it. On GitHub because ad blockers often block the site.

Drill 45m: Take a sample bid request from the spec. Write a function that returns a valid bid response, or no bid, in under 10 milliseconds.

Q: In a second-price auction, what should you bid?
A: What it is worth to you. You pay the runner-up's price, so shading does not help.
Q: What is bid shading?
A: Bidding below your value in a first-price auction, to avoid overpaying.
Q: What is header bidding?
A: The page asks several exchanges at once, before the ad server decides.

## retail-media: Retail media
Needs: ad-tech
A shop sells ads on its own shelves and can see the sale. That closed loop is the whole appeal, and measuring it honestly is the hard part.

- [ ] Explain on-site, off-site and in-store with an example of each
- [ ] Define return on ad spend, and say what it hides
- [ ] Sketch the tables behind a retail media report
- [What is a retail media network?](https://advertising.amazon.com/blog/retail-media-networks) by Amazon Ads | read 9m | The basics from the largest player.
- [Retail Media 101](https://iabeurope.eu/wp-content/uploads/IAB-Europes-Retail-Media-101-Guide-1.pdf) by IAB Europe | read 40m | A neutral guide to formats, players and buying.
- [Retail media measurement guidelines](https://www.iab.com/wp-content/uploads/2024/01/IAB_Retail_Media_Measurement_Guidelines_January2024.pdf) by IAB and MRC | ref 60m | How impressions, attribution and incrementality should be counted. Data engineers build this.

Drill 45m: Design the tables for sponsored products: impressions, clicks and orders. Then write the query for return on ad spend with a 14-day window.

Q: Why is retail media called closed loop?
A: The same company sees both the ad and the purchase.
Q: What does ROAS leave out?
A: Whether the sale would have happened anyway.
Q: What is an attribution window?
A: How long after an ad a sale may still be credited to it.

## ad-serving: Ad serving at scale
Needs: ad-tech, caching, distributed-systems
Thousands of requests a second, each with a hard deadline. Everything is in memory, and a late answer is a wrong one.

- [ ] Split a 100 ms budget across the steps of a bid
- [ ] Pace a daily budget so that it lasts the day
- [ ] Degrade on purpose when a dependency is slow
- [The Tail at Scale](https://research.google/pubs/the-tail-at-scale/) by Dean and Barroso | read 30m | Why rare slowness becomes common when you fan out, and what to do.
- [Serving ads beyond LinkedIn](https://www.linkedin.com/blog/engineering/archive/serving-ads-beyond-linkedin-via-real-time-bidding) by LinkedIn Engineering | read 7m | A real design at tens of thousands of queries a second.
- [Behind the curtain of a bidder service](https://experienceleaguecommunities.adobe.com/adobe-advertising-2/behind-the-curtain-of-a-high-performance-bidder-service-429) by Adobe | read 10m | Local stores, pacing data and a 60 ms target.
- [Ad click prediction](https://research.google/pubs/ad-click-prediction-a-view-from-the-trenches/) by McMahan et al. | read 45m | Google's lessons from predicting clicks in production.

Drill 60m: Write a tiny ad server: 1,000 campaigns in memory, filter, rank, respond. Load test it, and report p99.

Q: Why does fan-out make slow responses common?
A: One request waits for the slowest of many. With 100 calls, a 1-in-100 delay hits most requests.
Q: What is budget pacing?
A: Slowing or skipping bids so that spend follows a planned curve through the day.
Q: What is a hedged request?
A: Send a second copy after a short wait, and use whichever answer comes first.

## attribution: Attribution and incrementality
Needs: ad-tech, sql
Attribution shares out credit. Incrementality asks what the ad caused. They often disagree, and the second is the one that matters.

- [ ] Write last-touch, linear and position-based attribution in SQL
- [ ] Design a holdout test, with its size worked out first
- [ ] Tell a client why the platforms' numbers add up to more than their sales
- [Getting started with incrementality testing](https://www.haus.io/blog/getting-started-with-incrementality-testing) by Haus | read 34m | Vendor-written and practical, from design to reading results.
- [Causal Inference for the Brave and True](https://matheusfacure.github.io/python-causality-handbook/landing-page.html) by Matheus Facure | book 300m | Free, in Python, and genuinely funny. Read parts one and two.
- [Amazon Ads multi-touch attribution](https://arxiv.org/abs/2508.08209) by Amazon Ads | read 45m | How a very large platform combines models with experiments.
- [Measuring ad effectiveness using geo experiments](https://research.google/pubs/measuring-ad-effectiveness-using-geo-experiments/) by Google | read 40m | When you cannot split people, split places.
- [GeoLift](https://facebookincubator.github.io/GeoLift/) by Meta | do 60m | Open-source tooling for exactly that.

Drill 45m: On made-up journeys, compute credit under three attribution models. Write two sentences for a client on why they differ.

Q: What does multi-touch attribution measure?
A: How credit is shared among the ads someone saw. It shows correlation, not cause.
Q: What is a holdout group?
A: People deliberately not shown the ad, so you can see what would have happened anyway.
Q: Why might two platforms both claim the same sale?
A: Each sees only its own ads, and credits itself.
