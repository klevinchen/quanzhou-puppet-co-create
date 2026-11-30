const STORAGE_KEY = "ouyu_quanzhou_puppet_demo_v1";
const app = document.querySelector("#app");
const toastEl = document.querySelector(".toast");
const modal = document.querySelector("#modal");
const modalContent = document.querySelector("#modal-content");

const seedPosts = [
  { id: "seed-1", title: "灯笼找回家的路", type: "idea", excerpt: "泉州西街有一盏迷路的灯笼，遇见一个愿意陪它找家的孩子。想讲一个关于互相帮助的故事。", author: "木偶朋友024", votes: 328, comments: [{ author: "看戏的小林", text: "这个设定很适合做成一场夜戏。" }, { author: "刺桐巷", text: "希望灯笼会说闽南语！" }], status: "published", createdAt: "2026-11-25" },
  { id: "seed-2", title: "雨天的木偶戏台", type: "synopsis", excerpt: "一场突如其来的雨让演出暂停，台上的木偶们想办法把观众留在戏台前。", author: "木偶朋友118", votes: 246, comments: [{ author: "阿哲", text: "可以把雨声也变成节奏。" }], status: "published", createdAt: "2026-11-24" },
  { id: "seed-3", title: "海风送来的信", type: "script", excerpt: "老船匠收到一封来自远方的信，几位木偶角色一起寻找信的主人。", author: "小小编剧", votes: 193, comments: [], status: "published", createdAt: "2026-11-22" },
  { id: "seed-4", title: "谁点亮了刺桐巷", type: "idea", excerpt: "古城灯影下，少年遇见一只会说话的木偶。它正在寻找一段被遗忘的约定。", author: "木偶朋友073", votes: 157, comments: [{ author: "阿禾", text: "想看这个故事的结尾。" }], status: "published", createdAt: "2026-11-20" },
];

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && Array.isArray(saved.posts)) return { posts: saved.posts, voted: saved.voted || [], aiDraft: saved.aiDraft || "", drafts: saved.drafts || [] };
  } catch (_) {}
  return { posts: seedPosts, voted: [], aiDraft: "", drafts: [] };
}

const state = loadState();
let currentPage = "home";
let currentFilter = "all";
let uploadedFile = null;
let modalPostId = null;
let toastTimer = null;

function saveState() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (_) { showToast("本地存储空间不足，请先导出重要稿件。"); }
}

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
}

function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
}

function navigate(page) {
  currentPage = page;
  document.querySelector(".main-nav").classList.remove("open");
  document.querySelector(".menu-toggle").setAttribute("aria-expanded", "false");
  render();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function stageArt() {
  return `<svg viewBox="0 0 640 390" role="img" aria-label="提线木偶舞台与悬丝意象，角色造型以授权剧照替换" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="curtain" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#544238"/><stop offset=".48" stop-color="#292723"/><stop offset="1" stop-color="#191917"/></linearGradient>
      <linearGradient id="glow" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#d4b16d" stop-opacity=".22"/><stop offset="1" stop-color="#d4b16d" stop-opacity="0"/></linearGradient>
    </defs>
    <rect width="640" height="390" fill="url(#curtain)"/>
    <path d="M0 0H640V46Q510 70 416 48Q270 17 0 64Z" fill="#171715"/>
    <path d="M42 68H598V323H42Z" fill="#22211e" stroke="#ab8f5d" stroke-opacity=".46"/>
    <path d="M95 86H545V294H95Z" fill="url(#glow)"/>
    <path d="M43 68L102 94V294L43 322ZM597 68L538 94V294L597 322Z" fill="#744b38" fill-opacity=".44"/>
    <path d="M72 322H568L535 344H105Z" fill="#9a7848" fill-opacity=".7"/>
    <path d="M116 90V215M168 91V192M475 90V204M525 90V180" stroke="#d2b879" stroke-opacity=".75" stroke-width="1.3"/>
    <path d="M116 215L101 232M116 215L131 232M168 192L152 209M168 192L184 209M475 204L458 222M475 204L492 222M525 180L511 198M525 180L540 198" stroke="#d2b879" stroke-opacity=".6" stroke-width="1.2"/>
    <path d="M106 232Q116 221 126 232L134 265Q116 278 98 265Z" fill="#914338" stroke="#d6b476" stroke-width="1"/>
    <path d="M157 209Q168 197 179 209L188 248Q168 258 148 248Z" fill="#b28d55" stroke="#e1c990" stroke-width="1"/>
    <path d="M464 222Q475 210 486 222L495 258Q475 270 455 258Z" fill="#68755e" stroke="#cbb681" stroke-width="1"/>
    <path d="M516 198Q525 187 534 198L542 232Q525 241 508 232Z" fill="#a16d51" stroke="#d7b77d" stroke-width="1"/>
    <path d="M320 78V284" stroke="#ead6aa" stroke-opacity=".16" stroke-dasharray="3 7"/>
    <circle cx="320" cy="206" r="71" fill="none" stroke="#c6a66b" stroke-opacity=".13"/>
    <circle cx="320" cy="206" r="92" fill="none" stroke="#c6a66b" stroke-opacity=".08"/>
    <text x="320" y="203" text-anchor="middle" fill="#e4d4b5" font-size="17" font-family="serif" letter-spacing="6">悬 丝 见 戏</text>
    <text x="320" y="229" text-anchor="middle" fill="#b7a27e" font-size="9" font-family="sans-serif" letter-spacing="3">泉 州 提 线 木 偶</text>
    <text x="320" y="367" text-anchor="middle" fill="#c7b58f" font-size="9" font-family="sans-serif" letter-spacing="2">舞台意象插画 · 后续可替换为授权演出剧照</text>
  </svg>`;
}

function storyCards(posts, compact = false) {
  return posts.map((post, index) => {
    const hasVoted = state.voted.includes(post.id);
    const typeLabel = { idea: "灵感", synopsis: "剧情梗概", script: "剧本" }[post.type] || "灵感";
    return `<article class="${compact ? "story-card" : "community-card"}">
      ${compact ? `<div class="story-card-art">${["悬丝见戏 · 一句话灵感", "刺桐巷 · 剧情梗概", "海风与古城 · 原创剧本"][index % 3]}</div>` : ""}
      <span class="story-type">${typeLabel}　·　${post.status === "pending" ? "审核中" : "本期共创"}</span>
      <h3>${escapeHTML(post.title)}</h3>
      <p class="${compact ? "" : "excerpt"}">${escapeHTML(post.excerpt)}</p>
      <div class="${compact ? "story-card-footer" : "author-row"}"><span>${compact ? `♥ ${post.votes} 票` : `<span class="author-dot">偶</span>${escapeHTML(post.author)} · ${escapeHTML(post.createdAt || "刚刚")}`}</span>${compact ? "" : ""}</div>
      ${compact ? `<div class="story-card-footer"><span>${escapeHTML(post.author)}</span><button class="vote-button ${hasVoted ? "voted" : ""}" data-action="vote" data-id="${post.id}">${hasVoted ? "已支持" : "支持故事"} · ${post.votes}</button></div>` : `<div class="community-actions"><button class="icon-action" data-action="comments" data-id="${post.id}">评论 ${post.comments?.length || 0}</button><span class="icon-action">♥ ${post.votes}</span><button class="vote-button ${hasVoted ? "voted" : ""}" data-action="vote" data-id="${post.id}">${hasVoted ? "已支持" : "支持故事"}</button></div>`}
    </article>`;
  }).join("");
}

function homePage() {
  const published = state.posts.filter((post) => post.status === "published");
  const featured = [...published].sort((a, b) => b.votes - a.votes)[0] || seedPosts[0];
  const recent = [...published].sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || "")).slice(0, 3);
  return `<div class="page-wrap">
    <section class="home-hero">
      <div class="hero-copy">
        <span class="hero-kicker">第 01 期 · 泉州木偶故事共创</span>
        <h1 class="hero-title">让泉州故事，<br><em>走上木偶舞台。</em></h1>
        <p class="hero-desc">从一句灵感，到一出木偶戏。写下你的故事，和观众一起选出下一场演出；AI帮你整理剧情、生成剧本初稿，最后由木偶戏专业人员把关。</p>
        <div class="hero-actions"><button class="button button-primary" data-page="submit">写下灵感 / 上传剧本 <span>↗</span></button><button class="button button-secondary" data-page="workshop">试试 AI 剧本工坊</button></div>
        <div class="hero-note"><span><b>投稿中</b> · 截止 12 月 08 日</span><span><b>AI共创</b> · 人工审订</span><span><b>木偶上演</b> · 线上线下</span></div>
      </div>
      <div class="stage-art"><div class="stage-topline"><span>泉州 · 提线木偶戏</span><span>传统表演 · 当代共创</span></div><div class="stage-caption">提线与舞台意象</div>${stageArt()}<div class="stage-title"><strong>一线牵起千年戏</strong><span>从观众的故事开始</span></div></div>
    </section>

    <section class="activity-strip" aria-label="本期共创流程">
      <div><span class="eyebrow">当前活动</span><h2>让木偶演出你的故事</h2></div>
      <div class="progress-steps"><div class="progress-step active"><span>01 / 正在进行</span>投稿征集</div><div class="progress-step"><span>02 / 即将开启</span>观众投票</div><div class="progress-step"><span>03 / 票选之后</span>AI辅助改编</div><div class="progress-step"><span>04 / 最后一步</span>剧场上演</div></div>
      <button class="activity-cta" data-page="submit">我要投稿　→</button>
    </section>

    <section class="section">
      <div class="section-heading"><div><span class="eyebrow">这一期，由你共创</span><h2>故事正在走向舞台</h2><p>先投稿，后投票；入选故事由AI辅助改编，再交由木偶戏团队审订。</p></div><button class="text-link" data-page="community">逛共创广场　→</button></div>
      <div class="home-grid">
        <article class="featured-card"><div class="feature-content"><span class="feature-tag">本期人气共创 · ${featured.votes} 票</span><h3>${escapeHTML(featured.title)}</h3><p>${escapeHTML(featured.excerpt)}</p><div class="feature-meta"><span>投稿者：${escapeHTML(featured.author)}</span><span>评论 ${featured.comments?.length || 0}</span></div><button class="button button-primary button-small" data-page="community">支持这个故事</button></div></article>
        <article class="next-performance"><div><span class="eyebrow">共创的终点，也是新一幕的开始</span><h3>下一出木偶戏，<br>由观众的故事点亮。</h3><p>入选剧本经人工审订并完成排演后，公布演出时间。</p></div><div class="performance-date"><strong>12.20</strong> 计划演出 · 泉州</div></article>
      </div>
    </section>

    <section class="section">
      <div class="section-heading"><div><span class="eyebrow">灵感正在发生</span><h2>看看大家的故事</h2><p>点赞与评论，帮下一出戏找到方向。</p></div><button class="text-link" data-page="community">更多故事　→</button></div>
      <div class="story-card-grid">${storyCards(recent, true) || "<p>还没有故事，来写下第一个吧。</p>"}</div>
    </section>

    <section class="callout-band"><div><h2>脑海里有一个不完整的故事？</h2><p>写下几个关键词，AI可以帮你补全故事线，试着变成木偶戏剧本。</p></div><button class="button button-primary" data-page="workshop">进入 AI 剧本工坊　↗</button></section>
  </div>`;
}

function communityPage() {
  const query = new URLSearchParams(location.search).get("q") || "";
  let posts = state.posts.filter((post) => post.status === "published");
  if (currentFilter !== "all") posts = posts.filter((post) => post.type === currentFilter);
  if (query) posts = posts.filter((post) => `${post.title} ${post.excerpt}`.toLowerCase().includes(query.toLowerCase()));
  posts = [...posts].sort((a, b) => b.votes - a.votes);
  return `<div class="page-wrap">
    <div class="page-head-row"><div><span class="eyebrow">观众共创 · 故事广场</span><h1 class="page-title">让故事先被看见</h1><p class="page-intro">每一条灵感都有机会成为剧本。支持你喜欢的故事，也可以提交自己的创意。</p></div><button class="button button-primary" data-page="submit">我要投稿 ↗</button></div>
    <div class="filter-bar"><button class="filter-chip ${currentFilter === "all" ? "active" : ""}" data-filter="all">全部故事</button><button class="filter-chip ${currentFilter === "idea" ? "active" : ""}" data-filter="idea">一句灵感</button><button class="filter-chip ${currentFilter === "synopsis" ? "active" : ""}" data-filter="synopsis">剧情梗概</button><button class="filter-chip ${currentFilter === "script" ? "active" : ""}" data-filter="script">完整剧本</button><input class="search-input" id="story-search" placeholder="搜索故事标题或关键词…" value="${escapeHTML(query)}"></div>
    <div class="community-grid" id="community-grid">${posts.length ? storyCards(posts) : `<div class="empty-state" style="grid-column:1/-1">还没有符合条件的故事。<br><button class="button button-primary button-small" style="margin-top:15px" data-page="submit">成为第一个投稿的人</button></div>`}</div>
  </div>`;
}

function submitPage() {
  const transfer = sessionStorage.getItem("ouyu_ai_transfer") || "";
  return `<div class="page-wrap">
    <span class="eyebrow">第 01 期共创 · 投稿进行中</span><h1 class="page-title">把你的故事，交给木偶来讲</h1><p class="page-intro">可以只写一句灵感，也可以提交完整剧本。通过审核后以匿名昵称展示，进入社区点赞、评论与投票。</p>
    <div class="form-layout">
      <form class="form-card" id="submission-form">
        <h2>创建一份投稿</h2><p>不需要会写剧本，故事从一个念头开始就可以。</p>
        <div class="form-group"><span class="form-label">你想提交什么？</span><div class="type-options"><button class="type-option active" type="button" data-type="idea"><strong>一句灵感</strong><span>一个画面或点子</span></button><button class="type-option" type="button" data-type="synopsis"><strong>剧情梗概</strong><span>人物与故事线</span></button><button class="type-option" type="button" data-type="script"><strong>完整剧本</strong><span>已有作品可上传</span></button></div><input type="hidden" name="type" id="submission-type" value="idea"></div>
        <div class="form-group"><label for="post-title">投稿标题</label><input class="field" id="post-title" name="title" maxlength="50" placeholder="给故事起个名字" required></div>
        <div class="form-group"><label for="post-excerpt">灵感 / 剧情梗概</label><textarea class="textarea-field" id="post-excerpt" name="excerpt" placeholder="写下故事发生在哪里、有哪些角色、他们遇到了什么……" required>${escapeHTML(transfer)}</textarea><small class="form-help">可以很简短；AI 剧本工坊可以帮你补充故事线。</small></div>
        <div class="form-group"><label>上传剧本（可选）</label><label class="upload-zone" for="script-file"><strong>＋ 选择剧本文件，或拖放到这里</strong><small>支持 PDF、DOCX、TXT、MD，单个文件不超过 20 MB</small><input id="script-file" type="file" accept=".pdf,.docx,.txt,.md" hidden><span class="upload-name" id="upload-name">尚未选择文件</span></label></div>
        <div class="form-row"><div class="form-group"><label for="author-alias">展示昵称</label><input class="field" id="author-alias" name="alias" maxlength="20" value="木偶朋友${String(Math.floor(Math.random() * 800) + 100)}"><small class="form-help">默认用匿名昵称，真实姓名不会公开。</small></div><div class="form-group"><label for="contact">联系邮箱（选填）</label><input class="field" id="contact" name="contact" type="email" placeholder="仅用于入选通知，不对外展示"></div></div>
        <label class="checkbox-row"><input id="public-signature" type="checkbox"><span>我愿意在共创广场公开展示上方昵称；不勾选时使用匿名昵称。</span></label>
        <label class="checkbox-row"><input id="rights-consent" type="checkbox" required><span>我确认投稿内容为本人原创或已获授权，并同意主办方为本期共创展示、改编和排演联系我。</span></label>
        <div class="hero-actions" style="margin-top:20px"><button class="button button-primary" type="submit">提交审核 →</button><button class="button button-secondary" type="button" data-action="save-draft">保存草稿</button><button class="button button-secondary" type="button" data-page="workshop">先用 AI 补全故事</button></div>
      </form>
      <aside class="form-aside"><h3>投稿之后</h3><ol class="flow-list"><li>工作人员审核内容与隐私信息</li><li>审核通过后匿名展示在共创广场</li><li>观众点赞、评论并参与票选</li><li>入选故事进入 AI 辅助剧本孵化</li><li>剧团审订后进入排演与演出</li></ol><p class="privacy-note">你的联系方式和原始文件不会出现在公开页面。当前比赛原型的数据仅保存在本机浏览器。</p></aside>
    </div>
  </div>`;
}

function buildAIDraft(idea, minutes, roleCount, audience, tone) {
  const cleanIdea = idea.trim();
  const title = cleanIdea.includes("灯笼") ? "灯笼找回家的路" : cleanIdea.includes("海") ? "海风送来的故事" : "刺桐巷里的新故事";
  const roles = Math.max(2, Math.min(5, Number(roleCount) || 3));
  return `《${title}》\n木偶戏剧本初稿 · 约${minutes}分钟 · ${roles}个角色 · 面向${audience}\n创作基调：${tone}\n\n【灵感原文】\n${cleanIdea}\n\n【故事梗概】\n${cleanIdea} 主人公在泉州古城的街巷里遇到新的伙伴，经过一次小小的误会与合作，找到解决问题的方法。结尾以轻松温暖的方式落回“互相帮助”的主题。\n\n【角色建议】\n1. 主人公：推动故事前进，表达好奇与犹豫。\n2. 伙伴：提供线索，与主人公共同完成行动。\n${roles > 2 ? "3. 引路角色：提供关键线索，也带出泉州街巷的故事。\n" : ""}\n\n【第一场 · 古城巷口】\n【场景提示】以简洁布景呈现街巷入口；灯光与音乐由演出团队根据现有条件配置。\n\n主人公：这条巷子我好像来过，可是要往哪里走呢？\n伙伴：别急，我们先看看路边留下了什么线索。\n主人公：好，我们一起找！\n\n【操偶提示】人物出场后停顿片刻，面向观众；对话时可用转身、点头或手部动作提示交流。动作节奏和可实现幅度需由提线木偶艺人校订。\n\n【第二场 · 找到线索】\n【舞台调度】两位角色交替移动，留出清晰的视线和走位空间；可根据故事补入一段简短的重复动作，便于观众理解。\n\n伙伴：原来线索就在我们刚才经过的地方。\n主人公：一个人容易错过，大家一起就看见了。\n\n【结尾建议】\n角色共同完成目标，以一句简短唱白或对白收束。具体唱腔、方言表达、音乐和操偶程式由木偶戏专业人员补充审订。\n\n—— AI生成初稿，请作者修改并交由木偶戏专业人员审核。`;
}

function workshopPage() {
  return `<div class="page-wrap">
    <span class="eyebrow">AI 剧本工坊 · 灵感孵化</span><h1 class="page-title">从零碎想法，到可修改的剧本初稿</h1><p class="page-intro">输入几句话，设定演出条件。AI帮你补全故事、整理角色与场次，并生成对白和操偶提示。</p>
    <div class="workshop-grid">
      <section class="workshop-card"><span class="ai-step-label">第一步 · 给 AI 一点灵感</span><h2>不完整也没关系</h2><p class="intro">一句话、几个关键词、一段对话，或上传自己的故事梗概都可以。</p>
        <label class="form-label" for="ai-idea">你的灵感</label><textarea class="textarea-field" id="ai-idea" placeholder="例如：泉州西街有一盏迷路的灯笼，我想讲一个关于朋友互相帮助的故事……">${escapeHTML(state.aiIdea || "")}</textarea>
        <div class="condition-grid" style="margin-top:14px"><label>演出时长<select id="ai-duration"><option value="3">约 3 分钟</option><option value="5" selected>约 5 分钟</option><option value="8">约 8 分钟</option></select></label><label>角色数量<select id="ai-roles"><option value="2">最多 2 个</option><option value="3" selected>最多 3 个</option><option value="4">最多 4 个</option></select></label><label>目标观众<select id="ai-audience"><option>亲子观众</option><option selected>大众观众</option><option>青少年</option></select></label><label>故事基调<select id="ai-tone"><option selected>温暖、轻松</option><option>奇幻、冒险</option><option>幽默、活泼</option></select></label></div>
        <button class="button button-primary" style="width:100%;margin-top:18px" data-action="generate-ai">AI 补全故事并生成剧本初稿　↗</button><p class="draft-only">生成后仅自己可见；确认并提交后才会进入公开审核。</p>
      </section>
      <section class="workshop-card"><span class="ai-step-label">第二步 · 编辑 AI 初稿</span><h2>故事梗概、角色、场次和对白</h2><p class="intro">在下面直接修改。操偶提示是辅助建议，具体动作和传统表达需由艺人审核。</p>
        ${state.aiDraft ? `<div class="ai-result"><h3>AI 生成初稿</h3><textarea id="ai-output">${escapeHTML(state.aiDraft)}</textarea><div class="ai-tools"><button class="button button-secondary button-small" data-action="save-ai">保存草稿</button><button class="button button-secondary button-small" data-action="download-ai">导出 TXT</button><button class="button button-primary button-small" data-action="submit-ai">带着初稿去投稿</button></div></div>` : `<div class="empty-state"><div style="font:32px var(--serif);color:#a38d6b">悬 丝 · 生 戏</div><p>输入灵感并点击“AI 补全故事”，<br>这里会出现可编辑的剧本初稿。</p><span class="status-pill">等待你的灵感</span></div>`}
        <div class="ai-disclaimer">AI在此负责补全故事线、整理角色与场次、生成对白和动作提示。它不会替代木偶戏艺人的传统技艺判断；正式排演前需要人工审订。</div>
      </section>
    </div>
  </div>`;
}

function theaterPage() {
  return `<div class="page-wrap">
    <div class="theater-hero"><div><span class="eyebrow" style="color:#d9bb79">木偶剧场 · 共创的下一站</span><h2>让被选中的故事，<br>真正走上舞台。</h2><p>每期票选故事由 AI 协助整理成剧本，再由泉州木偶戏专业人员审订与排演。演出时间、剧场和幕后故事将在这里更新。</p><button class="button button-light" data-page="community">先去支持一个故事 →</button></div><div class="theater-visual"><div class="string-lines" aria-label="提线舞台意象"><i></i><i></i><i></i><i></i></div></div></div>
    <section class="section"><div class="section-heading"><div><span class="eyebrow">从灵感到演出</span><h2>演出计划</h2><p>以下为赛事原型展示信息，实际场次待剧团合作确认。</p></div></div>
      <div class="performance-grid"><article class="performance-card"><div class="performance-poster"><span>第 01 期 · 共创排演中</span><strong>灯笼找回家的路</strong></div><div class="performance-info"><h3>本期共创剧目</h3><p>将从投票入选故事中产生，后续公布演出排期。</p><button class="button button-secondary button-small" data-page="community">查看候选故事</button></div></article><article class="performance-card"><div class="performance-poster" style="background:#415044"><span>幕后手记 · 操偶与舞台</span><strong>一线之间的功夫</strong></div><div class="performance-info"><h3>认识提线木偶</h3><p>通过短片、图文与艺人口述，了解木偶如何“活”起来。</p><button class="button button-secondary button-small" data-action="show-note">查看幕后内容</button></div></article><article class="performance-card"><div class="performance-poster" style="background:#76604a"><span>观众共创 · 持续征集</span><strong>下一出，由你决定</strong></div><div class="performance-info"><h3>参与下一期创作</h3><p>你的点子可以成为下一期木偶戏的起点。</p><button class="button button-primary button-small" data-page="submit">提交我的故事</button></div></article></div>
    </section>
  </div>`;
}

function mySubmissionsPage() {
  const mine = state.posts.filter((post) => post.owner === "local");
  return `<div class="page-wrap"><span class="eyebrow">创作记录</span><h1 class="page-title">我的投稿</h1><p class="page-intro">当前为本机演示原型，投稿内容保存在本浏览器，不会上传到服务器。</p><div class="hero-actions"><button class="button button-primary" data-page="submit">新建投稿</button><button class="button button-secondary" data-page="workshop">AI 剧本工坊</button></div><div class="submission-list">${mine.length ? mine.map((post) => `<article class="submission-row"><div><h3>${escapeHTML(post.title)}</h3><p>${escapeHTML(post.createdAt || "刚刚")} · ${post.type === "script" ? "剧本" : post.type === "synopsis" ? "剧情梗概" : "一句灵感"}</p></div><div style="display:flex;align-items:center;gap:10px"><span class="status-pill ${post.status === "published" ? "approved" : ""}">${post.status === "published" ? "已通过" : "审核中"}</span><button class="text-link" data-action="delete-submission" data-id="${post.id}">删除</button></div></article>`).join("") : `<div class="empty-state">还没有投稿记录。<br><button class="button button-primary button-small" style="margin-top:14px" data-page="submit">写下第一条灵感</button></div>`}</div></div>`;
}

function render() {
  const pages = { home: homePage, community: communityPage, submit: submitPage, workshop: workshopPage, theater: theaterPage, my: mySubmissionsPage };
  app.innerHTML = (pages[currentPage] || homePage)();
  document.querySelectorAll(".nav-link").forEach((button) => button.classList.toggle("active", button.dataset.page === currentPage));
}

function openModal(postId) {
  const post = state.posts.find((item) => item.id === postId);
  if (!post) return;
  modalPostId = postId;
  modalContent.innerHTML = `<span class="eyebrow">观众留言</span><h2 id="modal-title">${escapeHTML(post.title)}</h2><p>和创作者一起，把故事继续往前写。</p><div class="comment-list">${(post.comments || []).length ? post.comments.map((comment) => `<div class="comment-item"><small>${escapeHTML(comment.author)}</small>${escapeHTML(comment.text)}</div>`).join("") : `<div class="empty-state" style="padding:24px">还没有评论，来写下第一条吧。</div>`}</div><form class="modal-form" id="comment-form"><input class="field" name="comment" maxlength="160" placeholder="说说你喜欢这个故事的哪里…" required><button class="button button-primary button-small">发送</button></form>`;
  modal.hidden = false;
  modal.querySelector("input")?.focus();
}

function closeModal() { modal.hidden = true; modalContent.innerHTML = ""; modalPostId = null; }

function handleSubmission(form) {
  const data = new FormData(form);
  const title = String(data.get("title") || "").trim();
  const excerpt = String(data.get("excerpt") || "").trim();
  if (!title || !excerpt) { showToast("请补充标题和故事内容。"); return; }
  if (!document.querySelector("#rights-consent").checked) { showToast("请先确认投稿内容的原创或授权情况。"); return; }
  const publicSignature = document.querySelector("#public-signature").checked;
  const rawAlias = String(data.get("alias") || "木偶朋友").trim();
  const alias = publicSignature ? rawAlias : (rawAlias.startsWith("木偶朋友") ? rawAlias : `木偶朋友${Math.floor(Math.random() * 800) + 100}`);
  const file = uploadedFile ? uploadedFile.name : "";
  const post = { id: `user-${Date.now()}`, title, excerpt: `${excerpt}${file ? `（附件：${file}）` : ""}`, type: String(data.get("type") || "idea"), author: alias, votes: 0, comments: [], status: "pending", createdAt: new Date().toLocaleDateString("zh-CN"), owner: "local", contact: String(data.get("contact") || "") };
  state.posts.unshift(post);
  saveState();
  uploadedFile = null;
  showToast("投稿已保存，当前状态：待审核。你可以在“我的投稿”查看。");
  navigate("my");
}

function collectAIInputs() {
  const idea = document.querySelector("#ai-idea")?.value.trim() || "";
  if (!idea) { showToast("先写下一点灵感，AI才能帮你展开。"); document.querySelector("#ai-idea")?.focus(); return null; }
  return { idea, duration: document.querySelector("#ai-duration").value, roles: document.querySelector("#ai-roles").value, audience: document.querySelector("#ai-audience").value, tone: document.querySelector("#ai-tone").value };
}

document.addEventListener("click", (event) => {
  const pageButton = event.target.closest("[data-page]");
  if (pageButton) { event.preventDefault(); navigate(pageButton.dataset.page); return; }

  const filterButton = event.target.closest("[data-filter]");
  if (filterButton) { currentFilter = filterButton.dataset.filter; render(); return; }

  const typeButton = event.target.closest("[data-type]");
  if (typeButton) {
    document.querySelectorAll(".type-option").forEach((button) => button.classList.toggle("active", button === typeButton));
    document.querySelector("#submission-type").value = typeButton.dataset.type;
    return;
  }

  const action = event.target.closest("[data-action]")?.dataset.action;
  if (!action) return;
  const id = event.target.closest("[data-id]")?.dataset.id;
  if (action === "vote") {
    const post = state.posts.find((item) => item.id === id);
    if (!post) return;
    if (state.voted.includes(id)) { state.voted = state.voted.filter((item) => item !== id); post.votes = Math.max(0, post.votes - 1); showToast("已取消支持。"); }
    else { state.voted.push(id); post.votes += 1; showToast("支持成功，感谢参与共创。"); }
    saveState(); render(); return;
  }
  if (action === "comments") { openModal(id); return; }
  if (action === "delete-submission") {
    const post = state.posts.find((item) => item.id === id && item.owner === "local");
    if (!post) return;
    if (!window.confirm(`确定删除“${post.title}”吗？`)) return;
    state.posts = state.posts.filter((item) => item.id !== id);
    saveState(); render(); showToast("投稿已从本机演示中删除。"); return;
  }
  if (action === "close-modal") { closeModal(); return; }
  if (action === "my-submissions") { navigate("my"); return; }
  if (action === "save-draft") {
    const form = document.querySelector("#submission-form");
    const fields = Object.fromEntries(new FormData(form).entries());
    state.drafts.unshift({ ...fields, title: fields.title || "未命名草稿", savedAt: new Date().toLocaleString("zh-CN") });
    saveState(); showToast("草稿已保存在本机浏览器。"); return;
  }
  if (action === "generate-ai") {
    const inputs = collectAIInputs(); if (!inputs) return;
    state.aiIdea = inputs.idea;
    state.aiDraft = buildAIDraft(inputs.idea, inputs.duration, inputs.roles, inputs.audience, inputs.tone);
    saveState(); render(); showToast("AI演示初稿已生成，可以继续编辑。"); return;
  }
  if (action === "save-ai") {
    state.aiDraft = document.querySelector("#ai-output")?.value || state.aiDraft;
    saveState(); showToast("AI剧本草稿已保存。"); return;
  }
  if (action === "download-ai") {
    const content = document.querySelector("#ai-output")?.value || state.aiDraft;
    const link = document.createElement("a"); link.href = URL.createObjectURL(new Blob([content], { type: "text/plain;charset=utf-8" })); link.download = "泉州木偶戏_AI剧本初稿.txt"; link.click(); URL.revokeObjectURL(link.href); return;
  }
  if (action === "submit-ai") {
    state.aiDraft = document.querySelector("#ai-output")?.value || state.aiDraft;
    saveState(); sessionStorage.setItem("ouyu_ai_transfer", state.aiDraft); navigate("submit"); showToast("初稿已带入投稿表单，可继续补充后提交。"); return;
  }
  if (action === "show-note") { showToast("幕后内容将在赛事展示版中补充剧团访谈与操偶影像。"); return; }
});

document.addEventListener("submit", (event) => {
  if (event.target.id === "submission-form") { event.preventDefault(); handleSubmission(event.target); }
  if (event.target.id === "comment-form") {
    event.preventDefault();
    const post = state.posts.find((item) => item.id === modalPostId);
    const text = new FormData(event.target).get("comment").trim();
    if (post && text) { post.comments = post.comments || []; post.comments.push({ author: "木偶朋友", text }); saveState(); openModal(modalPostId); showToast("评论已添加到本机演示。"); }
  }
});

document.addEventListener("change", (event) => {
  if (event.target.id === "script-file") {
    uploadedFile = event.target.files?.[0] || null;
    if (uploadedFile && uploadedFile.size > 20 * 1024 * 1024) { uploadedFile = null; event.target.value = ""; showToast("文件不能超过 20 MB。"); return; }
    document.querySelector("#upload-name").textContent = uploadedFile ? `已选择：${uploadedFile.name}` : "尚未选择文件";
  }
});

document.addEventListener("input", (event) => {
  if (event.target.id === "story-search") {
    const query = event.target.value.trim().toLowerCase();
    document.querySelectorAll("#community-grid .community-card").forEach((card) => { card.hidden = !card.textContent.toLowerCase().includes(query); });
  }
});

document.querySelector(".menu-toggle").addEventListener("click", (event) => {
  const menu = document.querySelector(".main-nav");
  const open = menu.classList.toggle("open");
  event.currentTarget.setAttribute("aria-expanded", String(open));
});
modal.addEventListener("click", (event) => { if (event.target === modal) closeModal(); });
document.addEventListener("keydown", (event) => { if (event.key === "Escape" && !modal.hidden) closeModal(); });

render();
