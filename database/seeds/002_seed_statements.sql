-- ============================================
-- GrowthPath Seed Data: Behavioral Statements
-- 120 statements × 5 categories × 40 skills
-- Run AFTER 001_seed_skills.sql
-- ============================================

SET @cat_cognitive = (SELECT id FROM skill_categories WHERE name='认知思维');
SET @cat_tech       = (SELECT id FROM skill_categories WHERE name='技术工具');
SET @cat_people     = (SELECT id FROM skill_categories WHERE name='人际协作');
SET @cat_creative   = (SELECT id FROM skill_categories WHERE name='创意表达');
SET @cat_exec       = (SELECT id FROM skill_categories WHERE name='执行行动');

-- Skill references
SET @s_logic       = (SELECT id FROM skills WHERE name='逻辑分析');
SET @s_writing     = (SELECT id FROM skills WHERE name='创意写作');
SET @s_system      = (SELECT id FROM skills WHERE name='系统思维');
SET @s_critical    = (SELECT id FROM skills WHERE name='批判思维');
SET @s_abstract    = (SELECT id FROM skills WHERE name='抽象归纳');
SET @s_learn       = (SELECT id FROM skills WHERE name='快速学习');
SET @s_math        = (SELECT id FROM skills WHERE name='数学推理');
SET @s_pattern     = (SELECT id FROM skills WHERE name='模式识别');
SET @s_code        = (SELECT id FROM skills WHERE name='编程开发');
SET @s_data        = (SELECT id FROM skills WHERE name='数据分析');
SET @s_product     = (SELECT id FROM skills WHERE name='产品设计');
SET @s_project     = (SELECT id FROM skills WHERE name='项目管理');
SET @s_ops         = (SELECT id FROM skills WHERE name='运营管理');
SET @s_ui          = (SELECT id FROM skills WHERE name='UI/UX设计');
SET @s_automation  = (SELECT id FROM skills WHERE name='自动化工具');
SET @s_techwrite   = (SELECT id FROM skills WHERE name='技术写作');
SET @s_comm        = (SELECT id FROM skills WHERE name='沟通表达');
SET @s_team        = (SELECT id FROM skills WHERE name='团队协作');
SET @s_lead        = (SELECT id FROM skills WHERE name='领导管理');
SET @s_teach       = (SELECT id FROM skills WHERE name='教学辅导');
SET @s_negotiate   = (SELECT id FROM skills WHERE name='谈判说服');
SET @s_service     = (SELECT id FROM skills WHERE name='客户服务');
SET @s_cross       = (SELECT id FROM skills WHERE name='跨部门协调');
SET @s_speech      = (SELECT id FROM skills WHERE name='公开演讲');
SET @s_visual      = (SELECT id FROM skills WHERE name='视觉设计');
SET @s_content     = (SELECT id FROM skills WHERE name='内容创作');
SET @s_video       = (SELECT id FROM skills WHERE name='视频制作');
SET @s_music       = (SELECT id FROM skills WHERE name='音乐鉴赏');
SET @s_photo       = (SELECT id FROM skills WHERE name='摄影摄像');
SET @s_story       = (SELECT id FROM skills WHERE name='故事叙述');
SET @s_event       = (SELECT id FROM skills WHERE name='活动策划');
SET @s_brand       = (SELECT id FROM skills WHERE name='品牌传播');
SET @s_time        = (SELECT id FROM skills WHERE name='时间管理');
SET @s_detail      = (SELECT id FROM skills WHERE name='精细化执行');
SET @s_crisis      = (SELECT id FROM skills WHERE name='危机应对');
SET @s_multitask   = (SELECT id FROM skills WHERE name='多任务处理');
SET @s_organize    = (SELECT id FROM skills WHERE name='资料整理');
SET @s_sales       = (SELECT id FROM skills WHERE name='销售推广');
SET @s_finance     = (SELECT id FROM skills WHERE name='财务规划');
SET @s_strategy    = (SELECT id FROM skills WHERE name='战略规划');

-- ============================================
-- 认知思维 (24 statements, sort_order 1-24)
-- ============================================
INSERT INTO behavioral_statements (id, category_id, text, sort_order) VALUES
(UUID(), @cat_cognitive, '别人觉得混乱的争论，我能理出谁在说什么、分歧点在哪', 1),
(UUID(), @cat_cognitive, '看一篇长文章，我能快速抓住核心论点和论证逻辑', 2),
(UUID(), @cat_cognitive, '别人觉得复杂的问题，我三言两语就能讲清楚', 3),
(UUID(), @cat_cognitive, '写工作总结或周报，我不需要憋很久就能流畅写出来', 4),
(UUID(), @cat_cognitive, '朋友让我帮忙改一段文字，我总能让它更流畅', 5),
(UUID(), @cat_cognitive, '我有时会随手记录脑海里的想法，不知不觉就写了很长', 6),
(UUID(), @cat_cognitive, '我习惯把事情拆解成小步骤，一步步完成', 7),
(UUID(), @cat_cognitive, '面对一个新领域，我喜欢先画一个整体框架再深入细节', 8),
(UUID(), @cat_cognitive, '做项目规划时，我会考虑各个部分之间的相互影响', 9),
(UUID(), @cat_cognitive, '做决策时，我会列出利弊清单来辅助判断', 10),
(UUID(), @cat_cognitive, '看到一条新闻或观点，我会下意识去想"来源可靠吗？"', 11),
(UUID(), @cat_cognitive, '别人都说好的方案，我往往能看出潜在的风险点', 12),
(UUID(), @cat_cognitive, '我能把零散的信息整合成一个完整的框架', 13),
(UUID(), @cat_cognitive, '听完一场讲座，我能用几句话概括核心要点', 14),
(UUID(), @cat_cognitive, '和不同背景的人交流时，我能找到大家观点的共同点', 15),
(UUID(), @cat_cognitive, '学新东西时，我比大多数人上手更快', 16),
(UUID(), @cat_cognitive, '接触一个从未用过的软件，我不看教程也能摸索个七七八八', 17),
(UUID(), @cat_cognitive, '需要临时准备一个不熟悉的主题分享，我能快速搞定', 18),
(UUID(), @cat_cognitive, '我对数字和图表有天然的亲近感', 19),
(UUID(), @cat_cognitive, '心算或者估算，我通常比身边的人更快', 20),
(UUID(), @cat_cognitive, '分析投资回报或性价比时，我习惯用数据说话', 21),
(UUID(), @cat_cognitive, '我经常能发现不同事情之间的规律和联系', 22),
(UUID(), @cat_cognitive, '看了几个案例，我就能总结出一套可复用的方法', 23),
(UUID(), @cat_cognitive, '在不同行业和领域之间，我总能找到相似的运作模式', 24);

-- Statement IDs via text lookup
SET @st_cog_1  = (SELECT id FROM behavioral_statements WHERE text='别人觉得混乱的争论，我能理出谁在说什么、分歧点在哪' LIMIT 1);
SET @st_cog_2  = (SELECT id FROM behavioral_statements WHERE text='看一篇长文章，我能快速抓住核心论点和论证逻辑' LIMIT 1);
SET @st_cog_3  = (SELECT id FROM behavioral_statements WHERE text='别人觉得复杂的问题，我三言两语就能讲清楚' LIMIT 1);
SET @st_cog_4  = (SELECT id FROM behavioral_statements WHERE text='写工作总结或周报，我不需要憋很久就能流畅写出来' LIMIT 1);
SET @st_cog_5  = (SELECT id FROM behavioral_statements WHERE text='朋友让我帮忙改一段文字，我总能让它更流畅' LIMIT 1);
SET @st_cog_6  = (SELECT id FROM behavioral_statements WHERE text='我有时会随手记录脑海里的想法，不知不觉就写了很长' LIMIT 1);
SET @st_cog_7  = (SELECT id FROM behavioral_statements WHERE text='我习惯把事情拆解成小步骤，一步步完成' LIMIT 1);
SET @st_cog_8  = (SELECT id FROM behavioral_statements WHERE text='面对一个新领域，我喜欢先画一个整体框架再深入细节' LIMIT 1);
SET @st_cog_9  = (SELECT id FROM behavioral_statements WHERE text='做项目规划时，我会考虑各个部分之间的相互影响' LIMIT 1);
SET @st_cog_10 = (SELECT id FROM behavioral_statements WHERE text='做决策时，我会列出利弊清单来辅助判断' LIMIT 1);
SET @st_cog_11 = (SELECT id FROM behavioral_statements WHERE text='看到一条新闻或观点，我会下意识去想"来源可靠吗？"' LIMIT 1);
SET @st_cog_12 = (SELECT id FROM behavioral_statements WHERE text='别人都说好的方案，我往往能看出潜在的风险点' LIMIT 1);
SET @st_cog_13 = (SELECT id FROM behavioral_statements WHERE text='我能把零散的信息整合成一个完整的框架' LIMIT 1);
SET @st_cog_14 = (SELECT id FROM behavioral_statements WHERE text='听完一场讲座，我能用几句话概括核心要点' LIMIT 1);
SET @st_cog_15 = (SELECT id FROM behavioral_statements WHERE text='和不同背景的人交流时，我能找到大家观点的共同点' LIMIT 1);
SET @st_cog_16 = (SELECT id FROM behavioral_statements WHERE text='学新东西时，我比大多数人上手更快' LIMIT 1);
SET @st_cog_17 = (SELECT id FROM behavioral_statements WHERE text='接触一个从未用过的软件，我不看教程也能摸索个七七八八' LIMIT 1);
SET @st_cog_18 = (SELECT id FROM behavioral_statements WHERE text='需要临时准备一个不熟悉的主题分享，我能快速搞定' LIMIT 1);
SET @st_cog_19 = (SELECT id FROM behavioral_statements WHERE text='我对数字和图表有天然的亲近感' LIMIT 1);
SET @st_cog_20 = (SELECT id FROM behavioral_statements WHERE text='心算或者估算，我通常比身边的人更快' LIMIT 1);
SET @st_cog_21 = (SELECT id FROM behavioral_statements WHERE text='分析投资回报或性价比时，我习惯用数据说话' LIMIT 1);
SET @st_cog_22 = (SELECT id FROM behavioral_statements WHERE text='我经常能发现不同事情之间的规律和联系' LIMIT 1);
SET @st_cog_23 = (SELECT id FROM behavioral_statements WHERE text='看了几个案例，我就能总结出一套可复用的方法' LIMIT 1);
SET @st_cog_24 = (SELECT id FROM behavioral_statements WHERE text='在不同行业和领域之间，我总能找到相似的运作模式' LIMIT 1);

-- 认知思维 mappings
INSERT INTO statement_skill_mapping (id, statement_id, skill_id, weight) VALUES
(UUID(), @st_cog_1,  @s_logic,    1.00),
(UUID(), @st_cog_2,  @s_logic,    1.00),
(UUID(), @st_cog_3,  @s_logic,    0.60), (UUID(), @st_cog_3,  @s_comm,    0.60),
(UUID(), @st_cog_4,  @s_writing,  1.00),
(UUID(), @st_cog_5,  @s_writing,  1.00),
(UUID(), @st_cog_6,  @s_writing,  0.60), (UUID(), @st_cog_6,  @s_content, 0.60),
(UUID(), @st_cog_7,  @s_system,   1.00),
(UUID(), @st_cog_8,  @s_system,   1.00),
(UUID(), @st_cog_9,  @s_system,   0.70), (UUID(), @st_cog_9,  @s_project, 0.50),
(UUID(), @st_cog_10, @s_critical, 1.00),
(UUID(), @st_cog_11, @s_critical, 1.00),
(UUID(), @st_cog_12, @s_critical, 1.00),
(UUID(), @st_cog_13, @s_abstract, 0.60), (UUID(), @st_cog_13, @s_system,  0.60),
(UUID(), @st_cog_14, @s_abstract, 1.00),
(UUID(), @st_cog_15, @s_abstract, 0.60), (UUID(), @st_cog_15, @s_comm,    0.60),
(UUID(), @st_cog_16, @s_learn,    1.00),
(UUID(), @st_cog_17, @s_learn,    1.00),
(UUID(), @st_cog_18, @s_learn,    0.60), (UUID(), @st_cog_18, @s_speech,  0.60),
(UUID(), @st_cog_19, @s_math,     0.60), (UUID(), @st_cog_19, @s_data,    0.60),
(UUID(), @st_cog_20, @s_math,     1.00),
(UUID(), @st_cog_21, @s_math,     0.60), (UUID(), @st_cog_21, @s_finance, 0.60),
(UUID(), @st_cog_22, @s_pattern,  0.60), (UUID(), @st_cog_22, @s_abstract,0.60),
(UUID(), @st_cog_23, @s_pattern,  1.00),
(UUID(), @st_cog_24, @s_pattern,  1.00);

-- ============================================
-- 技术工具 (24 statements, sort_order 25-48)
-- ============================================
INSERT INTO behavioral_statements (id, category_id, text, sort_order) VALUES
(UUID(), @cat_tech, '学写代码或搭建网站，对我来说不算难题', 25),
(UUID(), @cat_tech, '遇到重复性工作，我第一反应是"能不能写个脚本自动化"', 26),
(UUID(), @cat_tech, '和技术同学沟通需求时，我能理解他们说的技术限制', 27),
(UUID(), @cat_tech, '用 Excel 或工具处理数据，我觉得挺有意思', 28),
(UUID(), @cat_tech, '做决策前，我喜欢先看看数据怎么说', 29),
(UUID(), @cat_tech, '能从一堆报表和数据里找出业务异常点', 30),
(UUID(), @cat_tech, '看到一个 App，我总会想"哪里可以做得更好"', 31),
(UUID(), @cat_tech, '朋友描述一个需求，我能快速在脑子里勾画出一个产品方案', 32),
(UUID(), @cat_tech, '使用一个新工具，我会留意它的交互设计好在哪、差在哪', 33),
(UUID(), @cat_tech, '同时推进多个任务，我能保持有序不乱', 34),
(UUID(), @cat_tech, '团队里有人进度落后，我通常能及时发现并协调', 35),
(UUID(), @cat_tech, '把一个混乱的项目理出清晰的时间线，很有成就感', 36),
(UUID(), @cat_tech, '我喜欢研究一个系统是怎么运作的', 37),
(UUID(), @cat_tech, '接手一个已有业务，我会先摸清它的运转逻辑再动手改', 38),
(UUID(), @cat_tech, '关注长期效率提升，而不是每次都临时救火', 39),
(UUID(), @cat_tech, '排版和配色让我感到享受，而不是烦躁', 40),
(UUID(), @cat_tech, '做一个表单或页面，我会反复琢磨怎么让用户少点一步', 41),
(UUID(), @cat_tech, '看到一个设计糟糕的界面，我有冲动想重新排布一下', 42),
(UUID(), @cat_tech, '我喜欢捣鼓各种软件工具，找到提高效率的方法', 43),
(UUID(), @cat_tech, '手机和电脑上总有一些小众效率工具，朋友会问我要推荐', 44),
(UUID(), @cat_tech, '重复做了三次同一件事，我就会想找个自动化方案', 45),
(UUID(), @cat_tech, '写说明文档或教程，别人说很容易看懂', 46),
(UUID(), @cat_tech, '把一个复杂的技术概念解释给外行听，我乐在其中', 47),
(UUID(), @cat_tech, '整理知识库或 wiki，我会主动维护让它保持更新', 48);

SET @st_tech_1  = (SELECT id FROM behavioral_statements WHERE text='学写代码或搭建网站，对我来说不算难题' LIMIT 1);
SET @st_tech_2  = (SELECT id FROM behavioral_statements WHERE text='遇到重复性工作，我第一反应是"能不能写个脚本自动化"' LIMIT 1);
SET @st_tech_3  = (SELECT id FROM behavioral_statements WHERE text='和技术同学沟通需求时，我能理解他们说的技术限制' LIMIT 1);
SET @st_tech_4  = (SELECT id FROM behavioral_statements WHERE text='用 Excel 或工具处理数据，我觉得挺有意思' LIMIT 1);
SET @st_tech_5  = (SELECT id FROM behavioral_statements WHERE text='做决策前，我喜欢先看看数据怎么说' LIMIT 1);
SET @st_tech_6  = (SELECT id FROM behavioral_statements WHERE text='能从一堆报表和数据里找出业务异常点' LIMIT 1);
SET @st_tech_7  = (SELECT id FROM behavioral_statements WHERE text='看到一个 App，我总会想"哪里可以做得更好"' LIMIT 1);
SET @st_tech_8  = (SELECT id FROM behavioral_statements WHERE text='朋友描述一个需求，我能快速在脑子里勾画出一个产品方案' LIMIT 1);
SET @st_tech_9  = (SELECT id FROM behavioral_statements WHERE text='使用一个新工具，我会留意它的交互设计好在哪、差在哪' LIMIT 1);
SET @st_tech_10 = (SELECT id FROM behavioral_statements WHERE text='同时推进多个任务，我能保持有序不乱' LIMIT 1);
SET @st_tech_11 = (SELECT id FROM behavioral_statements WHERE text='团队里有人进度落后，我通常能及时发现并协调' LIMIT 1);
SET @st_tech_12 = (SELECT id FROM behavioral_statements WHERE text='把一个混乱的项目理出清晰的时间线，很有成就感' LIMIT 1);
SET @st_tech_13 = (SELECT id FROM behavioral_statements WHERE text='我喜欢研究一个系统是怎么运作的' LIMIT 1);
SET @st_tech_14 = (SELECT id FROM behavioral_statements WHERE text='接手一个已有业务，我会先摸清它的运转逻辑再动手改' LIMIT 1);
SET @st_tech_15 = (SELECT id FROM behavioral_statements WHERE text='关注长期效率提升，而不是每次都临时救火' LIMIT 1);
SET @st_tech_16 = (SELECT id FROM behavioral_statements WHERE text='排版和配色让我感到享受，而不是烦躁' LIMIT 1);
SET @st_tech_17 = (SELECT id FROM behavioral_statements WHERE text='做一个表单或页面，我会反复琢磨怎么让用户少点一步' LIMIT 1);
SET @st_tech_18 = (SELECT id FROM behavioral_statements WHERE text='看到一个设计糟糕的界面，我有冲动想重新排布一下' LIMIT 1);
SET @st_tech_19 = (SELECT id FROM behavioral_statements WHERE text='我喜欢捣鼓各种软件工具，找到提高效率的方法' LIMIT 1);
SET @st_tech_20 = (SELECT id FROM behavioral_statements WHERE text='手机和电脑上总有一些小众效率工具，朋友会问我要推荐' LIMIT 1);
SET @st_tech_21 = (SELECT id FROM behavioral_statements WHERE text='重复做了三次同一件事，我就会想找个自动化方案' LIMIT 1);
SET @st_tech_22 = (SELECT id FROM behavioral_statements WHERE text='写说明文档或教程，别人说很容易看懂' LIMIT 1);
SET @st_tech_23 = (SELECT id FROM behavioral_statements WHERE text='把一个复杂的技术概念解释给外行听，我乐在其中' LIMIT 1);
SET @st_tech_24 = (SELECT id FROM behavioral_statements WHERE text='整理知识库或 wiki，我会主动维护让它保持更新' LIMIT 1);

INSERT INTO statement_skill_mapping (id, statement_id, skill_id, weight) VALUES
(UUID(), @st_tech_1,  @s_code,      1.00),
(UUID(), @st_tech_2,  @s_code,      0.70), (UUID(), @st_tech_2,  @s_automation,0.50),
(UUID(), @st_tech_3,  @s_code,      0.60), (UUID(), @st_tech_3,  @s_comm,      0.60),
(UUID(), @st_tech_4,  @s_data,      1.00),
(UUID(), @st_tech_5,  @s_data,      1.00),
(UUID(), @st_tech_6,  @s_data,      0.60), (UUID(), @st_tech_6,  @s_pattern,   0.60),
(UUID(), @st_tech_7,  @s_product,   0.60), (UUID(), @st_tech_7,  @s_ui,        0.60),
(UUID(), @st_tech_8,  @s_product,   1.00),
(UUID(), @st_tech_9,  @s_product,   0.60), (UUID(), @st_tech_9,  @s_ui,        0.60),
(UUID(), @st_tech_10, @s_project,   0.60), (UUID(), @st_tech_10, @s_multitask, 0.60),
(UUID(), @st_tech_11, @s_project,   0.60), (UUID(), @st_tech_11, @s_team,      0.60),
(UUID(), @st_tech_12, @s_project,   1.00),
(UUID(), @st_tech_13, @s_ops,       0.60), (UUID(), @st_tech_13, @s_system,    0.60),
(UUID(), @st_tech_14, @s_ops,       1.00),
(UUID(), @st_tech_15, @s_ops,       0.60), (UUID(), @st_tech_15, @s_strategy,  0.60),
(UUID(), @st_tech_16, @s_ui,        1.00),
(UUID(), @st_tech_17, @s_ui,        0.60), (UUID(), @st_tech_17, @s_product,   0.60),
(UUID(), @st_tech_18, @s_ui,        0.60), (UUID(), @st_tech_18, @s_visual,    0.60),
(UUID(), @st_tech_19, @s_automation,1.00),
(UUID(), @st_tech_20, @s_automation,1.00),
(UUID(), @st_tech_21, @s_automation,0.60), (UUID(), @st_tech_21, @s_code,      0.60),
(UUID(), @st_tech_22, @s_techwrite, 0.60), (UUID(), @st_tech_22, @s_teach,     0.60),
(UUID(), @st_tech_23, @s_techwrite, 1.00),
(UUID(), @st_tech_24, @s_techwrite, 0.60), (UUID(), @st_tech_24, @s_organize,  0.60);

-- ============================================
-- 人际协作 (24 statements, sort_order 49-72)
-- ============================================
INSERT INTO behavioral_statements (id, category_id, text, sort_order) VALUES
(UUID(), @cat_people, '在会议上，我经常能推动大家达成共识', 49),
(UUID(), @cat_people, '和别人有不同意见时，我能表达清楚但不会让对方难堪', 50),
(UUID(), @cat_people, '即使对方情绪激动，我也能保持冷静，把对话拉回正轨', 51),
(UUID(), @cat_people, '团队里的人遇到问题，经常来找我商量', 52),
(UUID(), @cat_people, '我能感知到团队里微妙的气氛变化', 53),
(UUID(), @cat_people, '小组分工时，我清楚谁适合做什么，能合理分配任务', 54),
(UUID(), @cat_people, '带一个团队做事，我更关注每个人的成长而不仅仅是结果', 55),
(UUID(), @cat_people, '下属犯了错，我会先了解原因再决定怎么处理', 56),
(UUID(), @cat_people, '大家意见不统一时，我能做出决断并让大家接受', 57),
(UUID(), @cat_people, '教别人学会一个东西，让我很有满足感', 58),
(UUID(), @cat_people, '向非专业人士解释技术问题，我可以用他们听得懂的方式', 59),
(UUID(), @cat_people, '带新人的时候，我知道什么时候该放手让他自己试', 60),
(UUID(), @cat_people, '说服别人接受我的观点，通常不太费劲', 61),
(UUID(), @cat_people, '讨价还价或者谈条件，我不会轻易让步', 62),
(UUID(), @cat_people, '推销一个想法时，我会先站在对方角度想他会关心什么', 63),
(UUID(), @cat_people, '和陌生人聊天，我一般不会觉得尴尬', 64),
(UUID(), @cat_people, '客户带着怒气来，我一般能让对方平静下来', 65),
(UUID(), @cat_people, '即使不是我的错，我也愿意先帮对方把问题解决了', 66),
(UUID(), @cat_people, '我能在不同部门之间协调资源，推动事情落地', 67),
(UUID(), @cat_people, '两个团队各说各话时，我能找到双方利益的交集', 68),
(UUID(), @cat_people, '推动一个需要多方配合的事情时，我知道该找谁、怎么说', 69),
(UUID(), @cat_people, '站在台上面对一群人讲话，我基本不会紧张', 70),
(UUID(), @cat_people, '让我即兴做一个 3 分钟的发言，不会让我慌张', 71),
(UUID(), @cat_people, '做 PPT 汇报时，我会考虑听众想听什么，而不是我想讲什么', 72);

SET @st_people_1  = (SELECT id FROM behavioral_statements WHERE text='在会议上，我经常能推动大家达成共识' LIMIT 1);
SET @st_people_2  = (SELECT id FROM behavioral_statements WHERE text='和别人有不同意见时，我能表达清楚但不会让对方难堪' LIMIT 1);
SET @st_people_3  = (SELECT id FROM behavioral_statements WHERE text='即使对方情绪激动，我也能保持冷静，把对话拉回正轨' LIMIT 1);
SET @st_people_4  = (SELECT id FROM behavioral_statements WHERE text='团队里的人遇到问题，经常来找我商量' LIMIT 1);
SET @st_people_5  = (SELECT id FROM behavioral_statements WHERE text='我能感知到团队里微妙的气氛变化' LIMIT 1);
SET @st_people_6  = (SELECT id FROM behavioral_statements WHERE text='小组分工时，我清楚谁适合做什么，能合理分配任务' LIMIT 1);
SET @st_people_7  = (SELECT id FROM behavioral_statements WHERE text='带一个团队做事，我更关注每个人的成长而不仅仅是结果' LIMIT 1);
SET @st_people_8  = (SELECT id FROM behavioral_statements WHERE text='下属犯了错，我会先了解原因再决定怎么处理' LIMIT 1);
SET @st_people_9  = (SELECT id FROM behavioral_statements WHERE text='大家意见不统一时，我能做出决断并让大家接受' LIMIT 1);
SET @st_people_10 = (SELECT id FROM behavioral_statements WHERE text='教别人学会一个东西，让我很有满足感' LIMIT 1);
SET @st_people_11 = (SELECT id FROM behavioral_statements WHERE text='向非专业人士解释技术问题，我可以用他们听得懂的方式' LIMIT 1);
SET @st_people_12 = (SELECT id FROM behavioral_statements WHERE text='带新人的时候，我知道什么时候该放手让他自己试' LIMIT 1);
SET @st_people_13 = (SELECT id FROM behavioral_statements WHERE text='说服别人接受我的观点，通常不太费劲' LIMIT 1);
SET @st_people_14 = (SELECT id FROM behavioral_statements WHERE text='讨价还价或者谈条件，我不会轻易让步' LIMIT 1);
SET @st_people_15 = (SELECT id FROM behavioral_statements WHERE text='推销一个想法时，我会先站在对方角度想他会关心什么' LIMIT 1);
SET @st_people_16 = (SELECT id FROM behavioral_statements WHERE text='和陌生人聊天，我一般不会觉得尴尬' LIMIT 1);
SET @st_people_17 = (SELECT id FROM behavioral_statements WHERE text='客户带着怒气来，我一般能让对方平静下来' LIMIT 1);
SET @st_people_18 = (SELECT id FROM behavioral_statements WHERE text='即使不是我的错，我也愿意先帮对方把问题解决了' LIMIT 1);
SET @st_people_19 = (SELECT id FROM behavioral_statements WHERE text='我能在不同部门之间协调资源，推动事情落地' LIMIT 1);
SET @st_people_20 = (SELECT id FROM behavioral_statements WHERE text='两个团队各说各话时，我能找到双方利益的交集' LIMIT 1);
SET @st_people_21 = (SELECT id FROM behavioral_statements WHERE text='推动一个需要多方配合的事情时，我知道该找谁、怎么说' LIMIT 1);
SET @st_people_22 = (SELECT id FROM behavioral_statements WHERE text='站在台上面对一群人讲话，我基本不会紧张' LIMIT 1);
SET @st_people_23 = (SELECT id FROM behavioral_statements WHERE text='让我即兴做一个 3 分钟的发言，不会让我慌张' LIMIT 1);
SET @st_people_24 = (SELECT id FROM behavioral_statements WHERE text='做 PPT 汇报时，我会考虑听众想听什么，而不是我想讲什么' LIMIT 1);

INSERT INTO statement_skill_mapping (id, statement_id, skill_id, weight) VALUES
(UUID(), @st_people_1,  @s_comm,       0.60), (UUID(), @st_people_1,  @s_negotiate, 0.60),
(UUID(), @st_people_2,  @s_comm,       1.00),
(UUID(), @st_people_3,  @s_comm,       0.60), (UUID(), @st_people_3,  @s_crisis,    0.60),
(UUID(), @st_people_4,  @s_team,       0.60), (UUID(), @st_people_4,  @s_lead,      0.60),
(UUID(), @st_people_5,  @s_team,       0.60), (UUID(), @st_people_5,  @s_lead,      0.60),
(UUID(), @st_people_6,  @s_team,       0.60), (UUID(), @st_people_6,  @s_project,   0.60),
(UUID(), @st_people_7,  @s_lead,       1.00),
(UUID(), @st_people_8,  @s_lead,       1.00),
(UUID(), @st_people_9,  @s_lead,       0.60), (UUID(), @st_people_9,  @s_negotiate, 0.60),
(UUID(), @st_people_10, @s_teach,      1.00),
(UUID(), @st_people_11, @s_teach,      0.60), (UUID(), @st_people_11, @s_comm,      0.60),
(UUID(), @st_people_12, @s_teach,      0.60), (UUID(), @st_people_12, @s_lead,      0.60),
(UUID(), @st_people_13, @s_negotiate,  0.60), (UUID(), @st_people_13, @s_comm,      0.60),
(UUID(), @st_people_14, @s_negotiate,  1.00),
(UUID(), @st_people_15, @s_negotiate,  0.60), (UUID(), @st_people_15, @s_comm,      0.60),
(UUID(), @st_people_16, @s_service,    0.60), (UUID(), @st_people_16, @s_comm,      0.60),
(UUID(), @st_people_17, @s_service,    0.60), (UUID(), @st_people_17, @s_crisis,    0.60),
(UUID(), @st_people_18, @s_service,    1.00),
(UUID(), @st_people_19, @s_cross,      1.00),
(UUID(), @st_people_20, @s_cross,      0.60), (UUID(), @st_people_20, @s_negotiate, 0.60),
(UUID(), @st_people_21, @s_cross,      0.60), (UUID(), @st_people_21, @s_comm,      0.60),
(UUID(), @st_people_22, @s_speech,     1.00),
(UUID(), @st_people_23, @s_speech,     1.00),
(UUID(), @st_people_24, @s_speech,     0.60), (UUID(), @st_people_24, @s_comm,      0.60);

-- ============================================
-- 创意表达 (24 statements, sort_order 73-96)
-- ============================================
INSERT INTO behavioral_statements (id, category_id, text, sort_order) VALUES
(UUID(), @cat_creative, '看到好看的画面或设计，我会琢磨它怎么做到的', 73),
(UUID(), @cat_creative, '做一份海报或宣传图，我对字体和颜色有自己的审美', 74),
(UUID(), @cat_creative, '朋友做东西需要配色建议，经常会来问我', 75),
(UUID(), @cat_creative, '我脑子里经常冒出各种新点子', 76),
(UUID(), @cat_creative, '经营自己的公众号、短视频或博客，我很享受', 77),
(UUID(), @cat_creative, '看到热点事件，我能想到独特的角度来解读', 78),
(UUID(), @cat_creative, '用图片或视频来表达想法，比写文字更让我顺手', 79),
(UUID(), @cat_creative, '剪一个视频，我会在意节奏、转场和配乐', 80),
(UUID(), @cat_creative, '看到一条好视频，我会拆解它的剪辑手法', 81),
(UUID(), @cat_creative, '听一首歌，我会注意到编曲里的细节', 82),
(UUID(), @cat_creative, '我的歌单分类很细致，不同心情听不同的音乐', 83),
(UUID(), @cat_creative, '朋友让我推荐音乐，我能根据他的口味给出建议', 84),
(UUID(), @cat_creative, '拍出的照片，朋友经常说很好看', 85),
(UUID(), @cat_creative, '旅行时我习惯用镜头捕捉瞬间，而不只是打卡', 86),
(UUID(), @cat_creative, '看到一个场景，我脑子里会自动想"这个角度拍最好"', 87),
(UUID(), @cat_creative, '我能讲一个故事，让人听得很入迷', 88),
(UUID(), @cat_creative, '写朋友圈或微博，我经常能让很多人互动', 89),
(UUID(), @cat_creative, '描述一件普通的事情，我能找到有趣的切入点', 90),
(UUID(), @cat_creative, '策划一次活动或聚会，我从头到尾都能搞定', 91),
(UUID(), @cat_creative, '朋友聚会，我往往是那个张罗和组织的人', 92),
(UUID(), @cat_creative, '做活动方案时，我会考虑到每一个环节的体验', 93),
(UUID(), @cat_creative, '我能为一个品牌想出一个让人记住的口号', 94),
(UUID(), @cat_creative, '做 PPT 时，我更习惯用图和故事而不是大段文字', 95),
(UUID(), @cat_creative, '我关注品牌背后传递的价值观，而不只是产品功能', 96);

SET @st_creative_1  = (SELECT id FROM behavioral_statements WHERE text='看到好看的画面或设计，我会琢磨它怎么做到的' LIMIT 1);
SET @st_creative_2  = (SELECT id FROM behavioral_statements WHERE text='做一份海报或宣传图，我对字体和颜色有自己的审美' LIMIT 1);
SET @st_creative_3  = (SELECT id FROM behavioral_statements WHERE text='朋友做东西需要配色建议，经常会来问我' LIMIT 1);
SET @st_creative_4  = (SELECT id FROM behavioral_statements WHERE text='我脑子里经常冒出各种新点子' LIMIT 1);
SET @st_creative_5  = (SELECT id FROM behavioral_statements WHERE text='经营自己的公众号、短视频或博客，我很享受' LIMIT 1);
SET @st_creative_6  = (SELECT id FROM behavioral_statements WHERE text='看到热点事件，我能想到独特的角度来解读' LIMIT 1);
SET @st_creative_7  = (SELECT id FROM behavioral_statements WHERE text='用图片或视频来表达想法，比写文字更让我顺手' LIMIT 1);
SET @st_creative_8  = (SELECT id FROM behavioral_statements WHERE text='剪一个视频，我会在意节奏、转场和配乐' LIMIT 1);
SET @st_creative_9  = (SELECT id FROM behavioral_statements WHERE text='看到一条好视频，我会拆解它的剪辑手法' LIMIT 1);
SET @st_creative_10 = (SELECT id FROM behavioral_statements WHERE text='听一首歌，我会注意到编曲里的细节' LIMIT 1);
SET @st_creative_11 = (SELECT id FROM behavioral_statements WHERE text='我的歌单分类很细致，不同心情听不同的音乐' LIMIT 1);
SET @st_creative_12 = (SELECT id FROM behavioral_statements WHERE text='朋友让我推荐音乐，我能根据他的口味给出建议' LIMIT 1);
SET @st_creative_13 = (SELECT id FROM behavioral_statements WHERE text='拍出的照片，朋友经常说很好看' LIMIT 1);
SET @st_creative_14 = (SELECT id FROM behavioral_statements WHERE text='旅行时我习惯用镜头捕捉瞬间，而不只是打卡' LIMIT 1);
SET @st_creative_15 = (SELECT id FROM behavioral_statements WHERE text='看到一个场景，我脑子里会自动想"这个角度拍最好"' LIMIT 1);
SET @st_creative_16 = (SELECT id FROM behavioral_statements WHERE text='我能讲一个故事，让人听得很入迷' LIMIT 1);
SET @st_creative_17 = (SELECT id FROM behavioral_statements WHERE text='写朋友圈或微博，我经常能让很多人互动' LIMIT 1);
SET @st_creative_18 = (SELECT id FROM behavioral_statements WHERE text='描述一件普通的事情，我能找到有趣的切入点' LIMIT 1);
SET @st_creative_19 = (SELECT id FROM behavioral_statements WHERE text='策划一次活动或聚会，我从头到尾都能搞定' LIMIT 1);
SET @st_creative_20 = (SELECT id FROM behavioral_statements WHERE text='朋友聚会，我往往是那个张罗和组织的人' LIMIT 1);
SET @st_creative_21 = (SELECT id FROM behavioral_statements WHERE text='做活动方案时，我会考虑到每一个环节的体验' LIMIT 1);
SET @st_creative_22 = (SELECT id FROM behavioral_statements WHERE text='我能为一个品牌想出一个让人记住的口号' LIMIT 1);
SET @st_creative_23 = (SELECT id FROM behavioral_statements WHERE text='做 PPT 时，我更习惯用图和故事而不是大段文字' LIMIT 1);
SET @st_creative_24 = (SELECT id FROM behavioral_statements WHERE text='我关注品牌背后传递的价值观，而不只是产品功能' LIMIT 1);

INSERT INTO statement_skill_mapping (id, statement_id, skill_id, weight) VALUES
(UUID(), @st_creative_1,  @s_visual,    1.00),
(UUID(), @st_creative_2,  @s_visual,    1.00),
(UUID(), @st_creative_3,  @s_visual,    0.60), (UUID(), @st_creative_3,  @s_ui,      0.60),
(UUID(), @st_creative_4,  @s_content,   0.60), (UUID(), @st_creative_4,  @s_writing, 0.60),
(UUID(), @st_creative_5,  @s_content,   1.00),
(UUID(), @st_creative_6,  @s_content,   0.60), (UUID(), @st_creative_6,  @s_brand,   0.60),
(UUID(), @st_creative_7,  @s_video,     0.60), (UUID(), @st_creative_7,  @s_visual,  0.60),
(UUID(), @st_creative_8,  @s_video,     1.00),
(UUID(), @st_creative_9,  @s_video,     1.00),
(UUID(), @st_creative_10, @s_music,     1.00),
(UUID(), @st_creative_11, @s_music,     1.00),
(UUID(), @st_creative_12, @s_music,     1.00),
(UUID(), @st_creative_13, @s_photo,     1.00),
(UUID(), @st_creative_14, @s_photo,     1.00),
(UUID(), @st_creative_15, @s_photo,     1.00),
(UUID(), @st_creative_16, @s_story,     1.00),
(UUID(), @st_creative_17, @s_story,     0.60), (UUID(), @st_creative_17, @s_content, 0.60),
(UUID(), @st_creative_18, @s_story,     0.60), (UUID(), @st_creative_18, @s_writing, 0.60),
(UUID(), @st_creative_19, @s_event,     1.00),
(UUID(), @st_creative_20, @s_event,     1.00),
(UUID(), @st_creative_21, @s_event,     0.60), (UUID(), @st_creative_21, @s_project, 0.60),
(UUID(), @st_creative_22, @s_brand,     1.00),
(UUID(), @st_creative_23, @s_brand,     0.60), (UUID(), @st_creative_23, @s_content, 0.60),
(UUID(), @st_creative_24, @s_brand,     1.00);

-- ============================================
-- 执行行动 (24 statements, sort_order 97-120)
-- ============================================
INSERT INTO behavioral_statements (id, category_id, text, sort_order) VALUES
(UUID(), @cat_exec, '我很少拖延，到了时间就会开始做事', 97),
(UUID(), @cat_exec, '每天开始工作前，我心里有一个大概的优先级清单', 98),
(UUID(), @cat_exec, '别人问我"你有空吗"，我能准确判断自己有没有时间', 99),
(UUID(), @cat_exec, '别人觉得繁琐的细节工作，我能耐心做到位', 100),
(UUID(), @cat_exec, '提交一份文档前，我会反复检查格式和错别字', 101),
(UUID(), @cat_exec, '做一个东西，我对"差不多"和"到位了"的区别很敏感', 102),
(UUID(), @cat_exec, '发生突发事件时，我是能稳住局面的那个人', 103),
(UUID(), @cat_exec, '项目突然出了大问题，我第一反应是"怎么补救"而不是"谁的锅"', 104),
(UUID(), @cat_exec, '面对压力和紧迫的截止日期，我反而更专注', 105),
(UUID(), @cat_exec, '手里同时有好几件事，我能分得清轻重缓急', 106),
(UUID(), @cat_exec, '有人临时打断我的工作，我能快速切换再回到原来的状态', 107),
(UUID(), @cat_exec, '面对一堆待办事项，我不会焦虑，而是逐个解决', 108),
(UUID(), @cat_exec, '我的文件、笔记和资料总是井井有条', 109),
(UUID(), @cat_exec, '找一个半年前的文件，我能在 30 秒内定位到', 110),
(UUID(), @cat_exec, '接手别人留下的混乱资料，我愿意花时间重新整理', 111),
(UUID(), @cat_exec, '卖东西或推销产品，对我来说不是难事', 112),
(UUID(), @cat_exec, '向别人推荐一部电影或一家餐厅，对方通常会去', 113),
(UUID(), @cat_exec, '我能敏锐地发现对方的需求，然后自然地介绍合适的方案', 114),
(UUID(), @cat_exec, '我对自己的收入和支出很清楚，会做规划', 115),
(UUID(), @cat_exec, '做预算时，我会给意外情况留出缓冲', 116),
(UUID(), @cat_exec, '朋友向我请教理财问题，我能给出务实建议', 117),
(UUID(), @cat_exec, '喜欢做事前把从头到尾想清楚再开始', 118),
(UUID(), @cat_exec, '做年度计划时，我会考虑未来两三年的方向', 119),
(UUID(), @cat_exec, '不只关注眼前的任务，我习惯想"这件事半年后回头看会怎样"', 120);

SET @st_exec_1  = (SELECT id FROM behavioral_statements WHERE text='我很少拖延，到了时间就会开始做事' LIMIT 1);
SET @st_exec_2  = (SELECT id FROM behavioral_statements WHERE text='每天开始工作前，我心里有一个大概的优先级清单' LIMIT 1);
SET @st_exec_3  = (SELECT id FROM behavioral_statements WHERE text='别人问我"你有空吗"，我能准确判断自己有没有时间' LIMIT 1);
SET @st_exec_4  = (SELECT id FROM behavioral_statements WHERE text='别人觉得繁琐的细节工作，我能耐心做到位' LIMIT 1);
SET @st_exec_5  = (SELECT id FROM behavioral_statements WHERE text='提交一份文档前，我会反复检查格式和错别字' LIMIT 1);
SET @st_exec_6  = (SELECT id FROM behavioral_statements WHERE text='做一个东西，我对"差不多"和"到位了"的区别很敏感' LIMIT 1);
SET @st_exec_7  = (SELECT id FROM behavioral_statements WHERE text='发生突发事件时，我是能稳住局面的那个人' LIMIT 1);
SET @st_exec_8  = (SELECT id FROM behavioral_statements WHERE text='项目突然出了大问题，我第一反应是"怎么补救"而不是"谁的锅"' LIMIT 1);
SET @st_exec_9  = (SELECT id FROM behavioral_statements WHERE text='面对压力和紧迫的截止日期，我反而更专注' LIMIT 1);
SET @st_exec_10 = (SELECT id FROM behavioral_statements WHERE text='手里同时有好几件事，我能分得清轻重缓急' LIMIT 1);
SET @st_exec_11 = (SELECT id FROM behavioral_statements WHERE text='有人临时打断我的工作，我能快速切换再回到原来的状态' LIMIT 1);
SET @st_exec_12 = (SELECT id FROM behavioral_statements WHERE text='面对一堆待办事项，我不会焦虑，而是逐个解决' LIMIT 1);
SET @st_exec_13 = (SELECT id FROM behavioral_statements WHERE text='我的文件、笔记和资料总是井井有条' LIMIT 1);
SET @st_exec_14 = (SELECT id FROM behavioral_statements WHERE text='找一个半年前的文件，我能在 30 秒内定位到' LIMIT 1);
SET @st_exec_15 = (SELECT id FROM behavioral_statements WHERE text='接手别人留下的混乱资料，我愿意花时间重新整理' LIMIT 1);
SET @st_exec_16 = (SELECT id FROM behavioral_statements WHERE text='卖东西或推销产品，对我来说不是难事' LIMIT 1);
SET @st_exec_17 = (SELECT id FROM behavioral_statements WHERE text='向别人推荐一部电影或一家餐厅，对方通常会去' LIMIT 1);
SET @st_exec_18 = (SELECT id FROM behavioral_statements WHERE text='我能敏锐地发现对方的需求，然后自然地介绍合适的方案' LIMIT 1);
SET @st_exec_19 = (SELECT id FROM behavioral_statements WHERE text='我对自己的收入和支出很清楚，会做规划' LIMIT 1);
SET @st_exec_20 = (SELECT id FROM behavioral_statements WHERE text='做预算时，我会给意外情况留出缓冲' LIMIT 1);
SET @st_exec_21 = (SELECT id FROM behavioral_statements WHERE text='朋友向我请教理财问题，我能给出务实建议' LIMIT 1);
SET @st_exec_22 = (SELECT id FROM behavioral_statements WHERE text='喜欢做事前把从头到尾想清楚再开始' LIMIT 1);
SET @st_exec_23 = (SELECT id FROM behavioral_statements WHERE text='做年度计划时，我会考虑未来两三年的方向' LIMIT 1);
SET @st_exec_24 = (SELECT id FROM behavioral_statements WHERE text='不只关注眼前的任务，我习惯想"这件事半年后回头看会怎样"' LIMIT 1);

INSERT INTO statement_skill_mapping (id, statement_id, skill_id, weight) VALUES
(UUID(), @st_exec_1,  @s_time,      1.00),
(UUID(), @st_exec_2,  @s_time,      1.00),
(UUID(), @st_exec_3,  @s_time,      1.00),
(UUID(), @st_exec_4,  @s_detail,    1.00),
(UUID(), @st_exec_5,  @s_detail,    1.00),
(UUID(), @st_exec_6,  @s_detail,    1.00),
(UUID(), @st_exec_7,  @s_crisis,    1.00),
(UUID(), @st_exec_8,  @s_crisis,    1.00),
(UUID(), @st_exec_9,  @s_crisis,    1.00),
(UUID(), @st_exec_10, @s_multitask, 0.60), (UUID(), @st_exec_10, @s_time,     0.60),
(UUID(), @st_exec_11, @s_multitask, 1.00),
(UUID(), @st_exec_12, @s_multitask, 1.00),
(UUID(), @st_exec_13, @s_organize,  1.00),
(UUID(), @st_exec_14, @s_organize,  1.00),
(UUID(), @st_exec_15, @s_organize,  0.60), (UUID(), @st_exec_15, @s_detail,   0.60),
(UUID(), @st_exec_16, @s_sales,     1.00),
(UUID(), @st_exec_17, @s_sales,     1.00),
(UUID(), @st_exec_18, @s_sales,     0.60), (UUID(), @st_exec_18, @s_service,  0.60),
(UUID(), @st_exec_19, @s_finance,   1.00),
(UUID(), @st_exec_20, @s_finance,   1.00),
(UUID(), @st_exec_21, @s_finance,   0.60), (UUID(), @st_exec_21, @s_teach,    0.60),
(UUID(), @st_exec_22, @s_strategy,  1.00),
(UUID(), @st_exec_23, @s_strategy,  1.00),
(UUID(), @st_exec_24, @s_strategy,  1.00);
