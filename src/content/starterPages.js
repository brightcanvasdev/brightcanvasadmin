// First drafts for the four local pages. They are added as drafts, so nothing
// is public until it has been read and published in the panel.
const WEBSITE_PLANS = [
  { name: "Basic website", price: "", yearly: "", items: "8-page WordPress website\nWorks on phones, tablets and computers\nContact form sent to your email\nWhatsApp chat button\nGoogle Maps on your contact page" },
  { name: "Website with SEO", price: "", yearly: "", items: "Everything in the basic website\nTitles, headings and descriptions written for search\nGoogle Business Profile setup\nSearch Console and Analytics setup\nStructured data, sitemap and an llms.txt file for AI search tools" },
  { name: "Website with guided chatbot", price: "", yearly: "", items: "Everything in the SEO website\nTap-to-choose chatbot for products and quotes\nCollects name, phone and requirement\nHands the chat over to WhatsApp\nChat leads emailed to you" },
  { name: "Website with AI chat", price: "", yearly: "", items: "Everything in the chatbot website\nVisitors can type any question\nTrained on your own product content\nPasses to a person when it is unsure\nHindi support\nChat history dashboard" },
];
const WEBSITE_NOTE = "Not sure which one fits? Tell us what you need and we will send a written quote with the scope, the price and the yearly running cost before work starts.";
const DESIGN_PLANS = [
  { name: "Logo and brand identity", price: "", yearly: "", items: "Logo and its variations\nColours and fonts\nA short guide so everyone uses them the same way" },
  { name: "Social media creatives", price: "", yearly: "", items: "Single posts and carousels\nOne consistent look across the month\nSized for the platforms you use" },
  { name: "Static ad creatives", price: "", yearly: "", items: "Designs for Meta, Google and LinkedIn ads\nMore than one idea to test\nOne clear message for each ad" },
  { name: "Marketing material", price: "", yearly: "", items: "Brochures and presentations\nBanners and event material\nFiles ready for print or screen" },
];
const DESIGN_NOTE = "Design prices depend on how many pieces you need and how often. Tell us your list and we will send a written quote before any work starts.";

export const STARTER_PAGES = [
  {
    order: 1,
    slug: "graphic-design-company-gurgaon",
    label: "Graphic design in Gurgaon",
    area: "Gurgaon",
    keyword: "graphic design company in gurgaon",
    heading: "Graphic design company in Gurgaon for brands that need to be noticed",
    seoTitle: "Graphic Design Company in Gurgaon | Bright Canvas",
    seoDescription: "Logos, social media creatives and ad designs for Gurgaon businesses. Work directly with the Bright Canvas team and get a written quote before you start.",
    intro: "Bright Canvas designs logos, social media creatives and ads for businesses in Gurgaon. You tell us what the design has to achieve, and we make something people stop and look at.",
    pricesTitle: "What we can design for you",
    prices: DESIGN_PLANS,
    priceNote: DESIGN_NOTE,
    body: `<h2>When a Gurgaon business usually needs a design partner</h2>
<p>Gurgaon is a crowded place to sell anything. A buyer in Cyber City or on Golf Course Road sees dozens of ads, decks and posts in a day, and most of them look alike. Businesses tend to look for outside design help at one of these moments:</p>
<ul><li><strong>You are hiring a designer, but the work can't wait.</strong> The launch or the campaign is now, and hiring takes time.</li><li><strong>Your posts look different every week.</strong> Several people make them, and nobody owns the look.</li><li><strong>Your ads have stopped working.</strong> The offer is fine, but people have seen the same creative too often.</li><li><strong>You are pitching to bigger clients.</strong> Your deck and logo no longer match the company you have become.</li></ul>
<h2>How a design project works</h2>
<ol><li><strong>Brief.</strong> We ask who the design is for, where they will see it and what they should do next.</li><li><strong>Direction.</strong> We share the idea and visual style first, so you can correct the course early.</li><li><strong>Design.</strong> We build the pieces and take your feedback in one place.</li><li><strong>Handover.</strong> You get final files in the sizes you need.</li></ol>
<h2>What makes a creative work</h2>
<p>Good graphic design is not decoration. Each piece should have one message, one thing to look at first, and text that can be read on a phone without zooming in. We check every creative against those three points before you see it.</p>
<p>If you run ads, we suggest testing two or three different ideas instead of one idea in several colours. You learn more about what your buyers respond to, and the next set of designs starts from evidence.</p>
<h2>Agency, freelancer or in-house designer?</h2>
<p>A freelancer suits a one-off piece. An in-house designer makes sense when there is enough work to fill every day. An agency fits the space in between: steady work, several formats, and no gap when one person is on leave. If a freelancer is the better choice for what you need, we will tell you.</p>
<h2>Working with us from Gurgaon</h2>
<p>Bright Canvas is based in Greater Noida, in the same NCR region. We run projects online with calls and shared previews, so you don't lose half a day to a meeting across the city. Need a website too? See our <a href="/services/website-design-development-company-gurgaon">website design and development for Gurgaon businesses</a>.</p>`,
    faqs: [
      { q: "How much does graphic design cost in Gurgaon?", a: "It depends on the number of pieces, the formats and how often you need them. A single logo and a monthly set of creatives are priced very differently. Send us your list and we will give you a written quote." },
      { q: "Do you have an office in Gurgaon?", a: "No. We are based in Greater Noida and work with Gurgaon businesses online, through calls and shared previews." },
      { q: "Can you follow our existing brand guidelines?", a: "Yes. Share your logo files, colours and fonts, and we will design within them. If you don't have guidelines, we can create a short set first." },
      { q: "Can you design ads that we run ourselves?", a: "Yes. We can design static ad creatives and hand over the files, and your team or media agency can run them." },
    ],
  },
  {
    order: 2,
    slug: "website-design-development-company-gurgaon",
    label: "Website design in Gurgaon",
    area: "Gurgaon",
    keyword: "website design company in gurgaon",
    heading: "Website design and development company in Gurgaon",
    seoTitle: "Website Design Company in Gurgaon | Bright Canvas",
    seoDescription: "Business websites for Gurgaon companies, designed and developed by Bright Canvas. Compare four options, see what each includes and ask for a quote.",
    intro: "Bright Canvas designs and develops business websites for companies in Gurgaon. Compare the options below, see what each one includes, and ask for a quote that fits your business.",
    pricesTitle: "Choose the website you need",
    prices: WEBSITE_PLANS,
    priceNote: WEBSITE_NOTE,
    body: `<h2>Which option fits your business?</h2>
<p><strong>Choose the basic website</strong> if people already know you and only need to check that you are real, see what you do and get in touch. It does not include SEO work.</p>
<p><strong>Choose the website with SEO</strong> if you want new customers to find you on Google. In a competitive city like Gurgaon, a website that isn't set up for search usually depends on ads and referrals for its visitors.</p>
<p><strong>Choose a chatbot</strong> if buyers ask the same questions again and again, such as sizes, stock or a price for a quantity. The guided version offers set choices. The AI version understands typed questions.</p>
<h2>What a business website should do in its first five seconds</h2>
<p>A visitor from Gurgaon is often comparing several companies in open tabs. Your homepage has to answer three questions before they close yours: what do you do, is it for someone like me, and what should I do next? We plan those answers first and design around them.</p>
<ul><li><strong>Clear first screen</strong> with your service, your buyer and one button</li><li><strong>Easy contact</strong> by form or WhatsApp from a phone</li><li><strong>Proof you can show</strong>, such as certificates, process, products or your team</li><li><strong>Quick loading</strong> on mobile data, not only on office Wi-Fi</li></ul>
<h2>How we build your website</h2>
<ol><li><strong>Plan.</strong> We agree on the pages, the goal of each one and the content you need to provide.</li><li><strong>Design.</strong> You see the look before we develop it.</li><li><strong>Develop.</strong> We build the site and test it on phones and computers.</li><li><strong>Launch.</strong> We connect your domain, check the forms and put it live.</li></ol>
<p>A basic website takes about 7 to 10 days. Bigger websites take longer, and we give you the dates with your quote. Late content is the most common reason a website is delayed, so we list what we need from you at the start.</p>
<h2>The yearly cost nobody mentions</h2>
<p>Every website has running costs after launch. Hosting, email accounts and sometimes security are paid every year. We put them in your quote from the start, because a website that looks cheap on day one can surprise you at the first renewal. Ask any company you are comparing for the same number.</p>
<h2>Based in NCR, working online</h2>
<p>We are based in Greater Noida and handle Gurgaon projects through calls and shared previews. If you also need a logo or launch creatives, see our <a href="/services/graphic-design-company-gurgaon">graphic design for Gurgaon businesses</a>.</p>`,
    faqs: [
      { q: "How much does a website cost in Gurgaon?", a: "It depends on the number of pages, the content, and whether you need SEO, a chatbot or an online store. Tell us what you need and we will send a written quote that also shows the yearly running cost." },
      { q: "How long does it take to build a website?", a: "A basic 8-page website takes about 7 to 10 days. We confirm the dates for larger websites with your quote." },
      { q: "Will my website rank first on Google?", a: "No honest company can promise that. The SEO option gives your website the right setup to be found, but your position also depends on your competition, your content and time." },
      { q: "Can you redesign my existing website?", a: "Yes. Send us the link and tell us what isn't working, and we will suggest whether to improve it or rebuild it." },
    ],
  },
  {
    order: 3,
    slug: "graphic-design-services-delhi-ncr",
    label: "Graphic design in Delhi NCR",
    area: "Delhi NCR",
    keyword: "graphic design services in delhi ncr",
    heading: "Graphic design services in Delhi NCR, planned month by month",
    seoTitle: "Graphic Design Services in Delhi NCR | Bright Canvas",
    seoDescription: "Regular graphic design for Delhi NCR businesses: social posts, ads, brochures and brand identity, planned as one calendar by the Bright Canvas team.",
    intro: "Need design every month, not just once? Bright Canvas plans and designs social posts, ads and marketing material for businesses across Delhi, Noida, Ghaziabad, Faridabad and Gurgaon.",
    pricesTitle: "Mix the design work you need",
    prices: DESIGN_PLANS,
    priceNote: DESIGN_NOTE,
    body: `<h2>One plan instead of last-minute requests</h2>
<p>Most design stress comes from timing. A festival post is remembered the evening before. A trade fair banner is needed by tomorrow. We start with a simple calendar, so the predictable work is finished early and there is room for the urgent request.</p>
<p>For a business in Delhi NCR, a month of design might include:</p>
<ul><li>Social media posts and carousels around your main topics</li><li>A fresh set of ad creatives, before the old ones wear out</li><li>Festival and occasion posts that still look like your brand</li><li>A brochure, a presentation or event material when you need it</li></ul>
<h2>Different businesses need different design</h2>
<h3>Shops, restaurants and consumer brands</h3>
<p>People decide quickly and mostly on a phone. The product should be the hero, the offer should be readable at a glance, and the style should be recognisable without the logo.</p>
<h3>Manufacturers and exporters</h3>
<p>Buyers compare details. Catalogues, specification sheets and exhibition panels need clean tables, correct units and photos that show the product honestly.</p>
<h3>Clinics, schools and professional services</h3>
<p>Trust comes first. Calm layouts, plain wording and the same look on every notice and post do more than a loud offer.</p>
<h3>Startups and software companies</h3>
<p>The product is often hard to picture. Simple diagrams and one idea on each slide explain it better than a page of features.</p>
<h2>What we need from you</h2>
<ol><li>Your logo files, colours and fonts, if you have them</li><li>The products, offers or topics you want to push this month</li><li>Important dates, such as launches, sales or exhibitions</li><li>One person who can approve the work</li></ol>
<p>That last point matters more than it sounds. Feedback from one person keeps designs moving. Feedback from five people at different times is what usually delays them.</p>
<h2>In English, Hindi or both</h2>
<p>NCR audiences switch between languages all day. Tell us which one your customers use, and we will plan the layout for it from the start, because Hindi text needs different spacing and font choices.</p>
<p>We are based in Greater Noida and work online across the region. Building or fixing your website as well? See <a href="/services/website-development-services-delhi-ncr">website development in Delhi NCR</a>.</p>`,
    faqs: [
      { q: "Do you offer monthly graphic design?", a: "Yes. We agree on the type and number of designs, plan them in a calendar and quote for that scope. You can also ask for a single project." },
      { q: "Which areas do you cover?", a: "We work online with businesses across Delhi, Gurgaon, Noida, Greater Noida, Ghaziabad and Faridabad." },
      { q: "Can you design for print as well as social media?", a: "Yes. Tell us where the design will be printed and at what size, and we will prepare the file for it. Printing itself is arranged separately." },
      { q: "What if we don't have a brand style yet?", a: "We suggest starting with a small identity set: a logo, colours and fonts. Everything after that becomes quicker and more consistent." },
    ],
  },
  {
    order: 4,
    slug: "website-development-services-delhi-ncr",
    label: "Website development in Delhi NCR",
    area: "Delhi NCR",
    keyword: "website development company in delhi ncr",
    heading: "Website development in Delhi NCR: new sites, redesigns and online stores",
    seoTitle: "Website Development in Delhi NCR | Bright Canvas",
    seoDescription: "New websites, redesigns and online stores for Delhi NCR businesses. Learn when to repair, redesign or rebuild your site, then ask for a quote.",
    intro: "Whether you have no website, an old one or a shop to take online, Bright Canvas can plan and build it. We work with businesses across Delhi, Noida, Ghaziabad, Faridabad and Gurgaon.",
    pricesTitle: "Options for a new website",
    prices: WEBSITE_PLANS,
    priceNote: `${WEBSITE_NOTE} Redesigns and online stores are quoted separately.`,
    body: `<h2>Repair, redesign or rebuild?</h2>
<p>You may not need a new website. Check the one you have first:</p>
<ul><li><strong>Repair it</strong> if it looks fine, but forms fail, pages load slowly or details are out of date.</li><li><strong>Redesign it</strong> if the content is good, but visitors leave without contacting you or it is hard to use on a phone.</li><li><strong>Rebuild it</strong> if you can't update it yourself, nobody can access the hosting, or it has been hacked more than once.</li></ul>
<p>Send us your link and we will tell you which of the three we would choose, and why.</p>
<h2>Moving from an old website without losing your place on Google</h2>
<p>A redesign can undo years of search visibility if the old page addresses simply disappear. Before a new site goes live, the old addresses should be listed, matched to the new pages and redirected. Ask about this step whoever you hire. It is easy to do before launch and slow to fix afterwards.</p>
<h2>Selling online</h2>
<p>An online store needs more decisions than a business website. These are worth settling before design begins:</p>
<ol><li>How many products you have, and whether they come in sizes or colours</li><li>Which payments you accept, including cash on delivery</li><li>Who ships, to which pin codes and at what cost</li><li>How returns and refunds work</li><li>Who will update stock and prices every week</li></ol>
<p>We use your answers to suggest a platform and prepare a quote, because a store with 20 products and one with 2,000 are different projects.</p>
<h2>Own what you pay for</h2>
<p>A common problem with older websites is that the business doesn't control its own domain, hosting or admin login. Whoever builds your site, make sure that:</p>
<ul><li>the domain is registered in your business's name</li><li>you have the hosting and admin logins</li><li>you know what renews each year, and when</li></ul>
<h2>Working across NCR</h2>
<p>We are based in Greater Noida. Planning, previews and feedback happen online, so it makes little difference whether you are in Connaught Place, Sector 62 or Faridabad. For a company website in Gurgaon, read our <a href="/services/website-design-development-company-gurgaon">Gurgaon website design page</a>. For the visuals around it, see <a href="/services/graphic-design-services-delhi-ncr">graphic design services in Delhi NCR</a>.</p>`,
    faqs: [
      { q: "How much does website development cost in Delhi NCR?", a: "It depends on whether you need a new site, a redesign or an online store, and how big it is. Send us your current site or product list and we will prepare a written quote." },
      { q: "Can you build an online store?", a: "Yes. Share your product count, payment methods and shipping needs, and we will recommend a platform and send a quote." },
      { q: "Which platform do you use?", a: "Our standard business websites use WordPress, so you can update them yourself. We suggest another platform only when your project needs it." },
      { q: "What will I pay every year?", a: "Usually hosting and your domain renewal, plus business email or extra security if you need them. We list these yearly costs in your quote before you decide." },
    ],
  },
];
