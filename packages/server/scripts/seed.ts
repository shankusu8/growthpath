/**
 * Seed the JSON file database with GrowthPath data.
 * Run: npx tsx scripts/seed.ts
 */
import { v4 as uuidv4 } from 'uuid';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '../../.data');

// Tables: Map<tableName, rows[]>
const tables: Map<string, Record<string, unknown>[]> = new Map();

function t(name: string) {
  if (!tables.has(name)) tables.set(name, []);
  return tables.get(name)!;
}

function saveAll() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  for (const [name, rows] of tables) {
    const filePath = path.join(DATA_DIR, `${name}.json`);
    fs.writeFileSync(filePath, JSON.stringify(rows, null, 2), 'utf-8');
    console.log(`  [seed] ${name}: ${rows.length} rows`);
  }
}

// =============== Category IDs ===============
const catIds: Record<string, string> = {
  cognitive: uuidv4(),
  tech: uuidv4(),
  people: uuidv4(),
  creative: uuidv4(),
  exec: uuidv4(),
};

// =============== Skill IDs ===============
const skillIds: Record<string, string> = {};
function sid(name: string) { skillIds[name] = uuidv4(); return skillIds[name]; }

// =============== Career IDs ===============
const careerIds: Record<string, string> = {};
function cid(name: string) { careerIds[name] = uuidv4(); return careerIds[name]; }

// =============== 1. Categories ===============
t('skill_categories').push(
  { id: catIds.cognitive, name: '认知思维', sort_order: 1, description: '逻辑、分析、抽象、学习等认知能力' },
  { id: catIds.tech,      name: '技术工具', sort_order: 2, description: '编程、数据、设计、项目管理等技术能力' },
  { id: catIds.people,    name: '人际协作', sort_order: 3, description: '沟通、领导、谈判、教学等人际能力' },
  { id: catIds.creative,  name: '创意表达', sort_order: 4, description: '设计、写作、视频、策划等创意能力' },
  { id: catIds.exec,      name: '执行行动', sort_order: 5, description: '时间管理、执行、销售、财务等行动能力' },
);

// =============== 2. Skills (40) ===============
const skills = [
  // 认知思维
  { cat: catIds.cognitive, skills: ['逻辑分析','创意写作','系统思维','批判思维','抽象归纳','快速学习','数学推理','模式识别'] },
  // 技术工具
  { cat: catIds.tech,      skills: ['编程开发','数据分析','产品设计','项目管理','运营管理','UI/UX设计','自动化工具','技术写作'] },
  // 人际协作
  { cat: catIds.people,    skills: ['沟通表达','团队协作','领导管理','教学辅导','谈判说服','客户服务','跨部门协调','公开演讲'] },
  // 创意表达
  { cat: catIds.creative,  skills: ['视觉设计','内容创作','视频制作','音乐鉴赏','摄影摄像','故事叙述','活动策划','品牌传播'] },
  // 执行行动
  { cat: catIds.exec,      skills: ['时间管理','精细化执行','危机应对','多任务处理','资料整理','销售推广','财务规划','战略规划'] },
];

const skillTable = t('skills');
let sort = 0;
for (const g of skills) {
  for (const name of g.skills) {
    sort++;
    skillTable.push({ id: sid(name), category_id: g.cat, name, description: null, sort_order: sort, is_active: true });
  }
}

// =============== 3. Career Paths (12) ===============
const careerTable = t('career_paths');
careerTable.push(
  { id: cid('软件工程师'),    name: '软件工程师',    category: '技术', description: '设计和开发软件系统，涵盖前端、后端、全栈等方向', avg_salary: '15-50K/月', growth_potential: 9, is_active: true },
  { id: cid('产品经理'),      name: '产品经理',      category: '管理', description: '负责产品战略、需求分析和跨团队协调', avg_salary: '15-45K/月', growth_potential: 8, is_active: true },
  { id: cid('UI/UX设计师'),  name: 'UI/UX设计师',  category: '设计', description: '设计用户界面和交互体验，确保产品美观易用', avg_salary: '12-35K/月', growth_potential: 7, is_active: true },
  { id: cid('数据分析师'),    name: '数据分析师',    category: '技术', description: '从数据中提取洞察，支持业务决策', avg_salary: '12-35K/月', growth_potential: 8, is_active: true },
  { id: cid('项目经理'),      name: '项目经理',      category: '管理', description: '规划、执行和交付项目，管理资源和时间线', avg_salary: '12-35K/月', growth_potential: 7, is_active: true },
  { id: cid('内容创作者'),    name: '内容创作者',    category: '创意', description: '策划和制作文字、视频、图像等内容', avg_salary: '8-40K/月', growth_potential: 8, is_active: true },
  { id: cid('销售经理'),      name: '销售经理',      category: '商务', description: '管理销售团队，制定销售策略，达成业绩目标', avg_salary: '15-40K/月', growth_potential: 6, is_active: true },
  { id: cid('教师/培训师'),  name: '教师/培训师',  category: '教育', description: '设计和交付教学内容，培养学生的知识和技能', avg_salary: '10-25K/月', growth_potential: 6, is_active: true },
  { id: cid('运营总监'),      name: '运营总监',      category: '管理', description: '统筹公司或部门的日常运营，优化流程和效率', avg_salary: '20-50K/月', growth_potential: 7, is_active: true },
  { id: cid('品牌营销经理'),  name: '品牌营销经理',  category: '市场', description: '制定品牌战略，管理和执行营销活动', avg_salary: '15-40K/月', growth_potential: 7, is_active: true },
  { id: cid('自由职业者'),    name: '自由职业者',    category: '综合', description: '以独立身份提供专业技能服务，灵活安排工作', avg_salary: '变动较大', growth_potential: 7, is_active: true },
  { id: cid('创业者'),        name: '创业者',        category: '管理', description: '发现机会，组建团队，从零到一打造产品或服务', avg_salary: '不确定', growth_potential: 10, is_active: true },
);

// =============== 4. Career-Skill Mappings ===============
const csmTable = t('career_skill_mapping');
function addCSM(careerName: string, skillName: string, weight: number, isCore: boolean) {
  csmTable.push({ id: uuidv4(), career_id: careerIds[careerName], skill_id: skillIds[skillName], weight, is_core: isCore });
}

// Software Engineer
addCSM('软件工程师', '编程开发', 1.0, true);
addCSM('软件工程师', '系统思维', 0.8, true);
addCSM('软件工程师', '逻辑分析', 0.8, false);
addCSM('软件工程师', '快速学习', 0.7, false);
addCSM('软件工程师', '技术写作', 0.5, false);
// Product Manager
addCSM('产品经理', '产品设计', 1.0, true);
addCSM('产品经理', '沟通表达', 0.9, true);
addCSM('产品经理', '数据分析', 0.7, false);
addCSM('产品经理', '跨部门协调', 0.8, false);
addCSM('产品经理', 'UI/UX设计', 0.6, false);
// UI/UX Designer
addCSM('UI/UX设计师', 'UI/UX设计', 1.0, true);
addCSM('UI/UX设计师', '视觉设计', 1.0, true);
addCSM('UI/UX设计师', '产品设计', 0.6, false);
addCSM('UI/UX设计师', '沟通表达', 0.5, false);
// Data Analyst
addCSM('数据分析师', '数据分析', 1.0, true);
addCSM('数据分析师', '数学推理', 0.9, true);
addCSM('数据分析师', '逻辑分析', 0.7, false);
addCSM('数据分析师', '模式识别', 0.7, false);
addCSM('数据分析师', '沟通表达', 0.5, false);
// Project Manager
addCSM('项目经理', '项目管理', 1.0, true);
addCSM('项目经理', '沟通表达', 0.8, true);
addCSM('项目经理', '时间管理', 0.8, false);
addCSM('项目经理', '危机应对', 0.7, false);
addCSM('项目经理', '跨部门协调', 0.7, false);
// Content Creator
addCSM('内容创作者', '内容创作', 1.0, true);
addCSM('内容创作者', '创意写作', 0.9, true);
addCSM('内容创作者', '视频制作', 0.7, false);
addCSM('内容创作者', '品牌传播', 0.6, false);
addCSM('内容创作者', '故事叙述', 0.6, false);
// Sales Manager
addCSM('销售经理', '销售推广', 1.0, true);
addCSM('销售经理', '谈判说服', 0.9, true);
addCSM('销售经理', '客户服务', 0.7, false);
addCSM('销售经理', '沟通表达', 0.7, false);
addCSM('销售经理', '领导管理', 0.6, false);
// Teacher/Trainer
addCSM('教师/培训师', '教学辅导', 1.0, true);
addCSM('教师/培训师', '沟通表达', 0.9, true);
addCSM('教师/培训师', '公开演讲', 0.7, false);
addCSM('教师/培训师', '内容创作', 0.6, false);
addCSM('教师/培训师', '模式识别', 0.5, false);
// Operations Director
addCSM('运营总监', '运营管理', 1.0, true);
addCSM('运营总监', '战略规划', 0.9, true);
addCSM('运营总监', '领导管理', 0.8, false);
addCSM('运营总监', '数据分析', 0.7, false);
addCSM('运营总监', '跨部门协调', 0.7, false);
addCSM('运营总监', '危机应对', 0.6, false);
// Brand Marketing
addCSM('品牌营销经理', '品牌传播', 1.0, true);
addCSM('品牌营销经理', '内容创作', 0.9, true);
addCSM('品牌营销经理', '创意写作', 0.7, false);
addCSM('品牌营销经理', '数据分析', 0.6, false);
addCSM('品牌营销经理', '销售推广', 0.6, false);
addCSM('品牌营销经理', '活动策划', 0.5, false);
// Freelancer
addCSM('自由职业者', '时间管理', 1.0, true);
addCSM('自由职业者', '销售推广', 0.8, true);
addCSM('自由职业者', '快速学习', 0.7, false);
addCSM('自由职业者', '沟通表达', 0.7, false);
addCSM('自由职业者', '财务规划', 0.6, false);
addCSM('自由职业者', '品牌传播', 0.5, false);
// Entrepreneur
addCSM('创业者', '战略规划', 1.0, true);
addCSM('创业者', '领导管理', 0.9, true);
addCSM('创业者', '销售推广', 0.8, false);
addCSM('创业者', '危机应对', 0.7, false);
addCSM('创业者', '产品设计', 0.7, false);
addCSM('创业者', '财务规划', 0.6, false);
addCSM('创业者', '多任务处理', 0.5, false);

// =============== 5. Behavioral Statements (120) ===============
const stTable = t('behavioral_statements');
const ssmTable = t('statement_skill_mapping');

interface StatementDef { text: string; category: string; skills: Array<[string, number]>; }

const stDefs: StatementDef[] = [
  // 认知思维 (1-24)
  { text: '别人觉得混乱的争论，我能理出谁在说什么、分歧点在哪', category: 'cognitive', skills: [['逻辑分析', 1.0]] },
  { text: '看一篇长文章，我能快速抓住核心论点和论证逻辑', category: 'cognitive', skills: [['逻辑分析', 1.0]] },
  { text: '别人觉得复杂的问题，我三言两语就能讲清楚', category: 'cognitive', skills: [['逻辑分析', 0.6], ['沟通表达', 0.6]] },
  { text: '写工作总结或周报，我不需要憋很久就能流畅写出来', category: 'cognitive', skills: [['创意写作', 1.0]] },
  { text: '朋友让我帮忙改一段文字，我总能让它更流畅', category: 'cognitive', skills: [['创意写作', 1.0]] },
  { text: '我有时会随手记录脑海里的想法，不知不觉就写了很长', category: 'cognitive', skills: [['创意写作', 0.6], ['内容创作', 0.6]] },
  { text: '我习惯把事情拆解成小步骤，一步步完成', category: 'cognitive', skills: [['系统思维', 1.0]] },
  { text: '面对一个新领域，我喜欢先画一个整体框架再深入细节', category: 'cognitive', skills: [['系统思维', 1.0]] },
  { text: '做项目规划时，我会考虑各个部分之间的相互影响', category: 'cognitive', skills: [['系统思维', 0.7], ['项目管理', 0.5]] },
  { text: '做决策时，我会列出利弊清单来辅助判断', category: 'cognitive', skills: [['批判思维', 1.0]] },
  { text: '看到一条新闻或观点，我会下意识去想"来源可靠吗？"', category: 'cognitive', skills: [['批判思维', 1.0]] },
  { text: '别人都说好的方案，我往往能看出潜在的风险点', category: 'cognitive', skills: [['批判思维', 1.0]] },
  { text: '我能把零散的信息整合成一个完整的框架', category: 'cognitive', skills: [['抽象归纳', 0.6], ['系统思维', 0.6]] },
  { text: '听完一场讲座，我能用几句话概括核心要点', category: 'cognitive', skills: [['抽象归纳', 1.0]] },
  { text: '和不同背景的人交流时，我能找到大家观点的共同点', category: 'cognitive', skills: [['抽象归纳', 0.6], ['沟通表达', 0.6]] },
  { text: '学新东西时，我比大多数人上手更快', category: 'cognitive', skills: [['快速学习', 1.0]] },
  { text: '接触一个从未用过的软件，我不看教程也能摸索个七七八八', category: 'cognitive', skills: [['快速学习', 1.0]] },
  { text: '需要临时准备一个不熟悉的主题分享，我能快速搞定', category: 'cognitive', skills: [['快速学习', 0.6], ['公开演讲', 0.6]] },
  { text: '我对数字和图表有天然的亲近感', category: 'cognitive', skills: [['数学推理', 0.6], ['数据分析', 0.6]] },
  { text: '心算或者估算，我通常比身边的人更快', category: 'cognitive', skills: [['数学推理', 1.0]] },
  { text: '分析投资回报或性价比时，我习惯用数据说话', category: 'cognitive', skills: [['数学推理', 0.6], ['财务规划', 0.6]] },
  { text: '我经常能发现不同事情之间的规律和联系', category: 'cognitive', skills: [['模式识别', 0.6], ['抽象归纳', 0.6]] },
  { text: '看了几个案例，我就能总结出一套可复用的方法', category: 'cognitive', skills: [['模式识别', 1.0]] },
  { text: '在不同行业和领域之间，我总能找到相似的运作模式', category: 'cognitive', skills: [['模式识别', 1.0]] },

  // 技术工具 (25-48)
  { text: '学写代码或搭建网站，对我来说不算难题', category: 'tech', skills: [['编程开发', 1.0]] },
  { text: '遇到重复性工作，我第一反应是"能不能写个脚本自动化"', category: 'tech', skills: [['编程开发', 0.7], ['自动化工具', 0.5]] },
  { text: '和技术同学沟通需求时，我能理解他们说的技术限制', category: 'tech', skills: [['编程开发', 0.6], ['沟通表达', 0.6]] },
  { text: '用 Excel 或工具处理数据，我觉得挺有意思', category: 'tech', skills: [['数据分析', 1.0]] },
  { text: '做决策前，我喜欢先看看数据怎么说', category: 'tech', skills: [['数据分析', 1.0]] },
  { text: '能从一堆报表和数据里找出业务异常点', category: 'tech', skills: [['数据分析', 0.6], ['模式识别', 0.6]] },
  { text: '看到一个 App，我总会想"哪里可以做得更好"', category: 'tech', skills: [['产品设计', 0.6], ['UI/UX设计', 0.6]] },
  { text: '朋友描述一个需求，我能快速在脑子里勾画出一个产品方案', category: 'tech', skills: [['产品设计', 1.0]] },
  { text: '使用一个新工具，我会留意它的交互设计好在哪、差在哪', category: 'tech', skills: [['产品设计', 0.6], ['UI/UX设计', 0.6]] },
  { text: '同时推进多个任务，我能保持有序不乱', category: 'tech', skills: [['项目管理', 0.6], ['多任务处理', 0.6]] },
  { text: '团队里有人进度落后，我通常能及时发现并协调', category: 'tech', skills: [['项目管理', 0.6], ['团队协作', 0.6]] },
  { text: '把一个混乱的项目理出清晰的时间线，很有成就感', category: 'tech', skills: [['项目管理', 1.0]] },
  { text: '我喜欢研究一个系统是怎么运作的', category: 'tech', skills: [['运营管理', 0.6], ['系统思维', 0.6]] },
  { text: '接手一个已有业务，我会先摸清它的运转逻辑再动手改', category: 'tech', skills: [['运营管理', 1.0]] },
  { text: '关注长期效率提升，而不是每次都临时救火', category: 'tech', skills: [['运营管理', 0.6], ['战略规划', 0.6]] },
  { text: '排版和配色让我感到享受，而不是烦躁', category: 'tech', skills: [['UI/UX设计', 1.0]] },
  { text: '做一个表单或页面，我会反复琢磨怎么让用户少点一步', category: 'tech', skills: [['UI/UX设计', 0.6], ['产品设计', 0.6]] },
  { text: '看到一个设计糟糕的界面，我有冲动想重新排布一下', category: 'tech', skills: [['UI/UX设计', 0.6], ['视觉设计', 0.6]] },
  { text: '我喜欢捣鼓各种软件工具，找到提高效率的方法', category: 'tech', skills: [['自动化工具', 1.0]] },
  { text: '手机和电脑上总有一些小众效率工具，朋友会问我要推荐', category: 'tech', skills: [['自动化工具', 1.0]] },
  { text: '重复做了三次同一件事，我就会想找个自动化方案', category: 'tech', skills: [['自动化工具', 0.6], ['编程开发', 0.6]] },
  { text: '写说明文档或教程，别人说很容易看懂', category: 'tech', skills: [['技术写作', 0.6], ['教学辅导', 0.6]] },
  { text: '把一个复杂的技术概念解释给外行听，我乐在其中', category: 'tech', skills: [['技术写作', 1.0]] },
  { text: '整理知识库或 wiki，我会主动维护让它保持更新', category: 'tech', skills: [['技术写作', 0.6], ['资料整理', 0.6]] },

  // 人际协作 (49-72)
  { text: '在会议上，我经常能推动大家达成共识', category: 'people', skills: [['沟通表达', 0.6], ['谈判说服', 0.6]] },
  { text: '和别人有不同意见时，我能表达清楚但不会让对方难堪', category: 'people', skills: [['沟通表达', 1.0]] },
  { text: '即使对方情绪激动，我也能保持冷静，把对话拉回正轨', category: 'people', skills: [['沟通表达', 0.6], ['危机应对', 0.6]] },
  { text: '团队里的人遇到问题，经常来找我商量', category: 'people', skills: [['团队协作', 0.6], ['领导管理', 0.6]] },
  { text: '我能感知到团队里微妙的气氛变化', category: 'people', skills: [['团队协作', 0.6], ['领导管理', 0.6]] },
  { text: '小组分工时，我清楚谁适合做什么，能合理分配任务', category: 'people', skills: [['团队协作', 0.6], ['项目管理', 0.6]] },
  { text: '带一个团队做事，我更关注每个人的成长而不仅仅是结果', category: 'people', skills: [['领导管理', 1.0]] },
  { text: '下属犯了错，我会先了解原因再决定怎么处理', category: 'people', skills: [['领导管理', 1.0]] },
  { text: '大家意见不统一时，我能做出决断并让大家接受', category: 'people', skills: [['领导管理', 0.6], ['谈判说服', 0.6]] },
  { text: '教别人学会一个东西，让我很有满足感', category: 'people', skills: [['教学辅导', 1.0]] },
  { text: '向非专业人士解释技术问题，我可以用他们听得懂的方式', category: 'people', skills: [['教学辅导', 0.6], ['沟通表达', 0.6]] },
  { text: '带新人的时候，我知道什么时候该放手让他自己试', category: 'people', skills: [['教学辅导', 0.6], ['领导管理', 0.6]] },
  { text: '说服别人接受我的观点，通常不太费劲', category: 'people', skills: [['谈判说服', 0.6], ['沟通表达', 0.6]] },
  { text: '讨价还价或者谈条件，我不会轻易让步', category: 'people', skills: [['谈判说服', 1.0]] },
  { text: '推销一个想法时，我会先站在对方角度想他会关心什么', category: 'people', skills: [['谈判说服', 0.6], ['沟通表达', 0.6]] },
  { text: '和陌生人聊天，我一般不会觉得尴尬', category: 'people', skills: [['客户服务', 0.6], ['沟通表达', 0.6]] },
  { text: '客户带着怒气来，我一般能让对方平静下来', category: 'people', skills: [['客户服务', 0.6], ['危机应对', 0.6]] },
  { text: '即使不是我的错，我也愿意先帮对方把问题解决了', category: 'people', skills: [['客户服务', 1.0]] },
  { text: '我能在不同部门之间协调资源，推动事情落地', category: 'people', skills: [['跨部门协调', 1.0]] },
  { text: '两个团队各说各话时，我能找到双方利益的交集', category: 'people', skills: [['跨部门协调', 0.6], ['谈判说服', 0.6]] },
  { text: '推动一个需要多方配合的事情时，我知道该找谁、怎么说', category: 'people', skills: [['跨部门协调', 0.6], ['沟通表达', 0.6]] },
  { text: '站在台上面对一群人讲话，我基本不会紧张', category: 'people', skills: [['公开演讲', 1.0]] },
  { text: '让我即兴做一个 3 分钟的发言，不会让我慌张', category: 'people', skills: [['公开演讲', 1.0]] },
  { text: '做 PPT 汇报时，我会考虑听众想听什么，而不是我想讲什么', category: 'people', skills: [['公开演讲', 0.6], ['沟通表达', 0.6]] },

  // 创意表达 (73-96)
  { text: '看到好看的画面或设计，我会琢磨它怎么做到的', category: 'creative', skills: [['视觉设计', 1.0]] },
  { text: '做一份海报或宣传图，我对字体和颜色有自己的审美', category: 'creative', skills: [['视觉设计', 1.0]] },
  { text: '朋友做东西需要配色建议，经常会来问我', category: 'creative', skills: [['视觉设计', 0.6], ['UI/UX设计', 0.6]] },
  { text: '我脑子里经常冒出各种新点子', category: 'creative', skills: [['内容创作', 0.6], ['创意写作', 0.6]] },
  { text: '经营自己的公众号、短视频或博客，我很享受', category: 'creative', skills: [['内容创作', 1.0]] },
  { text: '看到热点事件，我能想到独特的角度来解读', category: 'creative', skills: [['内容创作', 0.6], ['品牌传播', 0.6]] },
  { text: '用图片或视频来表达想法，比写文字更让我顺手', category: 'creative', skills: [['视频制作', 0.6], ['视觉设计', 0.6]] },
  { text: '剪一个视频，我会在意节奏、转场和配乐', category: 'creative', skills: [['视频制作', 1.0]] },
  { text: '看到一条好视频，我会拆解它的剪辑手法', category: 'creative', skills: [['视频制作', 1.0]] },
  { text: '听一首歌，我会注意到编曲里的细节', category: 'creative', skills: [['音乐鉴赏', 1.0]] },
  { text: '我的歌单分类很细致，不同心情听不同的音乐', category: 'creative', skills: [['音乐鉴赏', 1.0]] },
  { text: '朋友让我推荐音乐，我能根据他的口味给出建议', category: 'creative', skills: [['音乐鉴赏', 1.0]] },
  { text: '拍出的照片，朋友经常说很好看', category: 'creative', skills: [['摄影摄像', 1.0]] },
  { text: '旅行时我习惯用镜头捕捉瞬间，而不只是打卡', category: 'creative', skills: [['摄影摄像', 1.0]] },
  { text: '看到一个场景，我脑子里会自动想"这个角度拍最好"', category: 'creative', skills: [['摄影摄像', 1.0]] },
  { text: '我能讲一个故事，让人听得很入迷', category: 'creative', skills: [['故事叙述', 1.0]] },
  { text: '写朋友圈或微博，我经常能让很多人互动', category: 'creative', skills: [['故事叙述', 0.6], ['内容创作', 0.6]] },
  { text: '描述一件普通的事情，我能找到有趣的切入点', category: 'creative', skills: [['故事叙述', 0.6], ['创意写作', 0.6]] },
  { text: '策划一次活动或聚会，我从头到尾都能搞定', category: 'creative', skills: [['活动策划', 1.0]] },
  { text: '朋友聚会，我往往是那个张罗和组织的人', category: 'creative', skills: [['活动策划', 1.0]] },
  { text: '做活动方案时，我会考虑到每一个环节的体验', category: 'creative', skills: [['活动策划', 0.6], ['项目管理', 0.6]] },
  { text: '我能为一个品牌想出一个让人记住的口号', category: 'creative', skills: [['品牌传播', 1.0]] },
  { text: '做 PPT 时，我更习惯用图和故事而不是大段文字', category: 'creative', skills: [['品牌传播', 0.6], ['内容创作', 0.6]] },
  { text: '我关注品牌背后传递的价值观，而不只是产品功能', category: 'creative', skills: [['品牌传播', 1.0]] },

  // 执行行动 (97-120)
  { text: '我很少拖延，到了时间就会开始做事', category: 'exec', skills: [['时间管理', 1.0]] },
  { text: '每天开始工作前，我心里有一个大概的优先级清单', category: 'exec', skills: [['时间管理', 1.0]] },
  { text: '别人问我"你有空吗"，我能准确判断自己有没有时间', category: 'exec', skills: [['时间管理', 1.0]] },
  { text: '别人觉得繁琐的细节工作，我能耐心做到位', category: 'exec', skills: [['精细化执行', 1.0]] },
  { text: '提交一份文档前，我会反复检查格式和错别字', category: 'exec', skills: [['精细化执行', 1.0]] },
  { text: '做一个东西，我对"差不多"和"到位了"的区别很敏感', category: 'exec', skills: [['精细化执行', 1.0]] },
  { text: '发生突发事件时，我是能稳住局面的那个人', category: 'exec', skills: [['危机应对', 1.0]] },
  { text: '项目突然出了大问题，我第一反应是"怎么补救"而不是"谁的锅"', category: 'exec', skills: [['危机应对', 1.0]] },
  { text: '面对压力和紧迫的截止日期，我反而更专注', category: 'exec', skills: [['危机应对', 1.0]] },
  { text: '手里同时有好几件事，我能分得清轻重缓急', category: 'exec', skills: [['多任务处理', 0.6], ['时间管理', 0.6]] },
  { text: '有人临时打断我的工作，我能快速切换再回到原来的状态', category: 'exec', skills: [['多任务处理', 1.0]] },
  { text: '面对一堆待办事项，我不会焦虑，而是逐个解决', category: 'exec', skills: [['多任务处理', 1.0]] },
  { text: '我的文件、笔记和资料总是井井有条', category: 'exec', skills: [['资料整理', 1.0]] },
  { text: '找一个半年前的文件，我能在 30 秒内定位到', category: 'exec', skills: [['资料整理', 1.0]] },
  { text: '接手别人留下的混乱资料，我愿意花时间重新整理', category: 'exec', skills: [['资料整理', 0.6], ['精细化执行', 0.6]] },
  { text: '卖东西或推销产品，对我来说不是难事', category: 'exec', skills: [['销售推广', 1.0]] },
  { text: '向别人推荐一部电影或一家餐厅，对方通常会去', category: 'exec', skills: [['销售推广', 1.0]] },
  { text: '我能敏锐地发现对方的需求，然后自然地介绍合适的方案', category: 'exec', skills: [['销售推广', 0.6], ['客户服务', 0.6]] },
  { text: '我对自己的收入和支出很清楚，会做规划', category: 'exec', skills: [['财务规划', 1.0]] },
  { text: '做预算时，我会给意外情况留出缓冲', category: 'exec', skills: [['财务规划', 1.0]] },
  { text: '朋友向我请教理财问题，我能给出务实建议', category: 'exec', skills: [['财务规划', 0.6], ['教学辅导', 0.6]] },
  { text: '喜欢做事前把从头到尾想清楚再开始', category: 'exec', skills: [['战略规划', 1.0]] },
  { text: '做年度计划时，我会考虑未来两三年的方向', category: 'exec', skills: [['战略规划', 1.0]] },
  { text: '不只关注眼前的任务，我习惯想"这件事半年后回头看会怎样"', category: 'exec', skills: [['战略规划', 1.0]] },
];

// Generate statements and mappings
for (let i = 0; i < stDefs.length; i++) {
  const def = stDefs[i];
  const stId = uuidv4();
  stTable.push({
    id: stId,
    category_id: catIds[def.category],
    text: def.text,
    sort_order: i + 1,
    is_active: true,
  });

  // Create statement-skill mappings
  for (const [skillName, weight] of def.skills) {
    ssmTable.push({
      id: uuidv4(),
      statement_id: stId,
      skill_id: skillIds[skillName],
      weight,
    });
  }
}

// =============== SAVE ===============
console.log('Seeding GrowthPath data...\n');
saveAll();
console.log(`\nDone! Data saved to ${DATA_DIR}/`);
console.log(`  Categories: ${t('skill_categories').length}`);
console.log(`  Skills: ${t('skills').length}`);
console.log(`  Careers: ${t('career_paths').length}`);
console.log(`  Career Mappings: ${t('career_skill_mapping').length}`);
console.log(`  Statements: ${t('behavioral_statements').length}`);
console.log(`  Statement Mappings: ${t('statement_skill_mapping').length}`);

async function invalidateCatalogCache() {
  try {
    const { invalidateSkillCatalogCache } = await import('../src/utils/cache.js');
    const { closeRedis } = await import('../src/config/redis.js');
    const removed = await invalidateSkillCatalogCache();
    console.log(`  Skill catalog cache keys removed: ${removed}`);
    await closeRedis();
  } catch (err: any) {
    console.log(`  Skill catalog cache invalidate skipped: ${err?.message || err}`);
  }
}

void invalidateCatalogCache();
