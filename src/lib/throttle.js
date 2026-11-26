'use strict';
/**
 * تحديد المحاولات الفاشلة (الدخول، نسيت كلمة المرور، مفتاح التفعيل) عبر قاعدة البيانات.
 * يعمل مع كل نسخ الخادم على Vercel، ولا يُصفَّر عند إعادة التشغيل.
 */
const db = require('../db');

const WINDOW_MIN = 15;

async function count(scope, key, minutes = WINDOW_MIN) {
  const r = await db.one(
    `SELECT count(*)::int AS n FROM auth_failures WHERE scope=$1 AND key=$2 AND at > now() - make_interval(mins => $3)`,
    [scope, String(key || '-').slice(0, 200), minutes]);
  return r.n;
}

async function limited(scope, key, max, minutes = WINDOW_MIN) {
  return (await count(scope, key, minutes)) >= max;
}

async function fail(scope, key) {
  await db.query('INSERT INTO auth_failures (scope, key) VALUES ($1,$2)', [scope, String(key || '-').slice(0, 200)]);
  // تنظيف خفيف للسجلات القديمة (أقدم من يوم) في نحو 5% من المرات
  if (Math.random() < 0.05) await db.query(`DELETE FROM auth_failures WHERE at < now() - interval '1 day'`).catch(() => {});
}

module.exports = { limited, fail, count, WINDOW_MIN };
