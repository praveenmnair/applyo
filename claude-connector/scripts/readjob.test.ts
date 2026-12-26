import { strict as assert } from "node:assert";
import { companyGuess, checkUrl, parseRobots, robotsAllows, fromJsonLd, fromPage, htmlToText, readJob, handleReadJob, originAllowed } from "../src/readjob.js";
let n=0;const ok=(s:string,f:()=>void)=>{f();n++;console.log("ok -",s)};
ok("url checks",()=>{
  for(const bad of ["http://a.com/x","https://127.0.0.1/","https://[::1]/","https://localhost/","https://x.internal/","https://a.com:8080/","https://user:p@a.com/","https://intranet/","ftp://a.com","https://applyo-mcp.praveenmnair.workers.dev/read-job","https://169.254.169.254/latest"])assert.equal(checkUrl(bad),null,bad);
  assert.ok(checkUrl("https://www.naukri.com/job-listings-x-123"));
  assert.ok(checkUrl("https://careers.example-co.in/jobs/42#apply"));
});
ok("origins",()=>{assert.ok(originAllowed("https://praveenmnair.github.io"));assert.ok(originAllowed("https://abc123.claudeusercontent.com"));assert.ok(!originAllowed("https://evil.com"));assert.ok(!originAllowed("https://praveenmnair.github.io.evil.com"));assert.ok(!originAllowed(null))});
ok("robots",()=>{
  const r=parseRobots("User-agent: *\nDisallow: /search\nAllow: /search/jobs$\nDisallow: /*?q=\n\nUser-agent: Googlebot\nDisallow: /");
  assert.ok(robotsAllows(r,"/job-listings-a-1"));assert.ok(!robotsAllows(r,"/search/x"));assert.ok(robotsAllows(r,"/search/jobs"));assert.ok(!robotsAllows(r,"/jobs?q=1"));
  const mine=parseRobots("User-agent: *\nAllow: /\n\nUser-agent: ApplyoJobReader\nDisallow: /");assert.ok(!robotsAllows(mine,"/a"));
  const grp=parseRobots("User-agent: a\nUser-agent: *\nDisallow: /x");assert.ok(!robotsAllows(grp,"/x/1"));
});
const ld=`<html><head><title>x</title><script type="application/ld+json">{"@context":"https://schema.org","@graph":[{"@type":"Organization"},{"@type":"JobPosting","title":"Product Owner","hiringOrganization":{"@type":"Organization","name":"Quest Global"},"jobLocation":[{"@type":"Place","address":{"addressLocality":"Bengaluru","addressRegion":"Karnataka","addressCountry":"IN"}}],"baseSalary":{"currency":"INR","value":{"minValue":2500000,"maxValue":3500000,"unitText":"YEAR"}},"datePosted":"2026-12-24","employmentType":"FULL_TIME","experienceRequirements":{"monthsOfExperience":120},"description":"&lt;p&gt;We need a &lt;b&gt;Product Owner&lt;/b&gt;.&lt;/p&gt;&lt;ul&gt;&lt;li&gt;10+ years in product&lt;/li&gt;&lt;li&gt;Agile, Jira&lt;/li&gt;&lt;/ul&gt;"}]}</script></head><body>hi</body></html>`;
ok("json-ld",()=>{const j=fromJsonLd(ld,"https://x.com/1")!;assert.equal(j.title,"Product Owner");assert.equal(j.company,"Quest Global");assert.equal(j.location,"Bengaluru, Karnataka, IN");assert.match(j.salary,/INR 25,00,000 – 35,00,000 a year/);assert.equal(j.experience,"10 years");assert.match(j.description,/• 10\+ years in product/);assert.ok(!/</.test(j.description))});
ok("page text",()=>{const words=Array(120).fill("operations").join(" ");const p=fromPage(`<html><head><meta property="og:title" content="Ops Lead | Acme"><meta property="og:site_name" content="Acme Careers"></head><body><nav>menu menu</nav><script>var a=1</script><p>${words}</p><ul><li>Lead teams</li></ul></body></html>`,"https://a.com")!;assert.equal(p.title,"Ops Lead");assert.equal(p.company,"Acme Careers");assert.ok(!/menu|var a/.test(p.description));assert.match(p.description,/• Lead teams/)});
ok("company guess",()=>{assert.equal(companyGuess("<title>Job Application for Data Ops Manager at Anthropic</title>","https://job-boards.greenhouse.io/anthropic/jobs/1"),"Anthropic");assert.equal(companyGuess("<title>Ops Lead</title>","https://jobs.lever.co/acme-corp/abc"),"Acme Corp");assert.equal(companyGuess("<title>x</title>","https://www.naukri.com/x"),"")});
ok("wall",()=>{assert.equal(fromPage(`<body>Please enable JavaScript to continue</body>`,"https://a.com"),null)});
// fake fetch
const pages:Record<string,{s:number,h?:Record<string,string>,b:string}>={
 "https://jobs.acme.com/robots.txt":{s:200,b:"User-agent: *\nDisallow: /private"},
 "https://jobs.acme.com/j/1":{s:200,h:{"content-type":"text/html"},b:ld},
 "https://jobs.acme.com/private/2":{s:200,h:{"content-type":"text/html"},b:ld},
 "https://jobs.acme.com/r":{s:302,h:{location:"https://127.0.0.1/x"},b:""},
 "https://jobs.acme.com/r2":{s:301,h:{location:"/j/1"},b:""},
 "https://jobs.acme.com/403":{s:403,b:"denied"},
 "https://jobs.acme.com/pdf":{s:200,h:{"content-type":"application/pdf"},b:"%PDF"},
};
(globalThis as any).fetch=async(u:string)=>{const p=pages[u];if(!p)return new Response("nf",{status:404});return new Response(p.b,{status:p.s,headers:p.h})};
(async()=>{
  let r=await readJob("https://jobs.acme.com/j/1");assert.ok(r.ok&&r.source==="jsonld"&&r.job.company==="Quest Global");n++;
  r=await readJob("https://jobs.acme.com/private/2");assert.deepEqual(r,{ok:false,reason:"robots",site:"jobs.acme.com"});n++;
  r=await readJob("https://jobs.acme.com/r");assert.equal((r as any).reason,"blocked");n++;
  r=await readJob("https://jobs.acme.com/r2");assert.ok(r.ok);n++;
  r=await readJob("https://jobs.acme.com/403");assert.equal((r as any).reason,"blocked");n++;
  r=await readJob("https://jobs.acme.com/pdf");assert.equal((r as any).reason,"not_html");n++;
  r=await readJob("https://www.linkedin.com/jobs/view/123");assert.equal((r as any).reason,"signin");n++;
  let res=await handleReadJob(new Request("https://w.dev/read-job?url=https://jobs.acme.com/j/1",{headers:{Origin:"https://evil.com"}}));assert.equal(res.status,403);assert.equal(res.headers.get("access-control-allow-origin"),null);n++;
  res=await handleReadJob(new Request("https://w.dev/read-job?url=https://jobs.acme.com/j/1",{headers:{Origin:"https://praveenmnair.github.io"}}));assert.equal(res.status,200);assert.equal(res.headers.get("access-control-allow-origin"),"https://praveenmnair.github.io");const j:any=await res.json();assert.equal(j.job.title,"Product Owner");n++;
  res=await handleReadJob(new Request("https://w.dev/read-job",{method:"OPTIONS",headers:{Origin:"https://x.claudeusercontent.com"}}));assert.equal(res.status,204);n++;
  for(let i=0;i<35;i++)res=await handleReadJob(new Request("https://w.dev/read-job?url=https://jobs.acme.com/j/1",{headers:{Origin:"https://praveenmnair.github.io","CF-Connecting-IP":"9.9.9.9"}}));assert.equal(res.status,429);n++;
  console.log("all",n,"ok");
})().catch(e=>{console.error(e);process.exit(1)});
