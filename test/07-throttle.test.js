'use strict';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { resetDb, db } = require('./helpers');
const throttle = require('../src/lib/throttle');

before(resetDb);
after(() => db.pool.end());

test('تحديد المحاولات الفاشلة محفوظ في قاعدة البيانات ويعمل عبر كل نسخ الخادم', async () => {
  await db.query('DELETE FROM auth_failures');
  assert.equal(await throttle.limited('ip', '10.0.0.9', 3), false);
  for (let i = 0; i < 3; i++) await throttle.fail('ip', '10.0.0.9');
  assert.equal(await throttle.limited('ip', '10.0.0.9', 3), true, 'بعد 3 محاولات فاشلة يُحظر العنوان');
  assert.equal(await throttle.limited('ip', '10.0.0.10', 3), false, 'عنوان آخر لا يتأثر');
  // المحاولات الأقدم من نافذة الـ15 دقيقة لا تُحتسب
  await db.query(`UPDATE auth_failures SET at = now() - interval '20 minutes'`);
  assert.equal(await throttle.limited('ip', '10.0.0.9', 3), false);
});
