-- ============================================
-- GrowthPath Database Schema v1.0
-- MySQL 8.0+ / InnoDB / utf8mb4
-- ============================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ===== 用户表 =====
CREATE TABLE users (
  id              CHAR(36)     PRIMARY KEY,
  email           VARCHAR(255) NOT NULL,
  password_hash   VARCHAR(255) NOT NULL,
  nickname        VARCHAR(60)  NOT NULL,
  avatar_url      VARCHAR(512) NULL,
  role            ENUM('user','admin') NOT NULL DEFAULT 'user',
  created_at      TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at      TIMESTAMP    NULL,

  UNIQUE INDEX idx_users_email (email),
  INDEX idx_users_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ===== Refresh Token 表 =====
CREATE TABLE refresh_tokens (
  id              CHAR(36)     PRIMARY KEY,
  user_id         CHAR(36)     NOT NULL,
  token_hash      VARCHAR(255) NOT NULL,
  device_info     VARCHAR(255) NULL,
  expires_at      TIMESTAMP    NOT NULL,
  revoked_at      TIMESTAMP    NULL,
  created_at      TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,

  INDEX idx_rt_user_id (user_id),
  INDEX idx_rt_expires (expires_at),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ===== 技能分类 =====
CREATE TABLE skill_categories (
  id              CHAR(36)     PRIMARY KEY,
  name            VARCHAR(30)  NOT NULL,
  sort_order      TINYINT      NOT NULL DEFAULT 0,
  description     VARCHAR(200) NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ===== 技能定义 =====
CREATE TABLE skills (
  id              CHAR(36)     PRIMARY KEY,
  category_id     CHAR(36)     NOT NULL,
  name            VARCHAR(30)  NOT NULL,
  description     VARCHAR(200) NULL,
  sort_order      TINYINT      NOT NULL DEFAULT 0,
  is_active       BOOLEAN      NOT NULL DEFAULT TRUE,

  INDEX idx_skills_category (category_id),
  FOREIGN KEY (category_id) REFERENCES skill_categories(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ===== 行为描述语句 =====
CREATE TABLE behavioral_statements (
  id              CHAR(36)     PRIMARY KEY,
  category_id     CHAR(36)     NOT NULL,
  text            VARCHAR(300) NOT NULL,
  sort_order      SMALLINT     NOT NULL DEFAULT 0,
  is_active       BOOLEAN      NOT NULL DEFAULT TRUE,

  INDEX idx_bs_category (category_id),
  FOREIGN KEY (category_id) REFERENCES skill_categories(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ===== 语句-技能映射（多对多） =====
CREATE TABLE statement_skill_mapping (
  id              CHAR(36)     PRIMARY KEY,
  statement_id    CHAR(36)     NOT NULL,
  skill_id        CHAR(36)     NOT NULL,
  weight          DECIMAL(3,2) NOT NULL DEFAULT 1.00,

  UNIQUE INDEX idx_ssm_unique (statement_id, skill_id),
  FOREIGN KEY (statement_id) REFERENCES behavioral_statements(id),
  FOREIGN KEY (skill_id) REFERENCES skills(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ===== 用户评测记录 =====
CREATE TABLE user_assessments (
  id              CHAR(36)     PRIMARY KEY,
  user_id         CHAR(36)     NOT NULL,
  version         VARCHAR(10)  NOT NULL DEFAULT '1.0',
  mode            ENUM('quick','mode2') NOT NULL DEFAULT 'quick',
  status          ENUM('in_progress','completed','abandoned') NOT NULL DEFAULT 'in_progress',
  completed_at    TIMESTAMP    NULL,
  created_at      TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  INDEX idx_ua_user (user_id, created_at),
  INDEX idx_ua_completed (user_id, completed_at),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ===== 语句回答 =====
CREATE TABLE user_statement_answers (
  id              CHAR(36)     PRIMARY KEY,
  assessment_id   CHAR(36)     NOT NULL,
  statement_id    CHAR(36)     NOT NULL,
  proficiency     TINYINT      NOT NULL CHECK (proficiency BETWEEN 1 AND 5),
  enjoyment       TINYINT      NOT NULL CHECK (enjoyment BETWEEN 1 AND 5),

  UNIQUE INDEX idx_usa_unique (assessment_id, statement_id),
  FOREIGN KEY (assessment_id) REFERENCES user_assessments(id) ON DELETE CASCADE,
  FOREIGN KEY (statement_id) REFERENCES behavioral_statements(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ===== 技能评分 =====
CREATE TABLE user_skill_ratings (
  id              CHAR(36)     PRIMARY KEY,
  assessment_id   CHAR(36)     NOT NULL,
  skill_id        CHAR(36)     NOT NULL,
  proficiency     TINYINT      NOT NULL CHECK (proficiency BETWEEN 1 AND 10),
  enjoyment       TINYINT      NOT NULL CHECK (enjoyment BETWEEN 1 AND 10),
  source          ENUM('computed','manual') NOT NULL DEFAULT 'computed',

  UNIQUE INDEX idx_usr_unique (assessment_id, skill_id),
  INDEX idx_usr_quadrant (assessment_id, proficiency, enjoyment),
  FOREIGN KEY (assessment_id) REFERENCES user_assessments(id) ON DELETE CASCADE,
  FOREIGN KEY (skill_id) REFERENCES skills(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ===== 职业路径 =====
CREATE TABLE career_paths (
  id              CHAR(36)     PRIMARY KEY,
  name            VARCHAR(50)  NOT NULL,
  category        VARCHAR(30)  NULL,
  description     VARCHAR(500) NULL,
  avg_salary      VARCHAR(30)  NULL,
  growth_potential TINYINT     NULL,
  is_active       BOOLEAN      NOT NULL DEFAULT TRUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ===== 职业-技能映射 =====
CREATE TABLE career_skill_mapping (
  id              CHAR(36)     PRIMARY KEY,
  career_id       CHAR(36)     NOT NULL,
  skill_id        CHAR(36)     NOT NULL,
  weight          DECIMAL(3,2) NOT NULL DEFAULT 1.00,
  is_core         BOOLEAN      NOT NULL DEFAULT FALSE,

  UNIQUE INDEX idx_csm_unique (career_id, skill_id),
  FOREIGN KEY (career_id) REFERENCES career_paths(id),
  FOREIGN KEY (skill_id) REFERENCES skills(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ===== 用户不适合清单 =====
CREATE TABLE user_avoid_items (
  id              CHAR(36)     PRIMARY KEY,
  user_id         CHAR(36)     NOT NULL,
  name            VARCHAR(50)  NOT NULL,
  reason          VARCHAR(500) NULL,
  type            ENUM('skill','career') NOT NULL DEFAULT 'career',
  created_at      TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  deleted_at      TIMESTAMP    NULL,

  INDEX idx_uai_user (user_id, created_at),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;
