-- ENUM 型定義

create type user_role as enum ('member', 'admin');
create type user_status as enum ('pending', 'approved', 'suspended', 'withdrawn');

create type right_status as enum (
  'not_acquired', 'applying', 'acquired', 'completed', 'suspended', 'expired'
);

create type notice_confirm_status as enum (
  'unconfirmed', 'confirmed', 'reissued', 'invalid'
);

create type point_transaction_type as enum (
  'earn', 'use', 'adjust', 'expire'
);

create type project_status as enum ('draft', 'active', 'closed', 'suspended');
create type user_project_status as enum ('active', 'paused', 'ended');
create type dividend_status as enum ('pending', 'scheduled', 'paid', 'cancelled');
create type transfer_status as enum ('scheduled', 'transferred', 'failed', 'cancelled');
create type transfer_confirmation_status as enum ('unconfirmed', 'confirmed');

create type share_type as enum ('rate', 'unit', 'amount');
create type termination_type as enum ('none', 'date', 'count', 'conditional');

create type adjustment_reason as enum (
  'correction', 'retroactive_contract', 'retroactive_join', 'manual'
);

create type notification_category as enum (
  'transfer', 'certificate', 'point', 'notice', 'event'
);
create type notification_status as enum ('pending', 'sent', 'failed', 'read');
