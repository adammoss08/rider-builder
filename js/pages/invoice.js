'use strict';
// Invoice builder. Money stored as integer cents (rateCents).
App.css(`
.pg-invoice .tot-table { width: 100%; max-width: 420px; margin-left: auto; border-collapse: collapse; }
.pg-invoice .tot-table td { padding: 4px 8px; border-bottom: 1px solid var(--line); }
.pg-invoice .tot-table td:last-child { text-align: right; font-variant-numeric: tabular-nums; }
.pg-invoice .tot-table tr.strong td { font-weight: 700; font-size: 1.1em; }
.pg-invoice .paper { background: #fff; color: #000; padding: 14mm; max-width: 210mm; margin-top: 12px; }
.inv-print { font: 10pt/1.4 Arial, Helvetica, sans-serif; color: #000; background: #fff; }
.inv-print h1 { margin: 0; font-size: 22pt; letter-spacing: .05em; }
.inv-print .inv-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; }
.inv-print .inv-head img { max-height: 22mm; max-width: 60mm; }
.inv-print .inv-cols { display: flex; gap: 10mm; margin: 6mm 0; }
.inv-print .inv-cols > div { flex: 1; white-space: pre-line; }
.inv-print .num { text-align: right; white-space: nowrap; }
.inv-print .inv-tot { margin-left: auto; width: 70mm; }
`);
(() => {
  const CATS = ['Audio', 'Lighting', 'Video', 'Staging', 'Backline', 'Rigging', 'Power', 'Transport', 'Production', 'Other'];
  const UNITS = ['day', 'show', 'each', 'km', 'hour', 'week'];
  const today = () => { const d = new Date(), p = (n) => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; };
  const addDays = (d, n) => { const x = new Date(d + 'T00:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
  const num = (v) => Number(v) || 0;

  App.invoiceTotals = (inv) => {
    inv = inv || {};
    const byCat = {};
    let lineCents = 0, crewCents = 0;
    for (const l of inv.lines || []) {
      const c = Math.round(num(l.qty) * num(l.rateCents));
      lineCents += c;
      const k = l.cat || 'Other';
      byCat[k] = (byCat[k] || 0) + c;
    }
    for (const r of inv.crew || []) crewCents += Math.round(num(r.qty) * num(r.days) * num(r.rateCents));
    const subtotal = lineCents + crewCents;
    const gst = inv.gstRegistered ? Math.round(subtotal * 0.1) : 0;
    const total = subtotal + gst;
    const deposit = Math.round((total * num(inv.depositPct)) / 100);
    return { lineCents, crewCents, byCat, subtotal, gst, total, deposit, balance: total - deposit };
  };

  function nextNumber() {
    let max = 0;
    for (const g of App.list()) { const m = /(\d+)\s*$/.exec(g.invoiceNumber || ''); if (m) max = Math.max(max, +m[1]); }
    return 'INV-' + String(max + 1).padStart(4, '0');
  }

  async function invoiceHtml(gig) {
    const inv = gig.invoice, t = App.invoiceTotals(inv), e = App.esc, m = App.money;
    const logo = await App.logoSrc(gig);
    const br = (s) => e(s).replace(/\n/g, '<br>');
    const lines = inv.lines || [];
    const cats = [...new Set(lines.map((l) => l.cat || 'Other'))];
    const rowsHtml = cats.map((c) => `<tr><th colspan="5" style="text-align:left">${e(c)}</th></tr>` +
      lines.filter((l) => (l.cat || 'Other') === c).map((l) => `<tr><td>${e(l.desc)}</td><td class="num">${num(l.qty)}</td><td>${e(l.unit)}</td><td class="num">${m(l.rateCents)}</td><td class="num">${m(Math.round(num(l.qty) * num(l.rateCents)))}</td></tr>`).join('') +
      `<tr><td colspan="4" class="num"><i>${e(c)} subtotal</i></td><td class="num">${m(t.byCat[c])}</td></tr>`).join('');
    const crew = inv.crew || [];
    const totRow = (k, v, strong) => `<tr${strong ? ' style="font-weight:bold"' : ''}><td>${k}</td><td class="num">${m(v)}</td></tr>`;
    return `<div class="inv-print">
<div class="inv-head"><div><h1>${inv.gstRegistered ? 'TAX INVOICE' : 'INVOICE'}</h1><div>No. ${e(inv.number)}<br>Issued ${e(inv.issueDate)}<br>Due ${e(inv.dueDate)}${inv.reference ? '<br>Ref / PO: ' + e(inv.reference) : ''}</div></div><img src="${e(logo)}" alt=""></div>
<div class="inv-cols"><div><b>From</b><br>${br(inv.from)}${inv.abn ? '<br>ABN ' + e(inv.abn) : ''}</div><div><b>Bill to</b><br>${br(inv.billTo)}${inv.billToAbn ? '<br>ABN ' + e(inv.billToAbn) : ''}</div></div>
${lines.length ? `<table class="p-table"><thead><tr><th>Description</th><th class="num">Qty</th><th>Unit</th><th class="num">Rate</th><th class="num">Amount</th></tr></thead><tbody>${rowsHtml}</tbody></table>` : ''}
${crew.length ? `<h3>Crew</h3><table class="p-table"><thead><tr><th>Role</th><th>Name</th><th class="num">Qty</th><th class="num">Days</th><th class="num">Rate / day</th><th class="num">Amount</th></tr></thead><tbody>${crew.map((r) => `<tr><td>${e(r.role)}</td><td>${e(r.name)}</td><td class="num">${num(r.qty)}</td><td class="num">${num(r.days)}</td><td class="num">${m(r.rateCents)}</td><td class="num">${m(Math.round(num(r.qty) * num(r.days) * num(r.rateCents)))}</td></tr>`).join('')}<tr><td colspan="5" class="num"><i>Crew subtotal</i></td><td class="num">${m(t.crewCents)}</td></tr></tbody></table>` : ''}
<table class="p-table inv-tot"><tbody>${totRow('Subtotal', t.subtotal)}${inv.gstRegistered ? totRow('GST (10%)', t.gst) : ''}${totRow('Total' + (inv.gstRegistered ? ' (inc. GST)' : ''), t.total, true)}${num(inv.depositPct) ? totRow(`Deposit due (${num(inv.depositPct)}%)`, t.deposit) + totRow('Balance', t.balance, true) : ''}</tbody></table>
${inv.payment ? `<h3>Payment details</h3><p>${br(inv.payment)}</p>` : ''}${inv.notes ? `<h3>Notes</h3><p>${br(inv.notes)}</p>` : ''}</div>`;
  }

  async function printInvoice(gig) {
    document.getElementById('print-root')?.remove();
    const root = App.h('div', { id: 'print-root' });
    root.innerHTML = await invoiceHtml(gig);
    document.body.append(root);
    document.body.classList.add('printing');
    window.addEventListener('afterprint', () => { root.remove(); document.body.classList.remove('printing'); }, { once: true });
    await Promise.all([...root.querySelectorAll('img')].map((i) => i.decode().catch(() => {})));
    window.print();
  }

  App.page({
    id: 'invoice', title: 'Invoice', order: 100, key: 'invoice',
    defaults: () => ({ number: nextNumber(), issueDate: today(), dueDate: addDays(today(), 14), from: 'ApexAV', abn: '', billTo: '', billToAbn: '', reference: '', gstRegistered: true, lines: [], crew: [], depositPct: 0, notes: '', payment: '' }),
    festival() {
      const L = (cat, desc, qty, unit, dollars) => ({ id: App.uid(), cat, desc, qty, unit, rateCents: Math.round(dollars * 100) });
      const C = (role, name, qty, days, dollars) => ({ id: App.uid(), role, name, qty, days, rateCents: Math.round(dollars * 100) });
      return {
        ...this.defaults(), number: 'INV-0001', abn: '00 000 000 000', billTo: 'Summer Festival Pty Ltd\nProduction Office\nMelbourne VIC', billToAbn: '11 111 111 111', reference: 'PO-2026-0412',
        lines: [
          L('Audio', 'FOH console package (digital desk, stage rack)', 1, 'show', 1800), L('Audio', 'Monitor console package (digital desk, stage rack)', 1, 'show', 1500),
          L('Audio', 'IEM / RF package (wireless mics + stereo IEMs)', 1, 'show', 1400), L('Audio', 'Microphone & DI package', 1, 'show', 950),
          L('Lighting', 'Lighting package (fixtures, console, haze)', 1, 'show', 3200), L('Backline', 'Backline package (drums, amps, keys)', 1, 'show', 2800),
          L('Video', 'LED screen & camera package', 1, 'show', 6500), L('Staging', 'Risers and drum riser', 1, 'show', 850),
          L('Transport', 'Equipment transport (truck + driver)', 400, 'km', 3.8), L('Production', 'Production advancing & coordination', 1, 'show', 900),
        ],
        crew: [C('Production manager', 'Adam Moss', 1, 1, 850), C('FOH engineer', '', 1, 1, 900), C('Monitor engineer', '', 1, 1, 850), C('RF tech', '', 1, 1, 750), C('LD', '', 1, 1, 800),
          C('Backline tech', '', 2, 1, 650), C('Stage manager', '', 1, 1, 700), C('Stagehand', '', 6, 1, 450)],
        depositPct: 50, notes: 'Payment terms: 14 days from invoice date. Deposit is due on acceptance; balance after the show.',
        payment: 'Account name: ApexAV\nBSB: 000-000\nAccount: 00000000\nReference: INV-0001',
      };
    },
    render(el, gig) {
      const inv = gig.invoice;
      inv.lines ||= []; inv.crew ||= [];
      const F = (k, label, o) => App.field(inv, k, { label, ...o });
      const totBox = App.h('div');
      const m = App.money;
      const upd = () => {
        const t = App.invoiceTotals(inv);
        const r = (k, v, cls) => App.h('tr', { class: cls }, App.h('td', {}, k), App.h('td', {}, m(v)));
        totBox.replaceChildren(App.h('table', { class: 'tot-table' }, App.h('tbody', {},
          Object.entries(t.byCat).map(([c, v]) => r(c, v)), r('Crew subtotal', t.crewCents), r('Subtotal', t.subtotal),
          inv.gstRegistered ? r('GST (10%)', t.gst) : null, r('Total', t.total, 'strong'),
          num(inv.depositPct) ? [r(`Deposit due (${num(inv.depositPct)}%)`, t.deposit), r('Balance', t.balance, 'strong')] : null)));
      };
      const rate = (key) => ({ key, label: 'Rate ($)', width: '110px', render: (row) => App.h('input', { type: 'number', step: '0.01', min: '0', 'aria-label': 'Rate in dollars', value: row[key] ? (row[key] / 100).toFixed(2) : '',
        oninput: (e) => { row[key] = Math.round(num(e.target.value) * 100); App.save(); showAmt(row); upd(); } }) });
      const amt = new WeakMap();
      const showAmt = (row) => { const s = amt.get(row); if (s) s.textContent = m(Math.round(num(row.qty) * num(row.rateCents))); };
      const tOpts = { onChange: upd, onCell: (row) => { showAmt(row); upd(); } };
      let linesTbl;
      const gen = App.h('button', { onclick: () => {
        const have = new Set(inv.lines.map((l) => (l.desc || '').toLowerCase()));
        let n = 0;
        for (const r of App.collectEquipment(gig)) {
          if (have.has(r.item.toLowerCase())) continue;
          inv.lines.push({ id: App.uid(), cat: CATS.includes(r.cat) ? r.cat : 'Other', desc: r.item, qty: r.qty, unit: 'each', rateCents: 0 }); n++;
        }
        App.save(); linesTbl.refresh(); upd();
        if (!n) alert('Nothing new to add from the rider.');
      } }, 'Generate lines from rider');
      linesTbl = App.table(inv.lines, [
        { key: 'cat', label: 'Category', type: 'select', options: CATS, width: '120px' }, { key: 'desc', label: 'Description' },
        { key: 'qty', label: 'Qty', type: 'number', width: '70px' }, { key: 'unit', label: 'Unit', list: UNITS, width: '90px' }, rate('rateCents'),
        { label: 'Amount', width: '100px', render: (row) => { const s = App.h('span'); amt.set(row, s); showAmt(row); return s; } },
      ], { ...tOpts, addLabel: 'Add line', newRow: () => ({ cat: 'Audio', desc: '', qty: 1, unit: 'each', rateCents: 0 }), extraButtons: gen, empty: 'No line items.' });
      const crewTbl = App.table(inv.crew, [
        { key: 'role', label: 'Role' }, { key: 'name', label: 'Name' }, { key: 'qty', label: 'Qty', type: 'number', width: '70px' }, { key: 'days', label: 'Days', type: 'number', width: '70px' }, rate('rateCents'),
      ], { ...tOpts, addLabel: 'Add crew', newRow: () => ({ role: '', name: '', qty: 1, days: 1, rateCents: 0 }), empty: 'No crew.' });
      const paper = App.h('div');
      el.append(
        App.card('Invoice details', null, App.grid(
          F('number', 'Invoice number'), F('issueDate', 'Issue date', { type: 'date' }), F('dueDate', 'Due date', { type: 'date' }), F('from', 'From'), F('abn', 'ABN'),
          F('billToAbn', 'Client ABN'), F('reference', 'Reference / PO'), F('depositPct', 'Deposit %', { type: 'number', min: 0, onChange: upd }),
          App.field(inv, 'gstRegistered', { type: 'checkbox', label: 'GST registered', onChange: upd }), F('billTo', 'Bill to', { type: 'textarea' }))),
        App.card('Line items', 'Rates are entered in dollars.', linesTbl), App.card('Crew', null, crewTbl),
        App.card('Totals', null, totBox),
        App.card('Payment & notes', null, App.grid(F('payment', 'Payment details', { type: 'textarea' }), F('notes', 'Notes', { type: 'textarea' }))),
        App.card('Print', 'Prints a clean A4 invoice (choose “Save as PDF” in the print dialog).', App.h('div', { class: 'row' },
          App.h('button', { onclick: async () => { paper.className = 'paper inv-wrap'; paper.innerHTML = await invoiceHtml(gig); } }, 'Preview'),
          App.h('button', { class: 'primary', onclick: () => printInvoice(gig) }, 'Print invoice')), paper));
      upd();
    },
  });
})();
