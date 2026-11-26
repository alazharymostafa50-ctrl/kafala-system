-- تسجيل محاولات الدخول والاستعادة الفاشلة في قاعدة البيانات بدل الذاكرة،
-- لأن Vercel يشغّل أكثر من نسخة من الخادم وتُمسح الذاكرة مع كل تشغيل جديد.
CREATE TABLE IF NOT EXISTS auth_failures (
  id BIGSERIAL PRIMARY KEY,
  scope TEXT NOT NULL,
  key TEXT NOT NULL,
  at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS auth_failures_lookup ON auth_failures (scope, key, at);
