(() => {
  const key = 'portfolio-language';
  const url = new URL(location.href);
  let saved;
  try { saved = localStorage.getItem(key); } catch {}
  const defaultLanguage = document.documentElement.lang.startsWith('zh') ? 'zh' : 'en';
  const language = [url.searchParams.get('lang'), saved].find(value => value === 'zh' || value === 'en') || defaultLanguage;
  document.documentElement.lang = language === 'zh' ? 'zh-CN' : 'en';

  const pairs = [
    ['作品', 'Work'], ['实验室', 'Sandbox'], ['记忆之树', 'TREE'],
    ['简历 ↓', 'Resume ↓'], ['关于', 'About'], ['作品。', 'Work.'], ['实验室。', 'Sandbox.'],
    ['简历。', 'Resume.'], ['关于。', 'About.'],
    ['联系', 'Contact'], ['所在地', 'Location'], ['成都', 'Chengdu'], ['简历', 'Resume'], ['社交平台', 'Socials'],
    ['精选作品', 'Selected work'], ['2020 至今', '2020 - Present'], ['经历', 'Experience'],
    ['了解更多', 'Discover more'], ['加载中', 'Loading'], ['加载中...', 'Loading…'],
    ['创意作品', 'Creative Work'], ['作品详情 · Jianyu Wang', 'Work Detail - Jianyu Wang'],
    ['实验室 - 王建宇作品集', 'Sandbox - Jianyu Wang'],
    ['← 返回作品列表', '← Back to work'], ['返回作品列表', 'Back to work'],
    ['未指定作品ID，', 'No project ID was provided. '], ['作品不存在，', 'Project not found. '],
    ['作品加载失败，', 'The project could not be loaded. '],
    ['职责', 'Role'], ['创意', 'Creative'], ['类型', 'Type'], ['网站', 'Website'],
    ['2025年3月', 'March, 2025'], ['2025年5月', 'May, 2025'], ['2021年5月', 'May 2021'],
    ['交互与界面设计 / 品牌设计', 'UX UI Design / Brand design'],
    ['交互与界面设计｜品牌设计｜研究', 'UX/UI Design | Branding | Rearch'],
    ['移动端导航', 'Mobile navigation'], ['打开导航', 'Open navigation'], ['关闭导航', 'Close navigation'],
    ['深色模式', 'Dark mode'], ['返回圆环', 'Back to carousel'], ['上一件作品', 'Previous project'],
    ['下一件作品', 'Next project'], ['作品封面加载进度', 'Project cover loading progress'],
    ['暂无详细描述', 'Description unavailable.'],
    ['奇安信', 'Qianxin'], ['知道创宇', 'Knownsec'], ['微软', 'Microsoft'], ['腾讯', 'Tencent'], ['小米', 'Xiaomi'],
    ['深色环境', 'Dark environment'], ['切换至浅色环境', 'Switch to a light environment'],
    ['切换至深色环境', 'Switch to a dark environment'],
    ['Memory Tree 互动摄影展廊', 'Memory Tree interactive photography gallery'],
    ['黑曜石树木与螺旋照片展廊。向下滚动可沿树冠漫游至树根。', 'An obsidian tree with a spiral photo gallery. Scroll down to explore from canopy to roots.'],
    ['加载 Memory Tree', 'Loading Memory Tree'], ['启用 JavaScript 后即可浏览 Memory Tree。', 'Enable JavaScript to explore Memory Tree.'],
    ['场景加载失败，请刷新页面重试。', 'The scene could not load. Refresh the page to try again.'],
    ['正在恢复 Memory Tree…', 'Restoring Memory Tree…'],
    ['当前浏览器无法启动 3D 场景。请使用支持 WebGL 2 的浏览器。', 'The 3D scene requires a browser with WebGL 2 support.'],
    ['是一名', 'is a'], ['UIUX 设计师', 'UI/UX designer'],
    ['/设计专家/视觉设计师。', ', design specialist and visual designer.'],
    ['他聚焦在产品体验、品牌&创意、设计系统&业务组件等领域。', 'He focuses on product experience, branding, creative design, design systems and business components.'],
    ['将UIUX、品牌、3D 视觉、动态设计无缝衔接，创造持久品质的设计。', 'He brings UI/UX, branding, 3D visuals and motion together to make work that lasts.'],
    ['过往经历包括奇安信集团，KNONSEC。服务客户包含微软，腾讯，小米，360集团等。现居住在成都，欢迎随时打招呼。', 'I have worked at Qianxin Group and Knownsec, serving clients including Microsoft, Tencent, Xiaomi and 360 Group. I am based in Chengdu. Feel free to say hello.'],
    ['Jianyu 是一名 UI/UX 设计师兼创意设计师。他以系统美学与体验叙事重塑数字产品，服务于高表现力的数字产品、设计系统与 3D 视觉项目。', 'Jianyu is a UI/UX and creative designer. He uses systematic visual design and storytelling to shape expressive digital products, design systems and 3D projects.'],
    ['他热衷于在像素级的工业精度中融入感官体验的人文温度，为商业与科技项目提供兼具形式美感与叙事能力的设计解决方案。', 'He brings a human sensibility to pixel-precise work, creating visually expressive and story-driven experiences for business and technology.'],
    ['# 作为体验设计师', '# As an experience designer'],
    ['拥有产品体验设计与创意设计背景，在 KNOWNSEC、奇安信集团等团队参与核心产品设计和创意实践。', 'With a background in product experience and creative design, I have worked on core products and creative initiatives at Knownsec and Qianxin Group.'],
    ['过去五年主导超过 15 个设计项目与 2 套设计系统构建，欢迎通过作品了解实践与方法', 'Over the past five years, I have led more than 15 design projects and built two design systems. Explore my work to see how I approach design.'],
    ['作为工程师', 'As an engineer'], ['</> 作为工程师', '</> As an engineer'],
    ['熟悉前端框架与基础工程能力，掌握 github 项目管理及 Vercel 部署流程', 'I work with frontend frameworks, manage projects on GitHub, and deploy them with Vercel.'],
    ['借助 IDE (cursor, codex, anti-gravity 等) vibe coding 的能力独自开发工具与插件，加速原型与功能落地。目前致力于推动设计团队 Design System AI 化与 D2C 流程。', 'I use tools such as Cursor, Codex and Antigravity to build plugins and tools independently and bring prototypes to life faster. I am currently developing AI-enabled design systems and design-to-code workflows.'],
    ['# 作为创意设计师', '# As a creative designer'],
    ['参与并主导核心产品的品牌设计，将视觉语言，品牌化方案与产品体验无缝结合，通过 3D 与动效制作独特惊艳的数字体验', 'I lead and contribute to branding for core products, connecting visual identity with product experience through 3D and motion.'],
    ['这是我的创意培养皿。在这个不受限的空间里，我通过 3D 渲染、动态图形和字体实验，不断挑战自我审美定义的舒适区。这里是逻辑的边界，也是创意的原点。在正式的命题作文之外，我将此地视为精神的“避难所”与“试验台”。这里不设终点，不问结果，仅记录关于光影、构图、动态与新兴媒介的即兴碰撞。', 'This is my creative sandbox, a space to push my visual instincts through 3D rendering, motion graphics and typography. Away from formal briefs, I use it as a refuge and a testing ground for experiments with light, composition, motion and emerging media.'],
    ['关于项目', 'About the projects'], ['关于我', 'About me'], ['演讲与写作', 'Talks and writing'],
    ['2019 年从实习开始入行，这里记载了我零散的设计片段或昙花一现的设计灵感，这些设计并非全部落地，但却给合作方和其它人带来了启发意义，你也可以在 Dribbble 上访问它们。', 'I entered the field as an intern in 2019. This page collects sketches and fleeting design ideas. Some remained experiments, but they sparked ideas for collaborators and others. You can also find them on Dribbble.'],
    ['我的工作始终围绕着体验与交互、视觉与动效的交集展开。我习惯与品牌、代理商和开发者并肩作战，我更倾向于和那些专业，富有热情，且有同理心的人合作。现在在学习 Vibe coding。我目前居住在成都，时间上领先伦敦 7 小时，比纽约快 12 小时。', 'My work sits at the intersection of interaction, visuals and motion. I work closely with brands, agencies and developers, and value collaborators who bring skill, enthusiasm and empathy. I am learning vibe coding and currently live in Chengdu, seven hours ahead of London and twelve hours ahead of New York.'],
    ['工作之外，我是喜欢沉浸在 B 级片与硬核科幻与 Cult 电影。当我不去纠结像素与系统逻辑时，我有时会拿起吉他，在琴弦上消磨时间。', 'Outside work, I enjoy B movies, hard science fiction and cult films. When I am away from pixels and systems, I sometimes pick up the guitar.'],
    ['2022 / - 复杂探针产品体验设计治理', '2022 / Experience design governance for complex probe products'],
    ['2023 / - 构建 DesignSystem 的色彩科学', '2023 / Color science for design systems'],
    ['2025 / - AI时代的设计组件库', '2025 / Component libraries in the AI era'],
    ['画板', 'Canvas'], ['画板备份', 'Canvas study'], ['Vitasilix 胶囊胃镜', 'Vitasilix capsule endoscope'], ['阿里雲', 'Alibaba Cloud'],
    ["当前：奇安信集团 UED", "Current: Qianxin Group-UED"],
    ["职位：UI/UX 设计师", "Role: UIUX Designer"],
    ["加载失败，", "Unable to load the project. "],
    ["设计系统", "Design System"],
    ["网站、应用、产品与数字体验", "Website, APP, Product, Digital Experience"],
    ["网页", "web"],
    ["QAXGPT 体验设计", "QAXGPT Experience"],
    ["测试", "Test"],
    ["QAX 新风格", "QAX New Style"],
    ["QAXGPT 品牌设计", "Qax-gpt Brand Design"],
    ["QAX AI 动效设计", "Qax-AI Motion Design"],
    ["QAX AI 设计指南", "QAX-AI Guidline"],
    ["QAX 仪表盘探索", "QAX Dashboard Discovery"],
    ["ZoomEye BE 体验设计", "ZoomEye BE  Experience"],
    ["OAX-GRT 安全机器人是基于 OAX-GFT 安全大模型开发的智能体平台，为网络安全从业者提供一站式智能应用创建和管理服务。平台依托安全大模型，支持检索增强生成（RAG）、工作流编排和第三方大模型接入。应用层可以整合业务数据，并与各产品线协作，将智能体用于实际业务场景。", "OAX-GRT Security Robot is an intelligent agent platform developed by its king, OAX-GFT Security Large Model Technology, specifically designed for cybersecurity professionals to provide a one-stop intelligent agent application creation and management service. Its core capabilities rely on the intelligent base of the large model, supporting RAG (Retrieval-Augmented Generation) and workflow orchestration, and can be extended to integrate third-party large models. At the application layer platform, by integrating business data and collaborating with various production lines, intelligent agents are distributed to actual business scenarios, realizing the product's AI-based implementation."],
    ["这是我加入公司后参与的第一个项目。和许多面向企业的产品一样，它的功能架构一直随业务演进。过去的版本优先关注产品性能。随着功能和易用性逐渐追上同类产品，这一阶段需要更深入地思考用户体验。", "This product is the first project from O that I have worked on since joining the company, and like many B-end products, its functional architecture has gradually evolved with the development of the business. In past versions, we have always focused on product performance, but at this stage, the functionality and usability of the product have caught up with competitors, so we need to think more about the user experience."],
    ["雪峰暮色", "Snow Peaks at Dusk"],
    ["新月下的灰沙丘", "Crescent over Grey Dunes"],
    ["海雾与峭壁", "Sea Fog and Cliffs"],
    ["黄昏天际线", "Skyline at Dusk"],
    ["峡湾倒影", "Fjord Reflections"],
    ["深海涌浪", "Deep Sea Swell"],
    ["清水混凝土", "Exposed Concrete"],
    ["雪谷", "Snow Valley"],
    ["冰川与黑沙", "Glacier and Black Sand"],
    ["岸边灯塔", "Shoreline Lighthouse"],
    ["远岛风暴", "Distant Island Storm"],
    ["月下花岗岩", "Granite in Moonlight"],
    ["雾林", "Misty Forest"],
    ["峡谷岩层", "Canyon Strata"],
    ["滩涂飞鸟", "Shorebird in Flight"],
    ["荒漠石拱", "Desert Stone Arch"],
    ["冰湖", "Frozen Lake"],
    ["山间铁路", "Mountain Railway"],
    ["雨中屋顶", "Rooftops in the Rain"],
    ["云海火山", "Volcano above the Clouds"],
    ["AI 设计指南", "AI Guidline"],
    ["E2 LinkedMall", "E2 LinkedMall"],
    ["LAMBOSS 品牌", "LAMBOSS Brand"],
    ["抽象画布", "Abstract Canvas"],
    ["Hi! 字体排版", "Hi! Typography"],
    ["色彩场域", "Color Field"],
    ["细微而普遍", "Subtle & Pervasive"],
    ["3D 地球图标", "Earth 3D Icon"],
    ["密室 SCP", "BackRoom SCP"],
    ["Monmonkey IP", "Monmonkey IP"],
    ["Shopify 版本发布", "Shopify Editions"],
    ["渐变波浪", "Gradient Wave"],
    ["Vitasilix 胶囊", "Vitasilix Capsule"],
    ["微软工作台", "Microsoft Hub"],
    ["Flowbite AI", "Flowbite AI"],
    ["云网格", "Cloud Grid"],
    ["AI产品设计准则，规范了人工智能场景下的交互模式、透明度要求和信任构建策略。", "AI design guidelines covering interaction patterns, transparency and trust."],
    ["电商平台体验重塑，从信息架构到交互细节的全链路设计优化。", "An e-commerce redesign spanning information architecture and interaction details."],
    ["LAMBOSS品牌视觉体系，从Logo延展到完整的应用场景与数字媒体模板。", "A visual identity for LAMBOSS, from the logo to applications and digital templates."],
    ["抽象画布实验，探索色彩、纹理与构图的即兴碰撞。", "An abstract canvas experiment in color, texture and spontaneous composition."],
    ["字体排版实验，挑战传统排版规则，探索字母的视觉表现力。", "A typography experiment exploring expressive forms and unconventional layouts."],
    ["色彩场域研究，通过大面积色块与微妙渐变构建视觉空间感。", "A study of spatial depth using large fields of color and subtle gradients."],
    ["细微而普遍的设计哲学，在极简中寻找丰富的感官体验。", "A study of the sensory richness that can emerge from minimal design."],
    ["3D地球图标设计，融合低多边形风格与精致光影。", "A 3D Earth icon combining low-poly geometry and nuanced lighting."],
    ["密室SCP故事可视化，用氛围渲染与叙事设计构建沉浸体验。", "A visual interpretation of an SCP story using atmosphere and environmental storytelling."],
    ["Monmonkey IP角色设计，从概念草图到完整角色设定与表情系统。", "An original Monmonkey character, from early concepts to a complete set of expressions."],
    ["Shopify版本发布视觉，年度活动的品牌与信息设计。", "Branding and information design for the annual Shopify Editions release."],
    ["渐变波浪实验，探索流体色彩与动态曲线的视觉韵律。", "A gradient wave experiment exploring flowing colors and dynamic curves."],
    ["Vitasilix胶囊胃镜产品，医疗科技的友好视觉与交互设计。", "Friendly visual and interaction design for the Vitasilix capsule endoscope."],
    ["Microsoft Office Hub界面设计，工具集合的信息架构与导航优化。", "Information architecture and interaction design for the Microsoft Office Hub."],
    ["Flowbite AI构建器，AI驱动的设计工具交互与界面设计。", "An exploration of AI-driven design tools and creator workflows."],
    ["云网格可视化，数据网络拓扑的视觉表达与交互探索。", "A cloud grid experiment exploring how to visualize network topology."],
  ];

  const translations = new Map();
  const normalize = text => text.trim().replace(/\s+/g, ' ');
  function addTranslations(entries) {
    entries.forEach(pair => pair.forEach(text => translations.set(normalize(text), pair)));
  }
  function translate(text) {
    if (typeof text !== 'string') return text;
    return translations.get(normalize(text))?.[language === 'zh' ? 0 : 1] ?? text;
  }
  addTranslations(pairs);
  window.portfolioLanguage = { translate };

  document.addEventListener('DOMContentLoaded', () => {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (node.parentElement.closest('script, style')) continue;
      const trimmed = node.data.trim();
      if (trimmed) node.data = node.data.replace(trimmed, () => translate(trimmed));
    }
    document.title = translate(document.title);
    for (const element of document.querySelectorAll('[data-text], [aria-label], [alt]')) {
      for (const name of ['data-text', 'aria-label', 'alt']) {
        if (element.hasAttribute(name)) element.setAttribute(name, translate(element.getAttribute(name)));
      }
    }

    const switcher = document.createElement('button');
    switcher.type = 'button';
    switcher.className = 'language-switch';
    switcher.textContent = language === 'zh' ? 'EN' : '中文';
    switcher.lang = language === 'zh' ? 'en' : 'zh-CN';
    switcher.setAttribute('aria-label', language === 'zh' ? 'Switch to English' : '切换至中文');
    const nav = document.querySelector('.nav:not(.nav-fixed) .nav-links');
    if (!nav) switcher.classList.add('language-switch-standalone');
    (nav || document.body).appendChild(switcher);
  });

  document.addEventListener('click', event => {
    if (!event.target.closest('.language-switch')) return;
    const next = language === 'zh' ? 'en' : 'zh';
    try {
      localStorage.setItem(key, next);
      if (!url.searchParams.has('lang')) {
        location.reload();
        return;
      }
    } catch {}
    url.searchParams.set('lang', next);
    location.assign(url);
  });
})();
