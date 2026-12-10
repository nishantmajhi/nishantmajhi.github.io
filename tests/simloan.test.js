"use strict";

const { test } = require("node:test");
const assert = require("node:assert/strict");
const { load, fakeDocument } = require("./harness");

/*
 * SimLoan's real script on a fake page: the three inputs preset, a canvas
 * that records the chart data each time it is asked to draw, and
 * DOMContentLoaded fired, which is what runs the first compute() in "Find
 * Tenure" mode. The page draws its own chart from `chartState`; the canvas
 * hands back no 2D context, so each draw stops once it has been recorded.
 */
function simloan({ principal = "500000", rate = "12", emi = "12000" } = {}) {
  const draws = [];
  let ctx;
  const document = fakeDocument({
    loanAmt: { value: principal },
    rateSlider: { value: rate },
    emiAmt: { value: emi },
    loanChart: {
      getContext() {
        const { labels, princArr, intArr } = ctx.$run("chartState");
        draws.push({ labels: [...labels], princArr: [...princArr], intArr: [...intArr] });
        return null;
      },
    },
  });
  const storage = new Map();
  const localStorage = {
    getItem: (k) => (storage.has(k) ? storage.get(k) : null),
    setItem: (k, v) => storage.set(k, String(v)),
  };
  const window = { matchMedia: () => ({ matches: false }) };
  ctx = load("SimLoan/script.js", { globals: { document, window, localStorage } });
  document.dispatch("DOMContentLoaded");
  const text = (id) => document.getElementById(id).textContent;
  const lastDraw = () => draws[draws.length - 1];
  const rows = () => document.getElementById("schedBody").children[0].children.map((tr) => tr.innerHTML);
  return { ctx, document, draws, text, lastDraw, rows };
}

/* An amortisation worked month by month, independent of the code under test. */
function amortise(principal, annualRate, emi) {
  const r = annualRate / 1200;
  let balance = principal;
  const payments = [];
  while (balance > 1e-6) {
    const interest = balance * r;
    const payment = Math.min(emi, balance + interest);
    payments.push(payment);
    balance = balance + interest - payment;
  }
  const total = payments.reduce((a, b) => a + b, 0);
  return { months: payments.length, total, interest: total - principal, last: payments[payments.length - 1] };
}

const lakh = (n) => "रू " + (n / 100000).toFixed(2) + " L";

test("the independent amortisation agrees with the textbook EMI", () => {
  // 5 lakh at 12% over 60 months is an EMI of 11,122.22; paying exactly that
  // clears the loan in 60 months.
  const { ctx } = simloan();
  const { emi } = ctx.calcEMI(500000, 12, 60);
  assert.ok(Math.abs(emi - 11122.22) < 0.01, `EMI ${emi}`);
  assert.equal(amortise(500000, 12, emi + 1e-9).months, 60);
});

test("regression: Find Tenure charges a part payment in the last month, not a full EMI", () => {
  const expected = amortise(500000, 12, 12000);
  assert.equal(expected.months, 55);
  assert.ok(expected.last < 12000 / 2, "the last month is well short of an EMI");

  // The page once charged 55 full EMIs of 12,000: रू 6.60 L.
  const page = simloan();
  assert.equal(page.text("mTenure"), "4 yrs 7 mo");
  assert.equal(page.text("mTotal"), lakh(expected.total));
  assert.notEqual(page.text("mTotal"), "रू 6.60 L");
  assert.equal(page.text("mInt"), lakh(expected.interest));
});

test("regression: the interest ratio is worked from the interest actually paid", () => {
  const expected = amortise(500000, 12, 12000);
  const ratio = ((expected.interest / 500000) * 100).toFixed(1) + "%";
  assert.equal(simloan().text("mRatio"), ratio);
});

test("regression: the schedule's last row pays off what is left and no more", () => {
  const expected = amortise(500000, 12, 12000);
  // The schedule once repaid more principal than was borrowed.
  const { ctx } = simloan();
  const rows = ctx.buildSchedule(500000, 12, 55, 12000);
  const paid = rows.reduce((s, r) => s + r.principal, 0);
  const last = rows[rows.length - 1];
  assert.ok(Math.abs(paid - 500000) < 1e-6, `principal repaid ${paid}`);
  assert.ok(Math.abs(last.emi - expected.last) < 1e-6, `last payment ${last.emi}`);
  assert.ok(Math.abs(last.balance) < 1e-6);
  assert.equal(last.pctPaid, 100);
});

test("the table shows the part payment in its last row", () => {
  const expected = amortise(500000, 12, 12000);
  const { rows } = simloan();
  const all = rows();
  assert.equal(all.length, 55);
  assert.match(all[54], new RegExp(`<td>रू ${Math.round(expected.last).toLocaleString("en-IN")}</td>`));
  assert.match(all[53], /<td>रू 12,000<\/td>/);
});

test("regression: switching theme in Find Tenure mode redraws the schedule that is on screen", () => {
  // It once redrew the hidden 60-month dial's loan instead.
  const page = simloan();
  const before = page.lastDraw();
  assert.equal(page.rows().length, 55);
  const drawn = page.draws.length;
  page.ctx.toggleTheme();
  assert.equal(page.draws.length, drawn + 1, "the chart is redrawn");
  assert.deepEqual(page.lastDraw(), before, "the redrawn chart is a different loan");
});

test("switching theme in Find EMI mode redraws the same schedule too", () => {
  const page = simloan();
  page.ctx.setMode("emi");
  const before = JSON.stringify(page.lastDraw());
  page.ctx.toggleTheme();
  assert.equal(JSON.stringify(page.lastDraw()), before);
});

test("Find EMI mode charges the textbook EMI for the dial's tenure", () => {
  const page = simloan();
  page.ctx.setMode("emi");
  const { emi } = page.ctx.calcEMI(500000, 12, 60);
  assert.equal(page.text("mEMI"), "रू " + Math.round(emi).toLocaleString("en-IN") + "/mo");
  assert.equal(page.text("mTotal"), lakh(emi * 60));
  assert.equal(page.rows().length, 60);
});

test("every schedule ends with nothing owed, in either mode", () => {
  const { ctx } = simloan();
  for (const [p, rate, months] of [[500000, 12, 60], [1000, 1, 1], [5000000, 36, 360], [250000, 7.5, 13]]) {
    const { emi } = ctx.calcEMI(p, rate, months);
    const rows = ctx.buildSchedule(p, rate, months, emi);
    assert.equal(rows.length, months);
    assert.ok(Math.abs(rows[months - 1].balance) < 1e-6);
  }
  for (const [p, rate, emi] of [[500000, 12, 12000], [100000, 18, 1600], [5000000, 1, 50000]]) {
    const months = ctx.calcTenure(p, rate, emi);
    const rows = ctx.buildSchedule(p, rate, months, emi);
    assert.equal(months, amortise(p, rate, emi).months);
    assert.ok(Math.abs(rows[months - 1].balance) < 1e-6);
    assert.ok(rows.every((r) => r.emi <= emi + 1e-9), "no month pays more than the EMI");
  }
});

test("an EMI that exactly fits a whole number of months is not given an extra one", () => {
  const { ctx } = simloan();
  for (const months of [12, 60, 120, 360]) {
    const { emi } = ctx.calcEMI(500000, 12, months);
    assert.equal(ctx.calcTenure(500000, 12, emi), months);
  }
});

test("an EMI that does not cover the first month's interest says so", () => {
  // 1% a month on 5 lakh is 5,000.
  const page = simloan({ emi: "5000" });
  assert.equal(page.ctx.calcTenure(500000, 12, 5000), null);
  assert.equal(page.text("emiHint"), "EMI must be above रू 5,000 to cover monthly interest.");
  for (const id of ["mInt", "mTotal", "mRatio", "mTenure"]) assert.equal(page.text(id), "-");
});

test("tenure is labelled in years and months", () => {
  const cases = [[12, "1 yr"], [13, "1 yr 1 mo"], [24, "2 yrs"], [11, "11 mo"], [55, "4 yrs 7 mo"]];
  for (const [months, label] of cases) {
    const { ctx } = simloan();
    const emi = ctx.calcEMI(500000, 12, months).emi;
    const page = simloan({ emi: String(emi) });
    assert.equal(page.text("mTenure"), label, `${months} months`);
  }
});

test("amounts are written in lakh and crore", () => {
  const { ctx } = simloan();
  assert.equal(ctx.fmt(99999), "रू 99,999");
  assert.equal(ctx.fmt(150000, true), "रू 1.50 L");
  assert.equal(ctx.fmt(25000000, true), "रू 2.50 Cr");
  assert.equal(ctx.fmtS(150000), "रू 1.5L");
  assert.equal(ctx.fmtS(12345678), "रू 1.2Cr");
});
