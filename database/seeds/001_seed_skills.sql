-- ============================================
-- GrowthPath Seed Data v1.0
-- Skill categories, skills, statements, career paths
-- ============================================

-- UUID helper: use MySQL UUID() instead of hardcoding.
-- Each section starts with SET statements so you can run sections independently.

-- ===== Skill Categories =====
INSERT INTO skill_categories (id, name, sort_order, description) VALUES
  (UUID(), '认知思维', 1, '逻辑、分析、抽象、学习等认知能力'),
  (UUID(), '技术工具', 2, '编程、数据、设计、项目管理等技术能力'),
  (UUID(), '人际协作', 3, '沟通、领导、谈判、教学等人际能力'),
  (UUID(), '创意表达', 4, '设计、写作、视频、策划等创意能力'),
  (UUID(), '执行行动', 5, '时间管理、执行、销售、财务等行动能力');

-- ===== Skills (5 categories x 8 skills = 40) =====
-- 认知思维
INSERT INTO skills (id, category_id, name, sort_order) VALUES
  (UUID(), (SELECT id FROM skill_categories WHERE name='认知思维'), '逻辑分析', 1),
  (UUID(), (SELECT id FROM skill_categories WHERE name='认知思维'), '创意写作', 2),
  (UUID(), (SELECT id FROM skill_categories WHERE name='认知思维'), '系统思维', 3),
  (UUID(), (SELECT id FROM skill_categories WHERE name='认知思维'), '批判思维', 4),
  (UUID(), (SELECT id FROM skill_categories WHERE name='认知思维'), '抽象归纳', 5),
  (UUID(), (SELECT id FROM skill_categories WHERE name='认知思维'), '快速学习', 6),
  (UUID(), (SELECT id FROM skill_categories WHERE name='认知思维'), '数学推理', 7),
  (UUID(), (SELECT id FROM skill_categories WHERE name='认知思维'), '模式识别', 8);

-- 技术工具
INSERT INTO skills (id, category_id, name, sort_order) VALUES
  (UUID(), (SELECT id FROM skill_categories WHERE name='技术工具'), '编程开发', 1),
  (UUID(), (SELECT id FROM skill_categories WHERE name='技术工具'), '数据分析', 2),
  (UUID(), (SELECT id FROM skill_categories WHERE name='技术工具'), '产品设计', 3),
  (UUID(), (SELECT id FROM skill_categories WHERE name='技术工具'), '项目管理', 4),
  (UUID(), (SELECT id FROM skill_categories WHERE name='技术工具'), '运营管理', 5),
  (UUID(), (SELECT id FROM skill_categories WHERE name='技术工具'), 'UI/UX设计', 6),
  (UUID(), (SELECT id FROM skill_categories WHERE name='技术工具'), '自动化工具', 7),
  (UUID(), (SELECT id FROM skill_categories WHERE name='技术工具'), '技术写作', 8);

-- 人际协作
INSERT INTO skills (id, category_id, name, sort_order) VALUES
  (UUID(), (SELECT id FROM skill_categories WHERE name='人际协作'), '沟通表达', 1),
  (UUID(), (SELECT id FROM skill_categories WHERE name='人际协作'), '团队协作', 2),
  (UUID(), (SELECT id FROM skill_categories WHERE name='人际协作'), '领导管理', 3),
  (UUID(), (SELECT id FROM skill_categories WHERE name='人际协作'), '教学辅导', 4),
  (UUID(), (SELECT id FROM skill_categories WHERE name='人际协作'), '谈判说服', 5),
  (UUID(), (SELECT id FROM skill_categories WHERE name='人际协作'), '客户服务', 6),
  (UUID(), (SELECT id FROM skill_categories WHERE name='人际协作'), '跨部门协调', 7),
  (UUID(), (SELECT id FROM skill_categories WHERE name='人际协作'), '公开演讲', 8);

-- 创意表达
INSERT INTO skills (id, category_id, name, sort_order) VALUES
  (UUID(), (SELECT id FROM skill_categories WHERE name='创意表达'), '视觉设计', 1),
  (UUID(), (SELECT id FROM skill_categories WHERE name='创意表达'), '内容创作', 2),
  (UUID(), (SELECT id FROM skill_categories WHERE name='创意表达'), '视频制作', 3),
  (UUID(), (SELECT id FROM skill_categories WHERE name='创意表达'), '音乐鉴赏', 4),
  (UUID(), (SELECT id FROM skill_categories WHERE name='创意表达'), '摄影摄像', 5),
  (UUID(), (SELECT id FROM skill_categories WHERE name='创意表达'), '故事叙述', 6),
  (UUID(), (SELECT id FROM skill_categories WHERE name='创意表达'), '活动策划', 7),
  (UUID(), (SELECT id FROM skill_categories WHERE name='创意表达'), '品牌传播', 8);

-- 执行行动
INSERT INTO skills (id, category_id, name, sort_order) VALUES
  (UUID(), (SELECT id FROM skill_categories WHERE name='执行行动'), '时间管理', 1),
  (UUID(), (SELECT id FROM skill_categories WHERE name='执行行动'), '精细化执行', 2),
  (UUID(), (SELECT id FROM skill_categories WHERE name='执行行动'), '危机应对', 3),
  (UUID(), (SELECT id FROM skill_categories WHERE name='执行行动'), '多任务处理', 4),
  (UUID(), (SELECT id FROM skill_categories WHERE name='执行行动'), '资料整理', 5),
  (UUID(), (SELECT id FROM skill_categories WHERE name='执行行动'), '销售推广', 6),
  (UUID(), (SELECT id FROM skill_categories WHERE name='执行行动'), '财务规划', 7),
  (UUID(), (SELECT id FROM skill_categories WHERE name='执行行动'), '战略规划', 8);

-- ===== Career Paths =====
INSERT INTO career_paths (id, name, category, description, avg_salary, growth_potential, is_active) VALUES
  (UUID(), '软件工程师', '技术', '设计和开发软件系统，涵盖前端、后端、全栈等方向', '15-50K/月', 9, TRUE),
  (UUID(), '产品经理', '管理', '负责产品战略、需求分析和跨团队协调', '15-45K/月', 8, TRUE),
  (UUID(), 'UI/UX设计师', '设计', '设计用户界面和交互体验，确保产品美观易用', '12-35K/月', 7, TRUE),
  (UUID(), '数据分析师', '技术', '从数据中提取洞察，支持业务决策', '12-35K/月', 8, TRUE),
  (UUID(), '项目经理', '管理', '规划、执行和交付项目，管理资源和时间线', '12-35K/月', 7, TRUE),
  (UUID(), '内容创作者', '创意', '策划和制作文字、视频、图像等内容', '8-40K/月', 8, TRUE),
  (UUID(), '销售经理', '商务', '管理销售团队，制定销售策略，达成业绩目标', '15-40K/月', 6, TRUE),
  (UUID(), '教师/培训师', '教育', '设计和交付教学内容，培养学生的知识和技能', '10-25K/月', 6, TRUE),
  (UUID(), '运营总监', '管理', '统筹公司或部门的日常运营，优化流程和效率', '20-50K/月', 7, TRUE),
  (UUID(), '品牌营销经理', '市场', '制定品牌战略，管理和执行营销活动', '15-40K/月', 7, TRUE),
  (UUID(), '自由职业者', '综合', '以独立身份提供专业技能服务，灵活安排工作', '变动较大', 7, TRUE),
  (UUID(), '创业者', '管理', '发现机会，组建团队，从零到一打造产品或服务', '不确定', 10, TRUE);

-- ===== Career-Skill Mappings =====
-- Software Engineer
SET @career_se = (SELECT id FROM career_paths WHERE name='软件工程师');
INSERT INTO career_skill_mapping (id, career_id, skill_id, weight, is_core) VALUES
  (UUID(), @career_se, (SELECT id FROM skills WHERE name='编程开发'), 1.0, TRUE),
  (UUID(), @career_se, (SELECT id FROM skills WHERE name='系统思维'), 0.8, TRUE),
  (UUID(), @career_se, (SELECT id FROM skills WHERE name='逻辑分析'), 0.8, FALSE),
  (UUID(), @career_se, (SELECT id FROM skills WHERE name='快速学习'), 0.7, FALSE),
  (UUID(), @career_se, (SELECT id FROM skills WHERE name='技术写作'), 0.5, FALSE);

-- Product Manager
SET @career_pm = (SELECT id FROM career_paths WHERE name='产品经理');
INSERT INTO career_skill_mapping (id, career_id, skill_id, weight, is_core) VALUES
  (UUID(), @career_pm, (SELECT id FROM skills WHERE name='产品设计'), 1.0, TRUE),
  (UUID(), @career_pm, (SELECT id FROM skills WHERE name='沟通表达'), 0.9, TRUE),
  (UUID(), @career_pm, (SELECT id FROM skills WHERE name='数据分析'), 0.7, FALSE),
  (UUID(), @career_pm, (SELECT id FROM skills WHERE name='跨部门协调'), 0.8, FALSE),
  (UUID(), @career_pm, (SELECT id FROM skills WHERE name='UI/UX设计'), 0.6, FALSE);

-- UI/UX Designer
SET @career_ui = (SELECT id FROM career_paths WHERE name='UI/UX设计师');
INSERT INTO career_skill_mapping (id, career_id, skill_id, weight, is_core) VALUES
  (UUID(), @career_ui, (SELECT id FROM skills WHERE name='UI/UX设计'), 1.0, TRUE),
  (UUID(), @career_ui, (SELECT id FROM skills WHERE name='视觉设计'), 1.0, TRUE),
  (UUID(), @career_ui, (SELECT id FROM skills WHERE name='产品设计'), 0.6, FALSE),
  (UUID(), @career_ui, (SELECT id FROM skills WHERE name='沟通表达'), 0.5, FALSE);

-- Data Analyst
SET @career_da = (SELECT id FROM career_paths WHERE name='数据分析师');
INSERT INTO career_skill_mapping (id, career_id, skill_id, weight, is_core) VALUES
  (UUID(), @career_da, (SELECT id FROM skills WHERE name='数据分析'), 1.0, TRUE),
  (UUID(), @career_da, (SELECT id FROM skills WHERE name='数学推理'), 0.9, TRUE),
  (UUID(), @career_da, (SELECT id FROM skills WHERE name='逻辑分析'), 0.7, FALSE),
  (UUID(), @career_da, (SELECT id FROM skills WHERE name='模式识别'), 0.7, FALSE),
  (UUID(), @career_da, (SELECT id FROM skills WHERE name='沟通表达'), 0.5, FALSE);

-- Project Manager
SET @career_pmgr = (SELECT id FROM career_paths WHERE name='项目经理');
INSERT INTO career_skill_mapping (id, career_id, skill_id, weight, is_core) VALUES
  (UUID(), @career_pmgr, (SELECT id FROM skills WHERE name='项目管理'), 1.0, TRUE),
  (UUID(), @career_pmgr, (SELECT id FROM skills WHERE name='沟通表达'), 0.8, TRUE),
  (UUID(), @career_pmgr, (SELECT id FROM skills WHERE name='时间管理'), 0.8, FALSE),
  (UUID(), @career_pmgr, (SELECT id FROM skills WHERE name='危机应对'), 0.7, FALSE),
  (UUID(), @career_pmgr, (SELECT id FROM skills WHERE name='跨部门协调'), 0.7, FALSE);

-- Content Creator
SET @career_cc = (SELECT id FROM career_paths WHERE name='内容创作者');
INSERT INTO career_skill_mapping (id, career_id, skill_id, weight, is_core) VALUES
  (UUID(), @career_cc, (SELECT id FROM skills WHERE name='内容创作'), 1.0, TRUE),
  (UUID(), @career_cc, (SELECT id FROM skills WHERE name='创意写作'), 0.9, TRUE),
  (UUID(), @career_cc, (SELECT id FROM skills WHERE name='视频制作'), 0.7, FALSE),
  (UUID(), @career_cc, (SELECT id FROM skills WHERE name='品牌传播'), 0.6, FALSE),
  (UUID(), @career_cc, (SELECT id FROM skills WHERE name='故事叙述'), 0.6, FALSE);

-- Sales Manager
SET @career_sm = (SELECT id FROM career_paths WHERE name='销售经理');
INSERT INTO career_skill_mapping (id, career_id, skill_id, weight, is_core) VALUES
  (UUID(), @career_sm, (SELECT id FROM skills WHERE name='销售推广'), 1.0, TRUE),
  (UUID(), @career_sm, (SELECT id FROM skills WHERE name='谈判说服'), 0.9, TRUE),
  (UUID(), @career_sm, (SELECT id FROM skills WHERE name='客户服务'), 0.7, FALSE),
  (UUID(), @career_sm, (SELECT id FROM skills WHERE name='沟通表达'), 0.7, FALSE),
  (UUID(), @career_sm, (SELECT id FROM skills WHERE name='领导管理'), 0.6, FALSE);

-- Teacher / Trainer
SET @career_teacher = (SELECT id FROM career_paths WHERE name='教师/培训师');
INSERT INTO career_skill_mapping (id, career_id, skill_id, weight, is_core) VALUES
  (UUID(), @career_teacher, (SELECT id FROM skills WHERE name='教学辅导'), 1.0, TRUE),
  (UUID(), @career_teacher, (SELECT id FROM skills WHERE name='沟通表达'), 0.9, TRUE),
  (UUID(), @career_teacher, (SELECT id FROM skills WHERE name='公开演讲'), 0.7, FALSE),
  (UUID(), @career_teacher, (SELECT id FROM skills WHERE name='内容创作'), 0.6, FALSE),
  (UUID(), @career_teacher, (SELECT id FROM skills WHERE name='模式识别'), 0.5, FALSE);

-- Operations Director
SET @career_opsdir = (SELECT id FROM career_paths WHERE name='运营总监');
INSERT INTO career_skill_mapping (id, career_id, skill_id, weight, is_core) VALUES
  (UUID(), @career_opsdir, (SELECT id FROM skills WHERE name='运营管理'), 1.0, TRUE),
  (UUID(), @career_opsdir, (SELECT id FROM skills WHERE name='战略规划'), 0.9, TRUE),
  (UUID(), @career_opsdir, (SELECT id FROM skills WHERE name='领导管理'), 0.8, FALSE),
  (UUID(), @career_opsdir, (SELECT id FROM skills WHERE name='数据分析'), 0.7, FALSE),
  (UUID(), @career_opsdir, (SELECT id FROM skills WHERE name='跨部门协调'), 0.7, FALSE),
  (UUID(), @career_opsdir, (SELECT id FROM skills WHERE name='危机应对'), 0.6, FALSE);

-- Brand Marketing Manager
SET @career_brand = (SELECT id FROM career_paths WHERE name='品牌营销经理');
INSERT INTO career_skill_mapping (id, career_id, skill_id, weight, is_core) VALUES
  (UUID(), @career_brand, (SELECT id FROM skills WHERE name='品牌传播'), 1.0, TRUE),
  (UUID(), @career_brand, (SELECT id FROM skills WHERE name='内容创作'), 0.9, TRUE),
  (UUID(), @career_brand, (SELECT id FROM skills WHERE name='创意写作'), 0.7, FALSE),
  (UUID(), @career_brand, (SELECT id FROM skills WHERE name='数据分析'), 0.6, FALSE),
  (UUID(), @career_brand, (SELECT id FROM skills WHERE name='销售推广'), 0.6, FALSE),
  (UUID(), @career_brand, (SELECT id FROM skills WHERE name='活动策划'), 0.5, FALSE);

-- Freelancer
SET @career_freelancer = (SELECT id FROM career_paths WHERE name='自由职业者');
INSERT INTO career_skill_mapping (id, career_id, skill_id, weight, is_core) VALUES
  (UUID(), @career_freelancer, (SELECT id FROM skills WHERE name='时间管理'), 1.0, TRUE),
  (UUID(), @career_freelancer, (SELECT id FROM skills WHERE name='销售推广'), 0.8, TRUE),
  (UUID(), @career_freelancer, (SELECT id FROM skills WHERE name='快速学习'), 0.7, FALSE),
  (UUID(), @career_freelancer, (SELECT id FROM skills WHERE name='沟通表达'), 0.7, FALSE),
  (UUID(), @career_freelancer, (SELECT id FROM skills WHERE name='财务规划'), 0.6, FALSE),
  (UUID(), @career_freelancer, (SELECT id FROM skills WHERE name='品牌传播'), 0.5, FALSE);

-- Entrepreneur
SET @career_founder = (SELECT id FROM career_paths WHERE name='创业者');
INSERT INTO career_skill_mapping (id, career_id, skill_id, weight, is_core) VALUES
  (UUID(), @career_founder, (SELECT id FROM skills WHERE name='战略规划'), 1.0, TRUE),
  (UUID(), @career_founder, (SELECT id FROM skills WHERE name='领导管理'), 0.9, TRUE),
  (UUID(), @career_founder, (SELECT id FROM skills WHERE name='销售推广'), 0.8, FALSE),
  (UUID(), @career_founder, (SELECT id FROM skills WHERE name='危机应对'), 0.7, FALSE),
  (UUID(), @career_founder, (SELECT id FROM skills WHERE name='产品设计'), 0.7, FALSE),
  (UUID(), @career_founder, (SELECT id FROM skills WHERE name='财务规划'), 0.6, FALSE),
  (UUID(), @career_founder, (SELECT id FROM skills WHERE name='多任务处理'), 0.5, FALSE);

-- ===== Summary =====
-- 5 categories, 40 skills, 12 career paths with complete skill mappings
-- Career mappings: 7 orginal + 5 new = 12 total
-- Behavioral statements (120) added in seed 002
