#!/usr/bin/env node
/*
 * تحديث أرقام الصفحة من ملف نصي بسيط.
 *
 * الاستخدام:
 *   node update-prices.mjs prices.txt
 *   node update-prices.mjs prices.txt --dry     (يعرض التغييرات من غير ما يكتب)
 *
 * شكل ملف prices.txt: كل سطر فيه اسم المؤشر أو رمز السهم، وبعده القيمة والتغير:
 *
 *   EGX30 50,311.78 -0.45%
 *   EGX70 16,886 0.00%
 *   MICH 45.02 +0.38%
 *   ORWE 24.00 0.00%
 *
 * الأرقام دي بتتقرا من موقع البورصة المصرية الرسمي:
 *   https://beta.egx.com.eg/ar/market/market-watch
 *   https://beta.egx.com.eg/ar/market/indices
 *
 * ملاحظة مهمة: موقع البورصة بيمنع القراءة الأوتوماتيكية من السكريبتات (بيرد
 * على الطلبات الآلية برسالة رفض)، فالأرقام بتتنسخ من الصفحة بإيدك في الملف
 * النصي، والسكريبت هنا بيتولى التحقق منها وكتابتها في data.js صح.
 *
 * السكريبت بيعدّل data.js اللي جانب الصفحة بس. محتاج Node.js 18 أو أحدث.
 */
import fs from 'node:fs';
import path from 'node:path';

const here = path.dirname(new URL(import.meta.url).pathname);
const dataPath = path.join(here, 'data.js');

const args = process.argv.slice(2);
const dry = args.includes('--dry');
const inputPath = args.find((a) => !a.startsWith('--'));

if (!inputPath) {
    console.error('استخدم: node update-prices.mjs prices.txt [--dry]');
    process.exit(1);
}

const raw = fs.readFileSync(inputPath, 'utf8');
let data = fs.readFileSync(dataPath, 'utf8');

const lines = raw.split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));

if (!lines.length) {
    console.error('الملف فاضي: مفيش سطور فيها أرقام.');
    process.exit(1);
}

const changes = [];
const problems = [];

for (const line of lines) {
    // المسافة أو الـ tab بين الأجزاء، والفاصلة ممكن تكون جوه الرقم نفسه (50,412.10)
    let parts = line.split(/[\s;\t]+/).filter(Boolean);
    if (parts.length === 1) parts = line.split(',').map((x) => x.trim()).filter(Boolean);
    if (parts.length !== 3) {
        problems.push(`سطر مش مفهوم (محتاج: الاسم القيمة التغير): ${line}`);
        continue;
    }
    const key = parts[0].toUpperCase();
    const value = parts[1];
    const chg = parts[2];

    if (!/^[+-]?\d[\d,]*\.?\d*%?$/.test(chg) || !/^[+-]?\d[\d,]*\.?\d*%?$/.test(value)) {
        problems.push(`القيمة أو التغير مش رقم: ${line}`);
        continue;
    }

    // مؤشر في شريط السوق؟
    const idxRe = new RegExp(`(\\{ name: "${key}", value: ")[^"]*(", chg: ")[^"]*(", dir: ")[^"]*(" \\})`);
    if (idxRe.test(data)) {
        data = data.replace(idxRe, (_m, a, b, c, d) => {
            const dir = chg.startsWith('+') ? 'up' : chg.startsWith('-') ? 'down' : 'flat';
            return `${a}${value}${b}${chg}${c}${dir}${d}`;
        });
        changes.push(`${key}: ${value} (${chg})`);
        continue;
    }

    // سهم في جدول المحفظة؟
    const pxRe = new RegExp(`(${key}: \\{ last: ")[^"]*(", chg: ")[^"]*(" \\})`);
    if (pxRe.test(data)) {
        data = data.replace(pxRe, (_m, a, b, c) => `${a}${value}${b}${chg}${c}`);
        changes.push(`${key}: ${value} (${chg})`);
        continue;
    }

    problems.push(`مش لاقي "${key}" لا في المؤشرات ولا في أسهم المحفظة — اتأكد من الاسم زي ما هو في data.js`);
}

if (problems.length) {
    console.error('فيه مشاكل، مفيش حاجة اتكتبت:');
    for (const p of problems) console.error(' - ' + p);
    process.exit(1);
}

if (dry) {
    console.log('تغييرات مقترحة (من غير كتابة):');
    for (const c of changes) console.log(' - ' + c);
    process.exit(0);
}

fs.writeFileSync(dataPath, data, 'utf8');
console.log(`اتحدث ${changes.length} رقم في ${path.relative(process.cwd(), dataPath) || 'data.js'}:`);
for (const c of changes) console.log(' - ' + c);
console.log('\nلو الصفحة مفتوحة عندك، اعمل ريفريش. ولو منشورة على استضافة، ارفع data.js المعدّل تاني.');
