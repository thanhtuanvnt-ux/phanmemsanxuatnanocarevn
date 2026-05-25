-- ============================================================
-- SEED DATA — Chỉ dùng để test sau khi chạy schema.sql
-- Tạo 1 asset test + 1 PM schedule test
-- (Seed 83 thiết bị đầy đủ sẽ có ở TIP-013)
-- ============================================================

-- Test asset
insert into assets (code, name, category, location, manufacturer, status, calibration_due, calibration_interval_months)
values (
  'NM-001',
  'Máy nhũ hoá nhỏ',
  'Thiết bị Lab',
  'Phòng Lab 1',
  'IKA',
  'active',
  (now() + interval '45 days')::date,
  6
)
on conflict (code) do nothing;

-- Test PM schedule (time-based, every 90 days)
insert into pm_schedules (
  asset_id, name, trigger_type, interval_days,
  last_done_at, next_due_at,
  wo_title_template, wo_priority
)
select
  id,
  'Bảo dưỡng định kỳ 3 tháng',
  'time',
  90,
  now() - interval '30 days',
  now() + interval '60 days',
  'Bảo dưỡng định kỳ: Máy nhũ hoá nhỏ',
  'medium'
from assets where code = 'NM-001'
on conflict do nothing;
