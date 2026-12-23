// The site's content. Edit this file to update the portfolio; every page reads from it.
// Long text fields (overview, work, outcome) take light Markdown: blank-line paragraphs, "- " bullets, **bold**, `code`.

export type Project = {
  slug: string;
  name: string;
  client: string;
  /** How long the project ran, or when. */
  period: string;
  role: string;
  team: string;
  kind: "Enterprise" | "Freelance" | "Personal";
  line: string;
  /** Names must match `stack` below to be counted on the stack page. */
  stack: string[];
  /** A real screenshot, or empty: then the cover is drawn from `flow`. */
  img: string;
  alt: string;
  /** Main modules of the system, in order. */
  flow: string[];
  live: string;
  repo: string;
  overview: string;
  work: string;
  outcome: string;
};
export type StackItem = { slug: string; name: string; group: string; version: string; line: string };
export type Experience = { slug: string; role: string; company: string; from: string; to: string; city: string; now: boolean; line: string; stack: string[] };
export type Certification = { name: string; level: "Associate" | "Fundamentals"; line: string; href: string };

export const site = {
  name: "Nguyen Van Thinh",
  nick: "Grex",
  descriptor: "Full-stack software engineer",
  tagline:
    "Full-stack software engineer with over four years of experience building web applications with .NET, Angular, React and Azure. I work across the whole lifecycle, from requirements and design to testing and delivery, and I care about reliable, high-quality software that delivers real business value.",
  status: "Building with .NET, Angular and Azure",
  city: "Ho Chi Minh City",
  timezone: "Asia/Ho_Chi_Minh",
  picture: "/images/thinh-nguyen.jpg",
  pictureAlt: "Nguyen Van Thinh smiling with arms crossed, in front of a city waterfront",
  resume: "/resume",
  github: "https://github.com/GrexThinh",
  linkedin: "https://www.linkedin.com/in/thinhgrex",
  /** Optional: set NEXT_PUBLIC_CONTACT_EMAIL to show an email address on the site. */
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "",
  legal: "© 2026 Nguyen Van Thinh",
};

export const socials = [
  { label: "GitHub", href: site.github, handle: "GrexThinh" },
  { label: "LinkedIn", href: site.linkedin, handle: "thinhgrex" },
];

export const projects: Project[] = [
  {
    slug: "crm-erp-platform",
    name: "CRM & ERP Platform",
    client: "Norwegian IT services company",
    period: "2026 to now",
    role: "Full-stack developer",
    team: "18 people",
    kind: "Enterprise",
    line: "One platform for sales, contracts, service delivery, billing and HR, used across Norway and Sweden.",
    stack: [".NET", "Angular", "TypeScript", "C#", "SQL Server", "PrimeNG", "Azure", "Entity Framework Core", "Docker", "xUnit"],
    img: "",
    alt: "",
    flow: ["CRM", "Sales", "Contracts", "Work orders", "Billing", "HR"],
    live: "",
    repo: "",
    overview:
      "A CRM and ERP platform that supports both internal operations and client-facing services. It covers customer relationships, sales, contracts, service delivery, work orders, billing and HR management.\n\nI work on it as part of an outsourced development team.",
    work: "- Features for customer portals, service request workflows, employee management, time registration and utilization reports.\n- Integrations that connect customer, financial and payroll data with external systems.\n- Automated customer email notifications.\n- Partner APIs that let third-party services integrate with the platform.",
    outcome: "",
  },
  {
    slug: "lab-information-management",
    name: "Lab Information Management System",
    client: "Peterson Solutions Vietnam",
    period: "About 1 year",
    role: "Full-stack developer",
    team: "5 people",
    kind: "Enterprise",
    line: "End-to-end laboratory testing, from quote to pre-invoice, for labs around the world.",
    stack: [".NET", "React", "TypeScript", "C#", "SQL Server", "Fluent UI", "Azure", "Azure OpenAI", "RxJS", "Micro frontends"],
    img: "",
    alt: "",
    flow: ["Quote", "Sample", "Test", "Result", "Approval", "Pre-invoice"],
    live: "",
    repo: "",
    overview:
      "A web application that manages the whole laboratory testing workflow: quote generation, sample registration and modification, test execution, result entry, and the export of pre-invoices with testing fees.",
    work: "- Laboratory workflows with dynamic configuration, so each lab can tailor its steps, test parameters and approvals to local standards and business rules.\n- A micro frontend architecture in React and TypeScript on a .NET 8 backend.\n- Azure OpenAI integration that retrieves data from machine-analyzed samples automatically.\n- Localization for labs in different countries.",
    outcome: "Laboratories with different operational requirements run on the same system, each with its own workflow configuration.",
  },
  {
    slug: "draft-survey-cargo-supervision",
    name: "Draft Survey & Cargo Supervision",
    client: "Peterson Solutions Vietnam",
    period: "About 6 months",
    role: "Full-stack developer",
    team: "4 people",
    kind: "Enterprise",
    line: "Port operations and draft survey calculations, with AI that reads the vessel documents.",
    stack: [".NET", "React", "TypeScript", "C#", "SQL Server", "Fluent UI", "Azure", "Azure AI", "RxJS", "Micro frontends"],
    img: "",
    alt: "",
    flow: ["Vessel", "Documents", "OCR", "Draft survey", "Cargo", "Report"],
    live: "",
    repo: "",
    overview:
      "A web application deployed at seaports worldwide to manage port staff operations while commodities are loaded and unloaded. Vessel clients can follow the cargo status, in several languages, and export data to Excel.\n\nA second application lets surveyors collect and record vessel data when a ship arrives at port.",
    work: "- A draft survey module that compares measured draft values with Bill of Lading quantities to determine commodity volumes.\n- Structured data entry, validation and automated reporting for surveyors.\n- Azure AI services with OCR and document analysis that extract key vessel information from scanned vessel books and documents.",
    outcome: "Digitizing a manual process improved operational efficiency, reduced human error and kept data consistent across survey points.",
  },
  {
    slug: "performance-link",
    name: "Performance Link",
    client: "PwC Vietnam",
    period: "About 5 months",
    role: "Full-stack developer",
    team: "5 people",
    kind: "Enterprise",
    line: "The annual performance review and promotion process, in one structured web application.",
    stack: [".NET", "Angular", "TypeScript", "C#", "SQL Server", "PrimeNG", "Bootstrap", "Azure", "RxJS"],
    img: "",
    alt: "",
    flow: ["Evaluation cycle", "Performance review", "Promotion"],
    live: "",
    repo: "",
    overview: "A web application for the Human Capital department that supports the annual performance evaluation and promotion process for the firm's staff.",
    work: "- Screens for the Human Capital team and managers to review employee performance and manage evaluation cycles.\n- Support for promotion decisions in a structured, efficient flow.\n- Built with Angular 16, PrimeNG and ASP.NET Core, in close collaboration with the team.",
    outcome: "The annual review became more transparent, consistent and efficient.",
  },
  {
    slug: "english-teaching-center",
    name: "English Teaching Center Website",
    client: "Victoria Academy",
    period: "Freelance",
    role: "Freelance developer",
    team: "",
    kind: "Freelance",
    line: "A language center's website with its own CMS, online registration and email notifications.",
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "AWS", "Resend"],
    img: "/images/english-center.jpg",
    alt: "Home page of the Victoria Academy website with a course enrolment banner",
    flow: [],
    live: "https://www.vicacademy.edu.vn",
    repo: "",
    overview: "A website that promotes an English language center and its courses.",
    work: "- A dynamic CMS for managing programs and announcements.\n- Online registration with automated email notifications.\n- SEO optimization to improve engagement and search visibility.",
    outcome: "",
  },
  {
    slug: "construction-company",
    name: "Construction Company Website",
    client: "Binh Khang",
    period: "Freelance",
    role: "Freelance developer",
    team: "",
    kind: "Freelance",
    line: "A construction company's showcase, with content the client can manage without a developer.",
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "Cloudflare", "Sanity CMS", "Resend"],
    img: "/images/construction-company.jpg",
    alt: "Home page of the Binh Khang construction website showing a living room interior",
    flow: [],
    live: "https://binh-khang.pages.dev",
    repo: "",
    overview: "A website that showcases a construction company and promotes its services.",
    work: "- A dynamic CMS where administrators manage programs, announcements and website content.\n- SEO best practices for search visibility and indexing.\n- Deployment on Cloudflare.",
    outcome: "",
  },
  {
    slug: "shopping-website",
    name: "Shopping Website",
    client: "Lunacy",
    period: "Freelance",
    role: "Freelance developer",
    team: "",
    kind: "Freelance",
    line: "An online store for a fashion retailer, from product catalogue to order management.",
    stack: ["WordPress", "HTML / CSS"],
    img: "/images/shopping-website.jpg",
    alt: "Home page of the Lunacy online store with a winter collection banner",
    flow: [],
    live: "https://www.lunacy.vn",
    repo: "",
    overview: "An e-commerce website for a retail store.",
    work: "- Product management, online purchasing and a shopping cart.\n- Order management for the store.\n- A responsive interface for shopping on any device.",
    outcome: "",
  },
  {
    slug: "nft-marketplace",
    name: "NFT Marketplace",
    client: "Graduation project",
    period: "2023",
    role: "Full-stack developer",
    team: "",
    kind: "Personal",
    line: "Create, collect and trade NFTs in a web application built on blockchain.",
    stack: ["Next.js", "TypeScript", "PostgreSQL", "PrimeReact", "Tailwind CSS", "Go", "Solidity"],
    img: "/images/nft-marketplace.png",
    alt: "NFT marketplace admin dashboard with a wallet confirmation open",
    flow: [],
    live: "",
    repo: "",
    overview: "My graduation project at the University of Science: a web application for people who want to create, collect and trade NFTs on blockchain networks.",
    work: "- A marketplace front end in Next.js and TypeScript.\n- A Go backend with PostgreSQL.\n- Smart contracts in Solidity.",
    outcome: "",
  },
  {
    slug: "dating-app",
    name: "Dating Web Application",
    client: "Personal project",
    period: "Side project",
    role: "Full-stack developer",
    team: "",
    kind: "Personal",
    line: "A social app where people with shared interests form groups, plan events and chat in real time.",
    stack: [".NET", "Angular", "TypeScript", "C#", "SQL Server", "Entity Framework Core", "SignalR", "Bootstrap"],
    img: "/images/dating-app.png",
    alt: "Dating web application home feed with groups, posts, events and a message panel",
    flow: [],
    live: "",
    repo: "https://github.com/GrexThinh/GrexDatingApp",
    overview: "A social networking application that connects users with shared interests and lets them create groups and events for meetups.",
    work: "- Search for like-minded people, groups and events.\n- Real-time conversations with SignalR.\n- Angular 18 on a .NET 8 API with Entity Framework Core and SQL Server.",
    outcome: "",
  },
  {
    slug: "second-hand-store",
    name: "Second-hand Store",
    client: "Personal project",
    period: "Side project",
    role: "Full-stack developer",
    team: "",
    kind: "Personal",
    line: "A responsive storefront for second-hand items, built to learn the stack end to end.",
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "Material UI", "Node.js", "MongoDB"],
    img: "/images/second-hand-store.png",
    alt: "Second-hand store home page with a sale banner and product cards",
    flow: [],
    live: "",
    repo: "",
    overview: "A study project: a store that displays product pages for second-hand items.",
    work: "- Product pages and search.\n- A fully responsive layout for phone, tablet and desktop.\n- Light and dark themes.",
    outcome: "",
  },
];

export const stack: StackItem[] = [
  { slug: "typescript", name: "TypeScript", group: "Languages", version: "", line: "My main language on the frontend, in Angular, React and Next.js." },
  { slug: "javascript", name: "JavaScript", group: "Languages", version: "", line: "The base under every web interface I build." },
  { slug: "csharp", name: "C#", group: "Languages", version: "", line: "My main language on the backend, with ASP.NET Core." },
  { slug: "python", name: "Python", group: "Languages", version: "", line: "Part of my core toolbox next to C# and TypeScript." },
  { slug: "dotnet", name: ".NET", group: "Frameworks", version: "6–10", line: "APIs and business logic for enterprise systems." },
  { slug: "angular", name: "Angular", group: "Frameworks", version: "17–22", line: "Large business applications: CRM, ERP and internal tools." },
  { slug: "react", name: "React", group: "Frameworks", version: "18, 19", line: "Frontends for cloud applications, including micro frontends." },
  { slug: "nextjs", name: "Next.js", group: "Frameworks", version: "15, 16", line: "Content-driven websites with a CMS and good SEO." },
  { slug: "playwright", name: "Playwright", group: "Frameworks", version: "", line: "Automated end-to-end tests of entire user workflows." },
  { slug: "jquery", name: "jQuery", group: "Frameworks", version: "", line: "Maintaining and extending established web applications." },
  { slug: "spfx", name: "SharePoint SPFx", group: "Frameworks", version: "", line: "Internal business apps on SharePoint, integrated through REST APIs." },
  { slug: "sql-server", name: "SQL Server", group: "Databases", version: "", line: "The database behind most enterprise systems I have worked on." },
  { slug: "postgresql", name: "PostgreSQL", group: "Databases", version: "", line: "The relational store for my graduation project." },
  { slug: "cosmos-db", name: "Azure Cosmos DB", group: "Databases", version: "", line: "Document storage for cloud applications on Azure." },
  { slug: "azure", name: "Azure", group: "Cloud", version: "", line: "Blob Storage, Service Bus, API Management, Azure OpenAI and more. Certified." },
  { slug: "aws", name: "AWS", group: "Cloud", version: "", line: "Hosting for freelance web projects." },
  { slug: "tailwind", name: "Tailwind CSS", group: "UI", version: "", line: "Styling for my Next.js projects, this site included." },
  { slug: "primeng", name: "PrimeNG", group: "UI", version: "", line: "The component library for my Angular applications." },
  { slug: "fluent-ui", name: "Fluent UI", group: "UI", version: "", line: "Microsoft-style interfaces for React applications." },
  { slug: "bootstrap", name: "Bootstrap", group: "UI", version: "", line: "Layout and components, often next to Angular." },
  { slug: "material-ui", name: "Material UI", group: "UI", version: "", line: "Ready-made components for React projects." },
  { slug: "primereact", name: "PrimeReact", group: "UI", version: "", line: "Data-rich components for React and Next.js." },
  { slug: "postman", name: "Postman", group: "API testing", version: "", line: "Exploring and testing APIs." },
  { slug: "bruno", name: "Bruno", group: "API testing", version: "", line: "API collections that live in the repository." },
];

export const experience: Experience[] = [
  {
    slug: "restaff",
    role: "Full-stack Developer",
    company: "Restaff - House of Norway",
    from: "Feb 2026",
    to: "Now",
    city: "Ho Chi Minh City",
    now: true,
    line: "Designing, developing and maintaining scalable ERP and CRM platforms for international clients across Norway and Sweden. I use AI-powered tools from task planning to debugging, and Playwright to automate end-to-end testing of entire user workflows.",
    stack: ["Angular", ".NET", "Azure", "Playwright"],
  },
  {
    slug: "peterson",
    role: "Full-stack Developer",
    company: "Peterson Solutions Vietnam",
    from: "Nov 2023",
    to: "Feb 2026",
    city: "Ho Chi Minh City",
    now: false,
    line: "Consulted on and built business applications from requirements to delivery, mostly React on .NET, deployed on Azure with Blob Storage, Cosmos DB, Service Bus and API Management. Integrated Azure OpenAI for document analysis, translation, speech and a chatbot, and built SharePoint solutions for internal processes.",
    stack: ["React", ".NET", "Azure", "Azure OpenAI", "Azure Cosmos DB", "SharePoint SPFx"],
  },
  {
    slug: "pwc",
    role: "Full-stack Developer",
    company: "PwC Vietnam",
    from: "Jul 2022",
    to: "Oct 2023",
    city: "Ho Chi Minh City",
    now: false,
    line: "Started as an intern and grew into a full-stack role with a focus on the frontend. Worked with cross-functional teams on several projects, using Agile/Scrum and Azure DevOps in an international environment.",
    stack: ["Angular", "TypeScript", "C#", ".NET", "jQuery", "SQL Server"],
  },
];

export const education = [{ title: "Bachelor of Computer Science", place: "University of Science, Vietnam National University Ho Chi Minh City", when: "2019 to 2023", note: "GPA 8.17 / 10" }];

export const languages = [["English", "IELTS Academic 5.5 (2023)"]];

const CREDENTIALS = "https://learn.microsoft.com/api/credentials/share";
export const certifications: Certification[] = [
  {
    name: "Azure AI Cloud Developer Associate",
    level: "Associate",
    line: "Building AI-enabled cloud applications on Azure.",
    href: `${CREDENTIALS}/en-us/thinhgrex/DE7CA4332356B8B4?sharingId=CE4C3BB1097B7329`,
  },
  {
    name: "Azure Developer Associate",
    level: "Associate",
    line: "Designing, building, testing and maintaining cloud applications on Azure.",
    href: `${CREDENTIALS}/en-gb/thinhgrex/F30C93D9D99BDA7B?sharingId=B21860C7DF050950`,
  },
  {
    name: "Azure AI Fundamentals",
    level: "Fundamentals",
    line: "Core AI workloads and the Azure services behind them.",
    href: `${CREDENTIALS}/en-us/thinhgrex/80D3EAC1399AFDAF?sharingId=B21860C7DF050950`,
  },
  {
    name: "Azure Fundamentals",
    level: "Fundamentals",
    line: "Cloud concepts, core services, security and governance.",
    href: `${CREDENTIALS}/en-us/thinhgrex/B1E83B5D854B326A?sharingId=B21860C7DF050950`,
  },
];

export const projectHref = (p: Project) => `/work/${p.slug}`;
export const projectsUsing = (tech: string) => projects.filter((p) => p.stack.includes(tech));
