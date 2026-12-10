/* قراءة فنية للأسهم + أسعار الدهب والفضة — بيقرأ window.EGX_TECH اللي بيتولد مع كل تحديث */
(function () {
  var T = window.EGX_TECH;
  if (!T || !T.rows || !T.rows.length) return;
  if (document.getElementById('egx-tech')) return;

  var CSS = ''
    + '#egx-tech{--ink:#e8f3eb;--ink2:rgb(232 243 235 / .72);--ink3:rgb(232 243 235 / .5);'
    + '--hair:rgb(232 243 235 / .1);--muted:#14211a;--raised:#101b14;--green:#34d399;--red:#f87171;--amber:#d8b76a;'
    + 'width:100%;padding:0 0 64px;display:flex;flex-direction:column;gap:34px;'
    + 'font-family:"SF Arabic","Geeza Pro","Segoe UI","Noto Sans Arabic",Tahoma,Arial,sans-serif;'
    + 'font-size:15px;line-height:1.5;color:var(--ink);direction:rtl;text-align:right}'
    + '#egx-tech .t-wrap{width:100%;max-width:1520px;margin:0 auto;padding:0 clamp(12px,2.4vw,30px)}'
    + '#egx-tech .t-lab{color:#4ade80;font-weight:600;font-size:12px;margin:0 0 4px}'
    + '#egx-tech .t-head{font-size:20px;line-height:28px;font-weight:650;border-inline-start:3px solid #166534;'
    + 'padding-inline-start:10px;margin:0 0 12px}'
    + '#egx-tech .t-scroll{overflow-x:auto;-webkit-overflow-scrolling:touch}'
    + '#egx-tech table{width:100%;border-collapse:collapse;font-size:13px;line-height:19px;font-variant-numeric:tabular-nums}'
    + '#egx-tech th{font-size:11.5px;font-weight:600;color:var(--ink3);text-align:right;padding:0 8px 7px;'
    + 'border-bottom:1px solid var(--hair);white-space:nowrap}'
    + '#egx-tech td{padding:8px;border-bottom:1px solid rgb(232 243 235 / .06);white-space:nowrap;vertical-align:middle}'
    + '#egx-tech tbody tr:hover td{background:rgb(52 211 153 / .05)}'
    + '#egx-tech .t-sym{font-weight:650;letter-spacing:.02em}'
    + '#egx-tech .t-name{display:block;font-size:11px;color:var(--ink3);font-weight:400;max-width:190px;'
    + 'overflow:hidden;text-overflow:ellipsis}'
    + '#egx-tech .t-num{font-variant-numeric:tabular-nums}'
    + '#egx-tech .t-sub{font-size:11px;color:var(--ink3);margin-inline-start:4px}'
    + '#egx-tech .up{color:var(--green)}#egx-tech .down{color:var(--red)}#egx-tech .flat{color:var(--ink3)}'
    + '#egx-tech .t-score{display:flex;align-items:center;gap:8px;min-width:104px}'
    + '#egx-tech .t-score b{font-size:15px;font-weight:700;min-width:22px}'
    + '#egx-tech .t-bar{position:relative;height:5px;border-radius:3px;background:rgb(232 243 235 / .1);width:64px;overflow:hidden}'
    + '#egx-tech .t-bar i{position:absolute;inset-block:0;left:0;border-radius:3px;display:block}'
    + '#egx-tech .t-chip{display:inline-block;font-size:11px;padding:1px 7px;border-radius:20px;'
    + 'border:1px solid rgb(232 243 235 / .16)}'
    + '#egx-tech .t-chip.up{color:var(--green);border-color:rgb(52 211 153 / .35);background:rgb(52 211 153 / .1)}'
    + '#egx-tech .t-chip.down{color:var(--red);border-color:rgb(248 113 113 / .35);background:rgb(248 113 113 / .1)}'
    + '#egx-tech .t-chip.flat{color:var(--ink2)}'
    + '#egx-tech .t-note{font-size:12px;line-height:19px;color:var(--ink2);margin:8px 0 0}'
    + '#egx-tech .t-warn{font-size:12px;line-height:19px;color:#e7cf9a;background:rgb(216 183 106 / .09);'
    + 'border:1px solid rgb(216 183 106 / .35);border-radius:10px;padding:8px 12px;margin:0 0 12px}'
    + '#egx-tech .t-gold{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}'
    + '@media(min-width:720px){#egx-tech .t-gold{grid-template-columns:repeat(4,1fr)}}'
    + '#egx-tech .t-cell{background:var(--muted);border:1px solid var(--hair);border-radius:12px;padding:10px 14px;'
    + 'display:flex;flex-direction:column;gap:2px;transition:transform .25s ease,border-color .25s ease}'
    + '#egx-tech .t-cell:hover{transform:translateY(-2px);border-color:rgb(52 211 153 / .45)}'
    + '#egx-tech .t-cell .k{font-size:12px;color:var(--ink2)}'
    + '#egx-tech .t-cell .v{font-size:20px;font-weight:650;font-variant-numeric:tabular-nums;line-height:26px}'
    + '#egx-tech .t-cell .s{font-size:11px;color:var(--ink3)}'
    + '#egx-tech .t-rise{animation:t-rise .5s cubic-bezier(.22,.9,.3,1) both}'
    + '@keyframes t-rise{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}';

  var st = document.createElement('style');
  st.id = 'egx-tech-css';
  st.textContent = CSS;
  document.head.appendChild(st);

  function n2(x) { return (x === null || x === undefined || isNaN(x)) ? '—' : Number(x).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function pct(x) { return (x === null || x === undefined || isNaN(x)) ? '—' : (x > 0 ? '+' : '') + x.toFixed(1) + '%'; }
  function cls(x) { return x > 0 ? 'up' : x < 0 ? 'down' : 'flat'; }
  function tone(v) { return v >= 60 ? 'var(--green)' : v >= 40 ? 'var(--amber)' : 'var(--red)'; }
  var STRUCT = { up: 'قمم صاعدة', down: 'قمم هابطة', flat: 'عرضي' };

  var AR_MON = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  function iso2date(iso) { var p = String(iso).split('-'); return new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])); }
  function arDate(iso) { var p = String(iso).split('-'); return (+p[2]) + ' ' + AR_MON[+p[1] - 1] + ' ' + p[0]; }
  function shiftDay(iso, n) { var d = iso2date(iso); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
  function arRange(a, b) {
    var pa = a.split('-'), pb = b.split('-');
    if (pa[0] === pb[0] && pa[1] === pb[1]) return (+pa[2]) + '–' + (+pb[2]) + ' ' + AR_MON[+pa[1] - 1];
    return arDate(a) + ' – ' + arDate(b);
  }
  var asOfAr = T.asOf ? arDate(T.asOf) : '';
  var missingAr = (T.asOf && T.sessionDate && T.sessionDate > T.asOf)
    ? arRange(shiftDay(T.asOf, 1), shiftDay(T.sessionDate, -1))
    : '';

  var rowsA = T.rows.map(function (r) {
    return '<tr>'
      + '<td><span class="t-sym">' + r.sym + '</span><span class="t-name">' + (r.name || '') + '</span></td>'
      + '<td><span class="t-chip ' + r.struct + '">' + (STRUCT[r.struct] || '—') + '</span></td>'
      + '<td><span class="t-score"><b style="color:' + tone(r.score) + '">' + r.score + '</b>'
      + '<span class="t-bar"><i style="width:' + r.score + '%;background:' + tone(r.score) + '"></i></span></span></td>'
      + '<td class="t-num' + (r.trend ? '' : ' flat') + '">' + r.trend + '</td>'
      + '<td class="t-num' + (r.mom ? '' : ' flat') + '">' + r.mom + '</td>'
      + '<td class="t-num' + (r.act ? '' : ' flat') + '">' + r.act + '</td>'
      + '<td class="t-num' + (r.setup ? '' : ' flat') + '">' + r.setup + '</td>'
      + '<td class="t-num ' + (r.pen ? 'down' : 'flat') + '">' + (r.pen ? r.pen : '—') + '</td>'
      + '</tr>';
  }).join('');

  var rowsB = T.rows.map(function (r) {
    return '<tr>'
      + '<td><span class="t-sym">' + r.sym + '</span></td>'
      + '<td class="t-num">' + n2(r.last) + '</td>'
      + '<td class="t-num">' + n2(r.brk) + '<span class="t-sub ' + cls(r.brkPct) + '">' + pct(r.brkPct) + '</span></td>'
      + '<td class="t-num">' + (r.sup === null ? '—' : n2(r.sup) + '<span class="t-sub ' + cls(r.supPct) + '">' + pct(r.supPct) + '</span>') + '</td>'
      + '<td class="t-num">' + (r.rr === null ? '—' : r.rr.toFixed(1)) + '</td>'
      + '<td class="t-num">' + n2(r.fib382) + '</td>'
      + '<td class="t-num">' + n2(r.fib618) + '</td>'
      + '<td class="t-num"><span class="t-score"><b style="font-size:13px">' + r.rangePos + '%</b>'
      + '<span class="t-bar"><i style="width:' + r.rangePos + '%;background:var(--ink3)"></i></span></span></td>'
      + '</tr>';
  }).join('');

  var gold = '';
  if (T.gold) {
    var g = T.gold;
    var cells = [
      ['ذهب عيار 24', n2(g.g24), 'جنيه للجرام'],
      ['ذهب عيار 21', n2(g.g21sell), 'شراء ' + n2(g.g21buy) + ' جنيه'],
      ['ذهب عيار 18', n2(g.g18sell), 'شراء ' + n2(g.g18buy) + ' جنيه'],
      ['فضة 999', n2(g.silver), 'جنيه للجرام']
    ].map(function (c) {
      return '<div class="t-cell"><span class="k">' + c[0] + '</span><span class="v">' + c[1] + '</span><span class="s">' + c[2] + ' جنيه</span></div>';
    }).join('');
    gold = '<div class="t-wrap t-rise"><p class="t-lab">الدهب والفضة</p>'
      + '<h2 class="t-head">سعر الجرام بالجنيه</h2>'
      + '<div class="t-gold">' + cells + '</div>'
      + '<p class="t-note">المصدر: آي صاغة (سوق الدهب المصري) — آخر تحديث ' + (g.updated || '') + '. أسعار استرشادية للجرام، مش نصيحة بيع أو شراء.</p></div>';
  }

  var wrap = document.createElement('div');
  wrap.id = 'egx-tech';
  wrap.innerHTML = ''
    + '<div class="t-wrap t-rise"><p class="t-lab">قراءة فنية</p>'
    + '<h2 class="t-head">قوة كل سهم في محفظتك من 100</h2>'
    + (T.approx
      ? '<p class="t-warn">الدرجة تقريبية — أرشيف الإقفالات المتاح بيخلص ' + asOfAr + '، فالمتوسطات محسوبة على إقفالات لحد التاريخ ده + إقفال النهاردة، من غير جلسات '
        + missingAr + '. الملاحظة دي بتتشال لوحدها لما الجلسات الناقصة تتنزّل من البورصة.</p>'
      : '')
    + '<div class="t-scroll"><table><thead><tr>'
    + '<th>السهم</th><th>الهيكل</th><th>القوة</th><th>اتجاه /30</th><th>زخم /30</th><th>نشاط /15</th><th>موقع /15</th><th>خصم تمدد</th>'
    + '</tr></thead><tbody>' + rowsA + '</tbody></table></div>'
    + '<p class="t-note">الدرجة = اتجاه 30 (السعر فوق متوسط 20 و50 جلسة وترتيبهم) + زخم 30 (عائد شهر و3 شهور) + نشاط 15 '
    + '(متوسط كمية 20 جلسة مقابل 100 جلسة) + موقع 15 (المسافة للمقاومة مقابل المسافة للدعم)، ونقص لو السهم ممتد فوق '
    + 'متوسط 20 جلسة بأكتر من 5%. الهيكل من آخر قمم وقيعان على الإقفالات.</p></div>'
    + '<div class="t-wrap t-rise"><h2 class="t-head">المستويات اللي السهم بيتداول حواليها</h2>'
    + '<div class="t-scroll"><table><thead><tr>'
    + '<th>السهم</th><th>السعر</th><th>مقاومة</th><th>دعم</th><th>عائد/مخاطرة</th><th>فيب 38.2%</th><th>فيب 61.8%</th><th>مكانه في المدى</th>'
    + '</tr></thead><tbody>' + rowsB + '</tbody></table></div>'
    + '<p class="t-note">المقاومة والدعم = أقرب قمة وقاع على إقفالات آخر 6 شهور، والنسبة جنب كل رقم هي المسافة من السعر الحالي. '
    + 'فيبوناتشي محسوب على مدى آخر 130 جلسة. «مكانه في المدى» = موقع السعر بين أدنى وأعلى سعر في سنة. '
    + 'دي أرقام للحالة الحالية، مش توصية شراء أو بيع.</p></div>'
    + gold;

  document.body.appendChild(wrap);
})();
