-- ============================================================
-- SentinelCyber: Predictive Cash-Out & Intelligence System
-- PostgreSQL + PostGIS Schema
-- Ministry of Home Affairs / I4C
-- ============================================================

-- Enable PostGIS extension
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- ENUM Types
-- ============================================================

CREATE TYPE user_role AS ENUM ('LEA', 'I4C_ADMIN', 'BANK_FI');
CREATE TYPE complaint_status AS ENUM ('NEW', 'UNDER_INVESTIGATION', 'ACTIONABLE', 'RESOLVED', 'CLOSED');
CREATE TYPE crime_category AS ENUM ('VISHING', 'AEPS_FRAUD', 'OTP_BYPASS', 'SIM_SWAP', 'PHISHING', 'UPI_FRAUD', 'CARD_SKIMMING', 'MONEY_MULE');
CREATE TYPE atm_branch_type AS ENUM ('ATM', 'BRANCH', 'MICRO_ATM', 'CSP', 'POS');
CREATE TYPE alert_status AS ENUM ('PENDING', 'DISPATCHED', 'ACKNOWLEDGED', 'ACTED_UPON', 'EXPIRED');
CREATE TYPE channel_type AS ENUM ('SMS', 'EMAIL', 'DASHBOARD_PUSH');

-- ============================================================
-- Users Table (with RBAC)
-- ============================================================

CREATE TABLE users (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    badge_id        VARCHAR(50) UNIQUE NOT NULL,
    email           VARCHAR(255) UNIQUE NOT NULL,
    full_name       VARCHAR(255) NOT NULL,
    password_hash   VARCHAR(255) NOT NULL,
    security_pin_hash VARCHAR(255),
    role            user_role NOT NULL,
    organization    VARCHAR(255),
    state           VARCHAR(100),
    district        VARCHAR(100),
    is_active       BOOLEAN DEFAULT TRUE,
    last_login_at   TIMESTAMP WITH TIME ZONE,
    failed_login_attempts INTEGER DEFAULT 0,
    locked_until    TIMESTAMP WITH TIME ZONE,
    created_at      TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at      TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_badge ON users(badge_id);
CREATE INDEX idx_users_email ON users(email);

-- ============================================================
-- Complaints Table
-- ============================================================

CREATE TABLE complaints (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    source_ref      VARCHAR(100) NOT NULL,       -- NCRP / Helpline Reference
    victim_name     VARCHAR(255),
    victim_phone    VARCHAR(20),
    crime_category  crime_category NOT NULL,
    amount_defrauded DECIMAL(15, 2) DEFAULT 0,
    suspect_account VARCHAR(50),
    suspect_ifsc    VARCHAR(20),
    narrative       TEXT,
    state           VARCHAR(100) NOT NULL,
    district        VARCHAR(100) NOT NULL,
    reported_at     TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    status          complaint_status DEFAULT 'NEW',
    assigned_to     UUID REFERENCES users(id),
    created_at      TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at      TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_complaints_state ON complaints(state);
CREATE INDEX idx_complaints_category ON complaints(crime_category);
CREATE INDEX idx_complaints_status ON complaints(status);
CREATE INDEX idx_complaints_reported ON complaints(reported_at);

-- ============================================================
-- Hotspots Table (with PostGIS Geospatial)
-- ============================================================

CREATE TABLE hotspots (
    id                      UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    location_name           VARCHAR(255) NOT NULL,
    coordinates             GEOGRAPHY(POINT, 4326) NOT NULL,
    risk_score              INTEGER NOT NULL CHECK (risk_score >= 0 AND risk_score <= 100),
    crime_cluster           crime_category[] NOT NULL,        -- Array of associated crime types
    predicted_window_start  TIMESTAMP WITH TIME ZONE NOT NULL,
    predicted_window_end    TIMESTAMP WITH TIME ZONE NOT NULL,
    atm_branch_type         atm_branch_type NOT NULL,
    state                   VARCHAR(100) NOT NULL,
    district                VARCHAR(100) NOT NULL,
    linked_complaints       UUID[] DEFAULT '{}',              -- Array of complaint IDs
    model_version           VARCHAR(50) DEFAULT 'v1.0',
    confidence_interval     DECIMAL(5, 2),
    is_active               BOOLEAN DEFAULT TRUE,
    created_at              TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at              TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_hotspots_coordinates ON hotspots USING GIST(coordinates);
CREATE INDEX idx_hotspots_risk ON hotspots(risk_score DESC);
CREATE INDEX idx_hotspots_state ON hotspots(state);
CREATE INDEX idx_hotspots_active ON hotspots(is_active) WHERE is_active = TRUE;

-- ============================================================
-- Alerts Table
-- ============================================================

CREATE TABLE alerts (
    id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    hotspot_id          UUID NOT NULL REFERENCES hotspots(id) ON DELETE CASCADE,
    triggered_by        UUID NOT NULL REFERENCES users(id),
    channels_dispatched channel_type[] NOT NULL,
    recipients          JSONB DEFAULT '[]',       -- Array of {role, name, contact}
    dispatch_status     alert_status DEFAULT 'PENDING',
    dispatch_response   JSONB DEFAULT '{}',       -- Channel-wise delivery status
    acknowledged_at     TIMESTAMP WITH TIME ZONE,
    acted_upon_at       TIMESTAMP WITH TIME ZONE,
    created_at          TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_alerts_hotspot ON alerts(hotspot_id);
CREATE INDEX idx_alerts_status ON alerts(dispatch_status);
CREATE INDEX idx_alerts_triggered_by ON alerts(triggered_by);

-- ============================================================
-- Audit Log Table
-- ============================================================

CREATE TABLE audit_log (
    id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id     UUID REFERENCES users(id),
    action      VARCHAR(255) NOT NULL,
    resource    VARCHAR(255),
    details     JSONB DEFAULT '{}',
    ip_address  INET,
    user_agent  TEXT,
    created_at  TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_audit_user ON audit_log(user_id);
CREATE INDEX idx_audit_action ON audit_log(action);
CREATE INDEX idx_audit_created ON audit_log(created_at DESC);

-- ============================================================
-- Useful Views
-- ============================================================

-- Active high-risk hotspots view
CREATE VIEW v_active_critical_hotspots AS
SELECT
    h.id,
    h.location_name,
    ST_Y(h.coordinates::geometry) AS latitude,
    ST_X(h.coordinates::geometry) AS longitude,
    h.risk_score,
    h.crime_cluster,
    h.predicted_window_start,
    h.predicted_window_end,
    h.atm_branch_type,
    h.state,
    h.district
FROM hotspots h
WHERE h.is_active = TRUE
  AND h.risk_score >= 70
ORDER BY h.risk_score DESC;

-- Daily complaint statistics
CREATE VIEW v_daily_complaint_stats AS
SELECT
    DATE(reported_at) AS report_date,
    state,
    crime_category,
    COUNT(*) AS total_complaints,
    SUM(amount_defrauded) AS total_amount
FROM complaints
GROUP BY DATE(reported_at), state, crime_category
ORDER BY report_date DESC;
