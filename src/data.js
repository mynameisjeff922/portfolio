/* ------------------------------------------------------------------
   SITE CONTENT — edit this file to update the portfolio.
   Anything marked PLACEHOLDER should be swapped for your real info
   before the site goes live.
------------------------------------------------------------------- */

export const profile = {
  name: 'Charlie Jeff Placido',
  short: 'Charlie',
  role: 'Power BI Developer & Data Analyst',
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
  { name: 'Excel', icon: 'excel' },
  { name: 'Google Sheets', icon: 'sheets' },
  { name: 'SQL Server', icon: 'sqlserver' },
  { name: 'Power Query', icon: 'powerquery' },
  { name: 'Azure DevOps', icon: 'azuredevops' },
  { name: 'Next.js', icon: 'nextjs' },
  { name: 'Looker Studio', icon: 'looker' },
  { name: 'Claude', icon: 'claude' },
  { name: 'Analytics', icon: 'analytics' },
];

/* Headline numbers shown in the Background section. */
export const highlights = [
  { value: '23', label: 'Production Power BI reports maintained' },
  { value: '50+', label: 'Report changes shipped through Git PRs' },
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
    when: 'Mar 2026 — Now',
    role: 'Power BI Developer (Contract)',
    org: 'ROMTech · US medical-device company · Remote',
    text: 'Maintain and extend 23 production Power BI reports across 4 workspaces — orthopedic and cardiac orders, claims, logistics and sales. Moved the reports into Azure DevOps Git (PBIP) with a feature → dev → main release flow and shipped 50+ change PRs through it. Root-caused refresh failures in a ~2,200-line T-SQL model and fixed a failing Power Automate API flow.',
  },
  {
    when: '2023 — 2025',
    role: 'Data Analyst',
    org: 'Twin Home Buyer · US real estate investment · Remote',
    text: 'Tracked ad spend, cost per lead and direct-mail KPIs; cleaned property datasets of up to 2 million rows, improving lead quality by 50% and accuracy by 30%. Automated data intake with Apps Script and Make.com, and led a data-storytelling initiative for the team.',
  },
  {
    when: '2023 — 2025',
    role: 'Freelance Data Analyst',
    org: 'Upwork · Google Sheets & Excel',
    text: 'Dashboards, data cleaning and Apps Script automation for clients — a 5.0 rating with every job five stars, the longest engagement running 19 months.',
  },
  {
    when: '2021 — 2023',
    role: 'Liaison Officer',
    org: 'Saint Joseph Construction · Philippines',
    text: 'Coordinated contractors, clients and permit offices, and prepared project financial reports and post-project reviews.',
  },
  {
    when: '2015 — 2020',
    role: 'Sales Manager',
    org: 'Western Star Enterprises · Construction supply',
    text: 'Forecast sales and expenses, managed inventory, and built the Excel reports and VBA tools behind the Western Star dashboards on this page.',
  },
  {
    when: '2023 · 2014',
    role: 'Google Data Analytics Certificate · BS Business Administration',
    org: 'Google · Coursera  ·  Western Leyte College',
    text: 'Eight courses on cleaning, analysing and visualising data with spreadsheets, SQL, Tableau and R — on top of a business degree.',
  },
];

/* Your dashboards. `sample` = a vector recreation from src/samples.js
   (finance, dubai, brewery, chocolates, westernStar, westernStarBlue);
   `image` = a real screenshot in /public (give its width ÷ height as `ratio`). */

/* Two-row strip ("Reports that speak"). First half → row 1, rest → row 2. */
export const projects = [
  { title: 'Luna Lab — Finance Tracker', tag: 'Next.js + Supabase', image: '/work/luna-dashboard.webp', ratio: 1.6 },
  { title: 'Dubai Properties', tag: 'Excel · Real estate client', sample: 'dubai' },
  { title: 'Personal Finance Dashboard', tag: 'Power BI', sample: 'finance' },
  { title: 'Western Star', tag: 'Excel · Production & profit', sample: 'westernStarBlue' },
  { title: 'Mocama Brewery — Comparative', tag: 'Excel · +15% account engagement', sample: 'brewery' },
  { title: 'Luna Lab — Financial Insights', tag: 'Next.js + Supabase', image: '/work/luna-insights.webp', ratio: 1.6 },
  { title: 'Awesome Chocolates', tag: 'Excel · Sales', sample: 'chocolates' },
  { title: 'Western Star Enterprises', tag: 'Excel · Construction supply', sample: 'westernStar' },
];

/* Cards in the 3D "Selected Visuals" gallery — each is a 16:10 crop
   [x, y, w, h] of one of your dashboards, or a screenshot. */
export const visuals = [
  { title: 'Luna Lab — Dashboard', image: '/work/luna-dashboard.webp', label: 'Next.js web app' },
  { title: 'Booking status', sample: 'dubai', crop: [762, 2, 448, 280], label: 'Excel · Dubai Properties' },
  { title: 'Monthly account trends', sample: 'brewery', crop: [698, 68, 432, 270], label: 'Excel · Comparative' },
  { title: 'Monthly income goal', sample: 'finance', crop: [1004, 66, 352, 220], label: 'Power BI · Personal Finance' },
  { title: 'Monthly sales', sample: 'chocolates', crop: [470, 48, 640, 400], label: 'Excel · Awesome Chocolates' },
  { title: 'Income & expense', sample: 'westernStar', crop: [780, 100, 560, 350], label: 'Excel · Western Star Ent.' },
  { title: 'Monthly production', sample: 'westernStarBlue', crop: [440, 30, 768, 480], label: 'Excel · Western Star' },
  { title: 'Luna Lab — Financial Insights', image: '/work/luna-insights.webp', label: 'Next.js web app' },
  { title: 'Dubai Properties', sample: 'dubai', crop: [190, 0, 816, 510], label: 'Excel dashboard' },
  { title: 'Depletions by account', sample: 'brewery', crop: [698, 346, 398, 249], label: 'Excel · Comparative' },
  { title: 'Personal Finance', sample: 'finance', crop: [0, 0, 960, 600], label: 'Power BI dashboard' },
  { title: 'Sales by country', sample: 'chocolates', crop: [0, 210, 528, 330], label: 'Excel · Awesome Chocolates' },
  { title: 'Net worth & cash', sample: 'westernStar', crop: [20, 40, 640, 400], label: 'Excel · Western Star Ent.' },
  { title: 'Revenue & profit', sample: 'westernStarBlue', crop: [600, 232, 616, 385], label: 'Excel · Western Star' },
  { title: 'Luna Lab — Money Town', image: '/work/luna-money-town.webp', label: 'Next.js web app · 3D' },
  { title: 'Income per property', sample: 'dubai', crop: [762, 290, 352, 220], label: 'Excel · Dubai Properties' },
  { title: 'Comparative Dashboard', sample: 'brewery', crop: [0, 0, 952, 595], label: 'Excel dashboard' },
  { title: 'Income / expense trend', sample: 'finance', crop: [588, 262, 416, 260], label: 'Power BI · Personal Finance' },
  { title: 'Awesome Chocolates', sample: 'chocolates', crop: [0, 0, 880, 550], label: 'Excel dashboard' },
  { title: 'Western Star Enterprises', sample: 'westernStar', crop: [0, 0, 944, 590], label: 'Excel dashboard' },
];

/* "Other experience" cards near the bottom of the page. */
export const otherExperience = [
  {
    key: 'apps',
    label: 'Software & web apps',
    title: 'From spreadsheet to software.',
    text: 'Luna Lab, a full-stack finance platform (160+ commits, 13 Postgres tables, a 3D “Money Town”), and Summit Gear Co., an 8-page Power BI-style sales report rebuilt in Next.js on SQL Server — SQL views as the semantic model, URL-synced slicers. Built with AI-assisted development.',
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
    text: 'A Power Automate flow posting delivery metrics to a REST API, a SharePoint override sheet that replaced hard-coded DAX, and Apps Script + Make.com pipelines that cleaned real-estate data on arrival.',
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
    text: 'Keyword-researched titles took a YouTube channel from 100–1,000 to 20,000–30,000 average views per video. Also built a Python pipeline that cuts stream replays into captioned vertical clips.',
    tools: [
      { name: 'CapCut', icon: 'capcut' },
      { name: 'YouTube', icon: 'youtube' },
      { name: 'Facebook', icon: 'facebook' },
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
      { label: 'DAX, data models & SQL', href: '#work' },
      { label: 'Power BI → web apps', href: '#more' },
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
