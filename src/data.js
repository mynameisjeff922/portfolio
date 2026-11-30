/* ------------------------------------------------------------------
   SITE CONTENT — edit this file to update the portfolio.
   Anything marked PLACEHOLDER should be swapped for your real info
   before the site goes live.
------------------------------------------------------------------- */

export const profile = {
  name: 'Charlie Jeff Placido',
  short: 'Charlie',
  role: 'Power BI & Web Reports Developer',
  // set to null to show the art-directed placeholder instead
  photo: '/portrait.jpg',
  email: 'charliejeffplacido@gmail.com',
  availability: 'Open to full-time remote or project work',
  location: 'Based in the Philippines · Works with US teams',
};

/* Social links shown in the footer row. Icons live in src/icons.js */
export const socials = [
  { label: 'LinkedIn', icon: 'linkedin', href: 'https://www.linkedin.com/in/charlie-jeff-placido-a92b79263/' },
  { label: 'Upwork', icon: 'upwork', href: 'https://www.upwork.com/freelancers/~01bf060c00f588056f' },
  { label: 'OnlineJobs.ph', icon: 'briefcase', href: 'https://v2.onlinejobs.ph/jobseekers/info/2072002' },
  { label: 'GitHub', icon: 'github', href: 'https://github.com/mynameisjeff922' },
  { label: 'Email', icon: 'mail', href: 'mailto:charliejeffplacido@gmail.com' },
];

/* Tool strip under the hero. `icon` keys live in src/icons.js */
export const tools = [
  { name: 'Power BI', icon: 'powerbi' },
  { name: 'SQL Server', icon: 'sqlserver' },
  { name: 'Power Query', icon: 'powerquery' },
  { name: 'Excel', icon: 'excel' },
  { name: 'Google Sheets', icon: 'sheets' },
  { name: 'Azure DevOps', icon: 'azuredevops' },
  { name: 'Next.js', icon: 'nextjs' },
  { name: 'Power Automate', icon: 'powerautomate' },
  { name: 'Looker Studio', icon: 'looker' },
  { name: 'Claude', icon: 'claude' },
];

/* Headline numbers shown in the Background section. */
export const highlights = [
  { value: '23', label: 'Production Power BI reports maintained' },
  { value: '140+', label: 'PRs merged at work and on side projects' },
  { value: '2M', label: 'Rows in the largest datasets cleaned' },
  { value: '+50%', label: 'Lead quality at Twin Home Buyer' },
];

/* Background section: certificate + experience. */
export const certificate = {
  title: 'Google Data Analytics Professional Certificate',
  issuer: 'Google · Coursera',
  date: 'Mar 2023',
  image: '/certs/google-data-analytics.jpg',
  verify: 'https://coursera.org/verify/professional-cert/JSXSKBYVZEUH',
};

export const experience = [
  {
    when: 'Mar — Nov 2026',
    role: 'IT Reports Developer (Contract)',
    org: 'ROMTech · US medical-device company · Remote',
    text: 'Joined as a Power BI Developer and was promoted to IT Reports Developer within four months, as reporting moved from Power BI to web-based JavaScript reports. Maintained and extended 23 production Power BI reports across 4 workspaces — orthopedic and cardiac orders, claims, logistics and sales. Moved the reports into Azure DevOps Git (PBIP) with a feature → dev → main release flow and shipped 77 change PRs through it. Root-caused refresh failures in a ~2,200-line T-SQL model and fixed a failing Power Automate API flow.',
  },
  {
    when: 'Nov 2023 — Sep 2025',
    role: 'Real Estate Data Analyst',
    org: 'Twin Home Buyer · US real estate investment · Remote',
    text: 'Tracked ad spend, cost per lead and direct-mail KPIs; cleaned property datasets of up to 2 million rows, improving lead quality by 50% and accuracy by 30%. Automated data intake with Apps Script and Make.com, and led a data-storytelling initiative for the team.',
  },
  {
    when: 'Sep 2023 — Apr 2025',
    role: 'Financial Data Analyst',
    org: 'Mocama Beer Company · US craft brewery · Part-time · Remote',
    text: 'Worked with the CFO to build quarterly sales and financial reports comparing results with previous years and with targets. Tracked distributor depletions and account activity in Excel and Power Query dashboards that helped lift account engagement by 15%.',
  },
  {
    when: 'Sep 2023 — Dec 2025',
    role: 'Data & Operations Assistant',
    org: 'Evenings Delight · Florida business · Part-time · Remote',
    text: 'Prepared the monthly Florida sales tax reports from NetSuite exports for four accounts: removed duplicated taxable amounts, separated exempt, state and county-surtax sales, and applied the filing rules for surtax caps, out-of-county shipments, credits and the collection allowance. Added summary tabs so the client could check every figure before filing, and kept product prices and details up to date in NetSuite.',
  },
  {
    when: 'Feb 2020 — Jan 2023',
    role: 'Project Coordinator',
    org: 'Saint Joseph Construction · Philippines',
    text: 'Coordinated contractors, clients and permit offices, and prepared project financial reports and post-project reviews.',
  },
  {
    when: 'Dec 2016 — Feb 2020',
    role: 'Sales Manager',
    org: 'Western Star Enterprises · Construction supply',
    text: 'Forecast sales and expenses, managed inventory, and built the Excel reports and VBA tools behind the Western Star figures — rebuilt on this page as a Power BI report.',
  },
  {
    when: '2023 · 2014',
    role: 'Google Data Analytics Certificate · BS Business Administration',
    org: 'Google · Coursera  ·  Western Leyte College',
    text: 'Eight courses on cleaning, analysing and visualising data with spreadsheets, SQL, Tableau and R — on top of a business degree.',
  },
];

/* Your dashboards. `sample` = a vector recreation from src/samples.js
   `image` = a real screenshot in /public (give its width ÷ height as `ratio`). */

/* Two-row strip ("Reports that speak"). First half → row 1, rest → row 2. */
export const projects = [
  { title: 'Finance Tracker — Dashboard', tag: 'Web app · Next.js + Supabase', image: '/work/finance-dashboard.webp', ratio: 1.6 },
  { title: 'Summit Gear Co. — Retail Analytics', tag: 'Web app · Next.js + SQL Server', image: '/work/summit-gear.webp', ratio: 1920 / 968 },
  { title: 'Western Star — Operations', tag: 'Web app · Next.js', image: '/work/western-star-web.webp', ratio: 1920 / 902 },
  { title: 'Western Star', tag: 'Power BI · Production & profit', sample: 'westernStarBlue' },
  { title: 'Real Estate Lead Generation', tag: 'Power BI · Lead sources · Sample data', sample: 'realEstate' },
  { title: 'Dubai Properties', tag: 'Excel · Real estate client', sample: 'dubai' },
];

/* Cards in the 3D "Selected Visuals" gallery — each is a 16:10 crop
   [x, y, w, h] of one of your dashboards, or a screenshot (optionally
   cropped the same way, in the screenshot's own pixels). */
export const visuals = [
  { title: 'Finance Tracker — Dashboard', image: '/work/finance-dashboard.webp', label: 'Next.js web app' },
  { title: 'Revenue by channel', image: '/work/summit-gear.webp', crop: [1360, 455, 552, 345], label: 'Web app · Summit Gear Co.' },
  { title: 'Leads & cost per lead', sample: 'realEstate', crop: [8, 166, 576, 360], label: 'Power BI · Real estate' },
  { title: 'Cash flow', image: '/work/western-star-web.webp', crop: [215, 200, 512, 320], label: 'Web app · Western Star' },
  { title: 'Expense mix', sample: 'westernStarBlue', crop: [1040, 184, 320, 200], label: 'Power BI · Western Star' },
  { title: 'Monthly production', sample: 'westernStarBlue', crop: [8, 180, 536, 335], label: 'Power BI · Western Star' },
  { title: 'Finance Tracker — Insights', image: '/work/finance-insights.webp', label: 'Next.js web app' },
  { title: 'Summit Gear Co.', image: '/work/summit-gear.webp', crop: [0, 0, 1549, 968], label: 'Retail analytics web app' },
  { title: 'Lead funnel', sample: 'realEstate', crop: [570, 166, 370, 231.25], label: 'Power BI · Real estate' },
  { title: 'Western Star — Operations', image: '/work/western-star-web.webp', crop: [0, 0, 1443, 902], label: 'Operations web app' },
  { title: 'Western Star overview', sample: 'westernStarBlue', crop: [368, 0, 992, 620], label: 'Power BI dashboard' },
  { title: 'Revenue vs expenses', sample: 'westernStarBlue', crop: [540, 180, 536, 335], label: 'Power BI · Western Star' },
  { title: 'Agents Office', office: true, label: 'Agentic coding · live loop' },
  { title: 'Revenue by month', image: '/work/summit-gear.webp', crop: [270, 455, 720, 450], label: 'Web app · Summit Gear Co.' },
  { title: 'Real Estate Lead Generation', sample: 'realEstate', crop: [0, 0, 992, 620], label: 'Power BI · Sample data' },
  { title: 'Who owes the most', image: '/work/western-star-web.webp', crop: [1226, 460, 672, 420], label: 'Web app · Western Star' },
  { title: 'Profit by month', sample: 'westernStarBlue', crop: [8, 285, 536, 335], label: 'Power BI · Western Star' },
];

/* "Other experience" cards near the bottom of the page. */
export const otherExperience = [
  {
    key: 'apps',
    label: 'Software & web apps',
    title: 'From Power BI to the web.',
    text: 'Power BI reports, rebuilt for the web. At ROMTech I retired Power BI pages as their web versions went live, archiving each one first. An 8-page retail sales report built in Next.js on SQL Server, with SQL views as the data model and URL-synced slicers, stands in for client reports I can’t share. My personal finance tracker is a full-stack Next.js and Supabase app with 160+ commits and 66 merged pull requests. Built with Claude Code.',
    tools: [
      { name: 'TypeScript', icon: 'typescript' },
      { name: 'React', icon: 'react' },
      { name: 'Next.js', icon: 'nextjs' },
      { name: 'Node.js', icon: 'nodejs' },
      { name: 'SQL Server', icon: 'sqlserver' },
    ],
  },
  {
    key: 'automation',
    label: 'Automation',
    title: 'Workflows that run themselves.',
    text: 'Power Automate flows for a CRM with no API: its exports arrive by email, which triggers the flow to clean and organise the data and send it to the reporting graphs in Metapulse. Also a SharePoint override sheet that replaced hard-coded DAX, Apps Script and Make.com pipelines that cleaned real-estate data on arrival, and automated tax-report preparation in a part-time operations role.',
    tools: [
      { name: 'Power Automate', icon: 'powerautomate' },
      { name: 'Make.com', icon: 'make' },
      { name: 'n8n', icon: 'n8n' },
      { name: 'Apps Script', icon: 'appsscript' },
    ],
  },
  {
    key: 'media',
    label: 'Social media & video',
    title: 'Stories that hold attention.',
    text: 'I run ClippedRanks, a YouTube channel with 10K subscribers that ranks the funniest horror-game moments from top streamers. Keyword-researched titles, descriptions and tags lifted average views per video from 100–1,000 to 20,000–30,000, with ranking Shorts reaching up to 29K views each. I also built a Python pipeline that turns long stream replays into captioned vertical clips for Shorts, TikTok and Reels.',
    tools: [
      { name: 'CapCut', icon: 'capcut' },
      { name: 'YouTube', icon: 'youtube', href: 'https://www.youtube.com/@ClippedRanks' },
      { name: 'Facebook', icon: 'facebook', href: 'https://www.facebook.com/profile.php?id=100031324945349' },
      { name: 'Python', icon: 'python' },
    ],
  },
];

/* Upwork — completed jobs and client feedback (from the Upwork profile). */
export const upworkUrl = 'https://www.upwork.com/freelancers/~01bf060c00f588056f';

export const reviewStats = [
  { value: '5.0', label: 'Average rating' },
  { value: '5/5', label: 'Five-star jobs' },
  { value: '19 mo', label: 'Longest engagement' },
];

/* Jobs with a `quote` render as review cards; the rest as job cards. */
export const reviews = [
  {
    quote: 'Charlie Jeff did some great work for us! His Google Sheet skills are amazing and we would love to work with him again in the future! Thanks.',
    job: 'Looking for a Google Sheets chart creator', dates: 'Oct 2023 – Jan 2024',
    tags: ['Committed to Quality', 'Collaborative'],
  },
  {
    quote: 'Really great worker! Charlie is hard working, flexible and will get the job done. Charlie knows what he is doing in Excel and is really helpful!',
    job: 'Analyse data and create working Excel sheet', dates: 'Sep – Oct 2023',
    tags: ['Reliable', 'Solution Oriented'],
  },
  {
    quote: 'Good freelancer. Easy to work with. Very talented with Google Sheets and Excel!',
    job: 'Personal Finance Tracker', dates: 'Oct 2023 – Jan 2024',
    tags: ['Collaborative', 'Committed to Quality'],
  },
  {
    job: 'Google Sheet Expert', dates: 'Jan 2024 – Aug 2025', badge: '19-month engagement',
    tags: ['Google Sheets', 'Sheets Automation', 'Apps Script'],
  },
  {
    job: 'All the data cleaning', dates: 'Jan 2024', badge: 'Delivered in 5 days',
    tags: ['Data cleaning'],
  },
];

export const footerColumns = [
  {
    title: 'Navigate',
    links: [
      { label: 'About', href: '#about' },
      { label: 'Work', href: '#work' },
      { label: 'Visuals', href: '#visuals' },
      { label: 'Reviews', href: '#reviews' },
      { label: 'Other experience', href: '#more' },
      { label: 'Contact', href: '#contact' },
    ],
  },
  {
    title: 'Services',
    links: [
      { label: 'Power BI dashboards', href: '#work' },
      { label: 'Power BI → web migration', href: '#more' },
      { label: 'Web reports & dashboards', href: '#more' },
      { label: 'SQL queries & data models', href: '#work' },
      { label: 'Excel & Google Sheets automation', href: '#work' },
      { label: 'Data cleaning & KPIs', href: '#work' },
    ],
  },
  {
    title: 'Elsewhere',
    links: [
      { label: 'LinkedIn', href: 'https://www.linkedin.com/in/charlie-jeff-placido-a92b79263/' },
      { label: 'Upwork', href: 'https://www.upwork.com/freelancers/~01bf060c00f588056f' },
      { label: 'OnlineJobs.ph', href: 'https://v2.onlinejobs.ph/jobseekers/info/2072002' },
      { label: 'Kaggle', href: 'https://www.kaggle.com/charliejeffplacido' },
      { label: 'GitHub', href: 'https://github.com/mynameisjeff922' },
    ],
  },
];
