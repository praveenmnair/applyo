/**
 * The skill vocabulary Applyo matches on. Each entry is one skill with the other ways people write it.
 * A job word counts as covered when the résumé has the skill or any of its synonyms, as whole words.
 * This is a starting list for operations, data, AI, tech and business roles; add to it freely.
 */
export interface Skill {
  term: string;
  aliases?: string[];
  /** Words that, in the résumé, also prove the skill (looser than aliases). */
  evidence?: string[];
}

export const SKILLS: Skill[] = [
  // Operations and delivery
  { term: "operations management", aliases: ["operations manager", "ops management", "managing operations"], evidence: ["operations"] },
  { term: "process improvement", aliases: ["continuous improvement", "process optimization", "process optimisation", "process re-engineering", "process excellence"], evidence: ["improved process", "streamlined", "kaizen"] },
  { term: "lean", aliases: ["lean management", "lean six sigma"] },
  { term: "six sigma", aliases: ["lean six sigma", "dmaic", "green belt", "black belt"] },
  { term: "root cause analysis", aliases: ["rca", "5 whys", "fishbone", "ishikawa", "pareto"], evidence: ["root cause"] },
  { term: "quality assurance", aliases: ["qa", "quality control", "qc", "quality audits", "quality management"], evidence: ["quality"] },
  { term: "sla management", aliases: ["sla", "slas", "service level agreement", "service levels", "turnaround time", "tat"] },
  { term: "kpi", aliases: ["kpis", "key performance indicators", "metrics", "scorecard", "okr", "okrs"] },
  { term: "workforce management", aliases: ["wfm", "capacity planning", "resource planning", "staffing", "scheduling", "headcount planning"] },
  { term: "people management", aliases: ["team management", "managed a team", "team leadership", "line management", "led a team", "leading teams", "managed teams", "team leaders"], evidence: ["direct reports", "team of"] },
  { term: "stakeholder management", aliases: ["stakeholders", "stakeholder engagement", "cross-functional", "cross functional", "senior leadership", "client management", "leadership team"] },
  { term: "client relationship management", aliases: ["account management", "key accounts", "client relationships", "customer relationships", "client success", "client servicing"] },
  { term: "vendor management", aliases: ["vendors", "supplier management", "third-party management", "outsourcing partners"] },
  { term: "project management", aliases: ["program management", "programme management", "project delivery", "pmp", "prince2"] },
  { term: "agile", aliases: ["scrum", "kanban", "sprint", "sprints", "jira"] },
  { term: "change management", aliases: ["change adoption", "organisational change", "organizational change", "rollout", "roll-out"] },
  { term: "risk management", aliases: ["risk assessment", "risk mitigation", "risk controls"], evidence: ["controls", "compliance"] },
  { term: "compliance", aliases: ["regulatory compliance", "audit", "audits", "sox", "gdpr", "iso 9001", "iso 27001"] },
  { term: "budgeting", aliases: ["budget", "budgets", "p&l", "cost management", "forecasting", "cost control"] },
  { term: "cost reduction", aliases: ["cost savings", "cost saving", "reduced costs", "efficiency gains", "savings"] },
  { term: "roi", aliases: ["return on investment", "roi evaluation", "business case", "cost-benefit", "cost benefit", "value realisation", "value realization"] },
  { term: "service delivery", aliases: ["delivery management", "service operations", "delivery manager"], evidence: ["delivery"] },
  { term: "customer support", aliases: ["customer service", "customer experience", "cx", "seller support", "technical support", "contact centre", "contact center", "call centre", "call center", "helpdesk"] },
  { term: "customer success", aliases: ["customer success management", "csm", "renewals", "account health", "customer adoption", "product adoption", "enablement", "customer onboarding", "book of business", "post-sale", "post-sales"] },
  { term: "executive communication", aliases: ["senior executives", "c-suite", "cxo", "executives", "executive stakeholders", "senior leadership", "leadership reviews", "cto"] },
  { term: "csat", aliases: ["customer satisfaction", "nps", "net promoter score"] },
  { term: "first contact resolution", aliases: ["fcr", "first-contact resolution", "first call resolution"] },
  { term: "zendesk" },
  { term: "freshdesk" },
  { term: "google sheets", aliases: ["google workspace", "g suite"] },
  { term: "bpo", aliases: ["business process outsourcing", "outsourcing", "kpo", "shared services", "gcc"] },
  { term: "supply chain", aliases: ["logistics", "procurement", "inventory management", "warehouse", "fulfilment", "fulfillment", "fba"] },
  { term: "coaching", aliases: ["mentoring", "upskilling", "performance coaching", "1:1s", "one-on-ones", "train the trainer"], evidence: ["training", "trained", "feedback"] },
  { term: "performance management", aliases: ["performance reviews", "appraisals", "pip", "performance improvement plan"] },
  { term: "hiring", aliases: ["recruitment", "recruiting", "talent acquisition", "interviewing", "new hires"], evidence: ["onboarding", "ramp-up"] },
  { term: "escalation management", aliases: ["escalations", "incident management", "issue resolution", "problem management"] },
  { term: "sop", aliases: ["sops", "standard operating procedures", "process documentation", "runbooks", "playbooks"] },
  { term: "governance", aliases: ["wbr", "mbr", "qbr", "business reviews", "weekly business review", "operating rhythm"] },
  { term: "strategic planning", aliases: ["strategy", "roadmap", "roadmaps", "business planning"] },
  { term: "problem solving", aliases: ["analytical thinking", "critical thinking", "troubleshooting"] },
  { term: "communication", aliases: ["communication skills", "presentation skills", "written communication", "verbal communication", "presentations"] },
  { term: "negotiation", aliases: ["negotiating", "contract negotiation"] },

  // Data and analytics
  { term: "data analysis", aliases: ["data analytics", "analytics", "data analyst", "analysed data", "analyzed data", "data-driven", "data driven", "insights"] },
  { term: "data operations", aliases: ["data ops", "dataops", "data annotation", "data labelling", "data labeling", "data validation", "data quality", "ground truth"] },
  { term: "data visualization", aliases: ["data visualisation", "dashboards", "dashboard", "reporting", "reports"] },
  { term: "excel", aliases: ["ms excel", "microsoft excel", "advanced excel", "pivot tables", "vlookup", "xlookup", "spreadsheets"] },
  { term: "power bi", aliases: ["powerbi", "dax"] },
  { term: "tableau" },
  { term: "looker", aliases: ["looker studio", "google data studio"] },
  { term: "sql", aliases: ["mysql", "postgresql", "postgres", "sql server", "t-sql", "pl/sql", "bigquery", "snowflake"] },
  { term: "python", aliases: ["pandas", "numpy", "jupyter"] },
  { term: "r programming", aliases: ["rstudio", "r language"] },
  { term: "statistics", aliases: ["statistical analysis", "hypothesis testing", "a/b testing", "regression"] },
  { term: "etl", aliases: ["data pipelines", "data pipeline", "elt", "airflow", "dbt"] },
  { term: "power automate", aliases: ["power apps", "power platform"] },
  { term: "vba", aliases: ["macros", "excel macros"] },

  // AI and automation
  { term: "artificial intelligence", aliases: ["ai", "ai/ml", "ai tools", "ai-powered", "ai powered", "ai adoption", "ai deployment", "ai solutions"] },
  { term: "machine learning", aliases: ["ml", "ml models", "model training", "model validation", "computer vision", "image recognition", "deep learning"] },
  { term: "generative ai", aliases: ["genai", "gen ai", "llm", "llms", "large language models", "chatgpt", "claude", "gpt", "copilot", "ai coding tools", "ai coding assistants", "claude code", "github copilot", "cursor"] },
  { term: "prompt engineering", aliases: ["prompting", "prompt design", "prompts"] },
  { term: "automation", aliases: ["process automation", "workflow automation", "automated", "rpa", "robotic process automation", "uipath", "automation anywhere", "blue prism"] },
  { term: "mcp", aliases: ["model context protocol"] },
  { term: "ai agents", aliases: ["agentic", "agentic ai", "ai agent", "agentic workflows"] },
  { term: "nlp", aliases: ["natural language processing"] },
  { term: "forward deployed", aliases: ["forward deployed engineer", "fde", "solutions engineer", "solutions engineering", "customer engineering", "implementation engineer"] },
  { term: "solution design", aliases: ["solutions architecture", "solution architecture", "requirements gathering", "discovery", "use cases"] },

  // Software and tech
  { term: "javascript", aliases: ["js", "node.js", "nodejs", "react", "typescript"] },
  { term: "typescript" },
  { term: "java", aliases: ["spring boot", "j2ee"] },
  { term: "c#", aliases: [".net", "asp.net"] },
  { term: "c++" },
  { term: "html", aliases: ["html5", "css", "css3"] },
  { term: "apis", aliases: ["api", "rest api", "rest apis", "restful", "integrations", "webhooks", "graphql"] },
  { term: "cloud", aliases: ["aws", "azure", "gcp", "google cloud", "cloud computing"] },
  { term: "aws", aliases: ["amazon web services", "ec2", "s3", "lambda"] },
  { term: "azure", aliases: ["microsoft azure"] },
  { term: "docker", aliases: ["containers", "kubernetes", "k8s"] },
  { term: "git", aliases: ["github", "gitlab", "version control", "bitbucket"] },
  { term: "ci/cd", aliases: ["continuous integration", "continuous delivery", "github actions", "jenkins", "devops"] },
  { term: "linux", aliases: ["unix", "bash", "shell scripting"] },
  { term: "networking", aliases: ["firewall", "firewalls", "tcp/ip", "vpn", "lan", "wan"] },
  { term: "cybersecurity", aliases: ["information security", "infosec", "security operations", "soc"] },
  { term: "itil", aliases: ["it service management", "itsm", "servicenow"] },
  { term: "sap", aliases: ["sap erp", "s/4hana", "erp"] },
  { term: "salesforce", aliases: ["crm", "hubspot", "zoho crm", "dynamics 365"] },
  { term: "testing", aliases: ["qa testing", "software testing", "manual testing", "test cases", "uat", "user acceptance testing", "selenium"] },
  { term: "sdlc", aliases: ["software development lifecycle", "software development life cycle", "developer workflows", "engineering teams", "engineering orgs", "engineering organisations", "engineering organizations"] },
  { term: "product management", aliases: ["product manager", "product owner", "product roadmap", "prd"] },
  { term: "ux", aliases: ["user experience", "ui/ux", "figma", "user research"] },

  // Business and domain
  { term: "retail", aliases: ["cpg", "fmcg", "consumer goods", "e-commerce", "ecommerce", "marketplace"] },
  { term: "planogram", aliases: ["planograms", "space planning", "merchandising", "jda", "blue yonder"], evidence: ["shelf"] },
  { term: "image recognition", aliases: ["ir", "computer vision", "visual recognition"] },
  { term: "finance", aliases: ["financial analysis", "fp&a", "financial planning", "financial reporting"] },
  { term: "accounting", aliases: ["bookkeeping", "accounts payable", "accounts receivable", "tally", "quickbooks", "gaap", "ifrs"] },
  { term: "sales", aliases: ["business development", "b2b sales", "pre-sales", "presales", "revenue growth", "lead generation"] },
  { term: "marketing", aliases: ["digital marketing", "seo", "sem", "social media marketing", "content marketing", "campaigns"] },
  { term: "healthcare", aliases: ["clinical", "pharma", "pharmaceutical", "life sciences", "hipaa"] },
  { term: "banking", aliases: ["financial services", "bfsi", "payments", "fintech", "kyc", "aml"] },
  { term: "insurance", aliases: ["claims", "underwriting", "policy administration"] },
  { term: "telecom", aliases: ["telecommunications"] },
  { term: "global delivery", aliases: ["global teams", "multi-country", "international clients", "offshore", "onshore", "global clients", "multiple countries"] },
  { term: "mba", aliases: ["master of business administration", "pgdm"] },
  { term: "bachelor's degree", aliases: ["bachelor", "bachelors", "b.e.", "b.tech", "btech", "b.sc", "bsc", "b.com", "bca", "graduate", "graduation", "degree"] }
];

/** Every way a skill can be written in a résumé, longest first so phrases win over single words. */
export function skillForms(s: Skill): string[] {
  return [s.term, ...(s.aliases ?? []), ...(s.evidence ?? [])].sort((a, b) => b.length - a.length);
}

/** Forms used to detect that a job asks for the skill: the term and its aliases, not the loose evidence words. */
export function jobForms(s: Skill): string[] {
  return [s.term, ...(s.aliases ?? [])];
}

/** Single short tokens are only trusted when written in capitals in the source (e.g. "AI", "QA", "IR"). */
export const CASE_SENSITIVE_SHORT = new Set(["ai", "ml", "qa", "qc", "ir", "cx", "js", "ux", "soc", "sla", "tat", "pip", "sop", "kpi", "roi", "erp", "crm", "uat", "rca", "fde", "gcc", "kpo", "bpo", "wbr", "mbr", "qbr", "okr", "sem", "seo"]);
