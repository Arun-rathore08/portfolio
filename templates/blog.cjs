"use strict";
module.exports=function({page,origin,name,github,githubProjects,linkedin,mail,description,professionalHeadline,person,e,safeUrl,projects,posts,services,seo,assets,out,wordCount,minutes,categorySlug,categories,categoryPath,spath,ppath,bpath,displayDate,latestContentDate,filterBar,blogCard,related,articleProjectIds,projectGroups,projectFilters,projectDate,projectCard,serviceLinks,serviceFaq,serviceCTA,serviceCards,byProject,byArticle,articlesForService,profilePhoto}){
const downloads=require("../content/downloads.json");
const downloadLinks=p=>p.downloads?.length?`<section class="article-downloads"><h2>Downloadable resources</h2><ul>${p.downloads.map(id=>{const d=downloads[id];return `<li><a href="/downloads/${e(d.file)}" download>${e(d.title)}</a><p>${e(d.description)}</p></li>`;}).join("")}</ul></section>`:"";
const topicHub=()=>`<section class="related topic-hub"><details class="topic-collections"><summary>Explore AI and software engineering topic collections</summary><p>Find technical guides, related project case studies and development services by topic. A case study describes a particular implementation; an article explains a technique; a service describes a potential engagement.</p><div class="editorial-list topic-directory">${seo.clusters.filter(t=>t.hub).map(t=>{const pp=t.projects.slice(0,2).map(id=>projects.find(p=>p.slug===id));const aa=[...new Set([...t.articles,...posts.filter(p=>articleProjectIds(p).some(id=>t.projects.includes(id))).map(p=>p.slug)])].slice(0,2).map(id=>posts.find(p=>p.slug===id));const ss=services.find(s=>s.slug===t.service);return `<article class="card topic-card"><h3>${e(t.title)}</h3><p>${e(t.intro)}</p>${aa.length?`<h4>Technical reading</h4><ul>${aa.map(p=>`<li><a href="${bpath(p)}">${e(p.title)}</a></li>`).join("")}</ul>`:""}${pp.length?`<h4>Case studies</h4><ul>${pp.map(p=>`<li><a href="${ppath(p)}">${e(p.title)}</a></li>`).join("")}</ul>`:""}${ss?`<p><a href="${spath(ss)}">${e(ss.title)}</a></p>`:""}</article>`}).join("")}</div></details></section>`;
const categoryNav=(current)=>`<details class="topic-disclosure"><summary>Browse topics</summary><nav class="topic-links" aria-label="Article topics">${categories.map(c=>`<a href="${categoryPath(c)}"${c===current?' aria-current="page"':''}>${e(c)}</a>`).join("")}</nav></details>`;
const articleSearch=`<div class="catalog-search" data-filter-controls hidden><label for="blog-query">Search all articles</label><input id="blog-query" type="search" placeholder="Title or description" aria-controls="article-results"><button type="button" class="catalog-reset" data-filter-reset>Clear search</button><p class="result-count" role="status"></p></div>`;
const featuredReading=()=>{const ids=seo.homepage?.featuredArticles;if(!Array.isArray(ids)||ids.length!==4||new Set(ids).size!==ids.length)throw Error("Invalid featured reading");return `<section id="blog-featured" aria-labelledby="blog-featured-title"><div class="sectionhead"><div><p class="eyebrow">EDITORIAL PICKS</p><h2 id="blog-featured-title">Featured technical articles</h2></div></div><p>Start with these guides for worked examples and practical engineering decisions.</p><ul class="featured-reading-list">${ids.map(id=>{const p=posts.find(p=>p.slug===id);if(!p)throw Error("Unknown featured article "+id);return `<li><a href="${bpath(p)}"><span class="featured-reading-title">${e(p.title)}</span><span class="featured-reading-meta">${e(p.category)} · ${minutes(p)} min read</span></a></li>`;}).join("")}</ul></section>`;};
const pageSize=12,totalPages=Math.max(1,Math.ceil(posts.length/pageSize));const archivePath=i=>i===1?"/blog/":"/blog/page/"+i+"/";const pager=i=>totalPages>1?`<nav class="pager" aria-label="Blog pages">${Array.from({length:totalPages},(_,j)=>`<a href="${archivePath(j+1)}"${i===j+1?' aria-current="page"':''}>${j+1}</a>`).join("")}</nav>`:"";
const archiveGrid=i=>{const articles=posts.slice((i-1)*pageSize,i*pageSize);return `<div class="catalog-tools">${posts.length>=4?articleSearch:""}${categoryNav()}</div><div class="editorial-list" id="article-results" data-filter-grid>${articles.map(p=>blogCard(p,2)).join("")}<p class="project-empty" data-filter-empty hidden>No articles match your search.</p></div><template data-blog-search-extra>${posts.filter(p=>!articles.includes(p)).map(p=>blogCard(p,2)).join("")}</template>${pager(i)}`;};page("/blog/","AI Engineering Blog: RAG, AI Agents & Python","Read practical AI engineering guides on LLMs, RAG, AI agents, Python, PDF processing, automation and software architecture, with examples and references.",`<section class="intro"><p class="eyebrow">TECHNOLOGY &amp; ENGINEERING</p><h1>AI Engineering Blog</h1><p class="lead">Practical guides on RAG, AI agents, voice AI and Python, with examples and engineering trade-offs.</p><a class="button" href="/blog/subscribe/">Follow via RSS</a></section>${featuredReading()}${archiveGrid(1)}${topicHub()}<p class="byline">Editorial note: Articles are AI-assisted and include technical references. Illustrative examples are distinguished from measured results.</p>`,{"@type":"CollectionPage",name:"AI Engineering Blog: RAG, AI Agents & Python",url:origin+"/blog/",dateModified:latestContentDate(posts)});
const rssAddress=origin+"/feed.xml",feedlyAddress="https://feedly.com/i/subscription/feed/"+encodeURIComponent(rssAddress);
page("/blog/subscribe/","Follow the AI Engineering Blog via RSS","Choose an RSS reader to follow new articles on AI, Python and software engineering.",`<article class="reading rss-subscribe"><div class="rss-intro"><p class="eyebrow">STAY UPDATED</p><h1>Follow the blog</h1><p class="lead">Choose your RSS reader to get new articles on AI, Python and software engineering.</p></div><div class="rss-reader"><div class="actions rss-follow-actions"><a class="button" href="${e(feedlyAddress)}">Open in Feedly</a><button class="button secondary" type="button" data-rss-copy hidden>Copy RSS link</button></div><p>Choose <strong>Follow</strong> in Feedly, or paste the RSS link into another reader.</p><p data-rss-status role="status"></p><details id="rss-manual"><summary>Show feed address</summary><label for="rss-feed-address">RSS feed address</label><input id="rss-feed-address" type="url" value="${e(rssAddress)}" readonly spellcheck="false"></details><div class="actions rss-next-actions"><a class="button" href="/blog/">Explore more articles</a><a class="button secondary" href="/blog/#blog-query">Search articles</a></div></div></article>`,null,"website",true);
function archiveSummary(items,i){
  const topics=[...new Set(items.map(p=>p.title.split(/: |\? /)[0].replace(/^What Is an? /i,"")).filter(t=>t.length<=48))];
  const dates=[...new Set(items.map(p=>displayDate(p.date)))];
  const range=dates.length===1?dates[0]:dates.at(-1)+" to "+dates[0];
  const intro=items.length===1?"One article from "+range+".":items.length+" articles from "+range+".";
  const prefix="Engineering notes, page "+i+". "+intro+" ";
  const fallback="Browse practical guides on software design, implementation decisions and testing.";
  const suffixes=["Read the examples and compare implementation choices.","Explore the technical guides.","Read the guides.",""];
  for(const count of [3,2,1]){
    if(topics.length<count)continue;
    const list=topics.slice(0,count).join(", ");
    for(const suffix of suffixes){
      const text=(prefix+"Topics include "+list+". "+suffix).trim();
      if(text.length>=110&&text.length<=160)return {intro,description:text};
    }
  }
  return {intro,description:prefix+fallback};
}
for(let i=2;i<=totalPages;i++){
  const items=posts.slice((i-1)*pageSize,i*pageSize),summary=archiveSummary(items,i);
  page(archivePath(i),"AI and technology blog: Page "+i,summary.description,`<section class="intro"><h1>Engineering notes, page ${i}.</h1><p>${e(summary.intro)}</p></section>${archiveGrid(i)}`,{"@type":"CollectionPage",name:"Engineering notes, page "+i,dateModified:latestContentDate(items)});
}
const paths={
  "ai-agents-mcp":[["ai-agent-testing","Test tool selection and arguments"],["ai-agent-approval-testing","Replay an approval after a restart"],["llm-regression-testing","Compare two releases on identical cases"]],
  "ai-engineering":[["fastapi-dependency-overrides","Isolate the API from external services"],["python-asyncio-taskgroup-vs-gather","Decide what happens when a task fails"],["python-asyncio-semaphore-rate-limiting","Limit simultaneous requests and their start rate"]],
  "document-engineering-privacy":[["pdf-page-labels-ambiguous-page-numbers","Identify the intended page"],["pdf-ocr-stale-rendered-page-verification","Verify which image the OCR engine read"],["how-to-redact-a-pdf-permanently","Check what remains in the exported document"]],
  "rag-llm-engineering":[["evaluate-rag-before-changing-models","Separate retrieval errors from unsupported answers"],["hybrid-search-rag","Test queries that depend on an exact term"],["pgvector-vs-qdrant","Compare storage options for your workload"]]
};
const topicGuides={
  "ai-agents-mcp": {
    "description": "Explore AI agent architecture, Model Context Protocol (MCP), LangGraph orchestration, tool integration, testing and secure workflow design.",
    "intro": "Build agent systems around explicit roles, tool contracts and evaluation. Start with the MCP and agent architecture guides, then examine how routing, memory and failure handling affect dependable workflows.",
    "projects": [
      "multi-agent-learning",
      "unified-ai-system",
      "agent-workflow-qa"
    ],
    "service": "ai-agent-development"
  },
  "rag-llm-engineering": {
    "description": "Learn RAG architecture, hybrid search, vector databases, semantic retrieval, evidence grounding and LLM evaluation through practical engineering guides.",
    "intro": "Retrieval-augmented generation connects a language model with relevant evidence. A useful evaluation separates retrieval quality from answer quality: check whether the expected source was retrieved, whether the answer is supported and whether missing evidence is handled explicitly. The guide below explains why changing the model alone may not fix a retrieval problem.",
    "projects": [
      "ai-cv-ranking",
      "supergpt"
    ],
    "service": "rag-application-development"
  },
  "document-engineering-privacy": {
    "description": "Learn PDF processing, Python OCR, document accessibility, data extraction, permanent redaction and privacy verification through practical technical guides.",
    "intro": "Document privacy requires more than covering visible text. Check whether underlying text, metadata, attachments and other recoverable content still expose sensitive information. A redaction workflow should include verification of the exported file, not just visual inspection of its pages. Start with the redaction guide and explore the related inspection prototype.",
    "projects": [
      "pdf-proof"
    ]
  },
  "ai-engineering": {
    "description": "Practical AI engineering guides on Python, LLM applications, voice AI, workflow automation, data engineering, vector search and backend development.",
    "intro": "AI engineering combines model selection with backend design, data access and evaluation. These guides explore practical decisions about local inference, conversational latency and safe analysis of structured data, alongside the case studies that put those decisions into context.",
    "projects": [
      "voice-ai-agents",
      "supergpt"
    ],
    "service": "python-backend-development"
  }
};
for(const c of categories){
 const items=posts.filter(p=>p.category===c),guide=topicGuides[categorySlug(c)];
 const steps=(paths[categorySlug(c)]||[]).map(([slug,label])=>{
   const article=items.find(p=>p.slug===slug);
   if(!article)throw Error("Missing topic reading step "+slug);
   return `<li><a href="${bpath(article)}">${e(label)}</a></li>`;
 });
 const readingPath=steps.length?`<section class="reading"><h2>Where to start</h2><ol>${steps.join("")}</ol></section>`:"";
 const topicDesc=guide?.description||("Explore practical "+c+" articles covering technical implementation, engineering decisions, evaluation and related software development considerations.").slice(0,155);
 const relatedProjects=(guide?.projects||[]).map(id=>{const p=projects.find(x=>x.slug===id);if(!p)throw Error("Unknown topic project "+id);return p;});
 const service=guide?.service?services.find(s=>s.slug===guide.service):null;
 if(guide?.service&&!service)throw Error("Unknown topic service "+guide.service);
 const context=guide?`<section class="reading topic-context"><h2>About this topic</h2><p>${e(guide.intro)}</p><h2>Related engineering work</h2><ul>${relatedProjects.map(p=>`<li><a href="${ppath(p)}">${e(p.title)}</a></li>`).join("")}</ul>${service?`<p>Explore <a href="${spath(service)}">${e(service.title)}</a> for implementation considerations.</p>`:""}</section>`:"";
 page(categoryPath(c),c+" articles",topicDesc,`<section class="intro"><p class="eyebrow">ARTICLE TOPIC</p><h1>${e(c)}</h1><p>${e(topicDesc)}</p></section><div class="catalog-tools">${categoryNav(c)}</div>${readingPath}<div class="editorial-list">${items.map(p=>blogCard(p,2)).join("")}</div>${context}`,{"@type":"CollectionPage",name:c,description:topicDesc,dateModified:guide?["2026-12-03",latestContentDate(items)].filter(Boolean).sort().at(-1):latestContentDate(items)}, "website",!guide&&items.length<2);
}
for(const p of posts)page(bpath(p),p.seoTitle||p.title,p.description,`<article class="reading"><header class="article-heading"><a class="more" href="/blog/">← All articles</a><p class="eyebrow">${e(p.category)} · <time datetime="${e(p.date)}">${e(displayDate(p.date))}</time></p><h1>${e(p.title)}</h1><p class="lead">${e(p.description)}</p><p class="byline">Published by <a href="/about/">Arun Rathore</a> · AI-assisted editorial · ${minutes(p)} min read${p.modified&&p.modified!==p.date?` · Updated <time datetime="${e(p.modified)}">${e(displayDate(p.modified))}</time>`:""}</p></header><nav class="toc" aria-label="Article contents"><strong>In this article</strong><ol>${p.sections.map((s,i)=>`<li><a href="#section-${i+1}">${e(s.heading)}</a></li>`).join("")}</ol></nav><div class="article-content">${p.sections.map((s,i)=>`<section class="article-section" id="section-${i+1}"><h2>${e(s.heading)}</h2>${s.paragraphs.map(t=>`<p>${e(t)}</p>`).join("")}${(s.reading||[]).map(link=>`<p class="article-context-link">${e(link.before)} <a href="${link.kind==="project"?ppath(projects.find(q=>q.slug===link.slug)):link.kind==="service"?spath(services.find(q=>q.slug===link.slug)):bpath(posts.find(q=>q.slug===link.slug))}">${e(link.anchor)}</a> ${e(link.after)}</p>`).join("")}${s.code?`<pre tabindex="0" role="region" aria-label="${e("Code example: "+s.heading)}"><code>${e(s.code)}</code></pre>`:""}${require("../lib/article-utility.cjs")(s.utility,i,e)}${s.table?`<div class="evidence-table-wrap" role="region" aria-label="${e(s.table.caption)}" tabindex="0"><table class="evidence-table"><caption>${e(s.table.caption)}</caption><thead><tr>${s.table.columns.map(c=>`<th scope="col">${e(c)}</th>`).join("")}</tr></thead><tbody>${s.table.rows.map(row=>`<tr>${row.map((cell,i)=>i===0?`<th scope="row">${e(cell)}</th>`:`<td>${e(cell)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`:""}</section>`).join("")}${downloadLinks(p)}<h2>References</h2><ul>${p.sources.map(s=>`<li>${s.privateRepository?e(s.title)+" (private repository)":`<a href="${safeUrl(s.url)}">${e(s.title)}</a>`}</li>`).join("")}</ul><div class="related contextual-links"><h2>Related reading and engineering work</h2>${related(p,projects).length?`<h3>Project case studies</h3><ul>${related(p,projects).map(x=>`<li><a href="${ppath(x)}">${e(x.title)}</a></li>`).join("")}</ul>`:""}${related(p,posts).length?`<h3>Technical articles</h3><ul>${related(p,posts).map(x=>`<li><a href="${bpath(x)}">${e(x.title)}</a></li>`).join("")}</ul>`:""}<p><a href="${categoryPath(p.category)}">More on ${e(p.category)}</a></p></div>${serviceLinks(byArticle(p))}</div></article>`,{"@type":"BlogPosting",headline:p.title,description:p.description,datePublished:p.date,...(p.modified?{dateModified:p.modified}:{}),mainEntityOfPage:origin+bpath(p),wordCount:wordCount(p),publisher:{"@id":person["@id"]}}, "article");

};
