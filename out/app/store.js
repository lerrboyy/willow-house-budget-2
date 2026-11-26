// Willow House — state store.
// One job: state. Loads the seed from data.js into localStorage, keeps the
// live copy there, and answers every "how much" question the views ask so
// no view ever hard-codes a figure. All money math rounds to cents.
(function () {
  "use strict";

  var KEY = "willow-house-v1";
  var seed = window.WillowData;

  function clone(x) { return JSON.parse(JSON.stringify(x)); }

  function freshState() {
    return {
      month: "2026-11",
      envelopes: clone(seed.envelopes),
      bills: clone(seed.bills),
      goals: clone(seed.goals),
      transactions: clone(seed.transactions),
      nextTxn: 100
    };
  }

  function load() {
    try {
      var raw = window.localStorage.getItem(KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && parsed.transactions && parsed.envelopes) return parsed;
      }
    } catch (e) { /* corrupted storage: fall through to the seed */ }
    var state = freshState();
    save(state);
    return state;
  }

  function save(state) {
    try { window.localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* storage full/blocked: keep going in memory */ }
  }

  var state = load();

  function cents(n) { return Math.round(n * 100) / 100; }

  function txnsFor(month) {
    var list = (state.transactions[month] || []).slice();
    list.sort(function (a, b) {
      if (a.date < b.date) return 1;
      if (a.date > b.date) return -1;
      return a.id < b.id ? 1 : -1;
    });
    return list;
  }

  function monthSpent(month) {
    return cents(txnsFor(month).reduce(function (s, t) { return s + t.amount; }, 0));
  }

  function categoryTotals(month) {
    var totals = {};
    seed.envelopes.forEach(function (e) { totals[e.category] = 0; });
    txnsFor(month).forEach(function (t) {
      totals[t.category] = cents((totals[t.category] || 0) + t.amount);
    });
    return totals;
  }

  function assignedTotal() {
    return cents(state.envelopes.reduce(function (s, e) { return s + e.assigned; }, 0));
  }

  function goalsMonthlyTotal() {
    return cents(state.goals.reduce(function (s, g) { return s + g.monthly; }, 0));
  }

  // The hero number: take-home minus everything already given a job
  // (envelope assignments + this month's goal funding). With the seed it
  // is $6,850 - $4,652 - $400 = $1,798.
  function safeToSpend() {
    return cents(seed.family.takeHome - assignedTotal() - goalsMonthlyTotal());
  }

  function monthSaved(month) {
    return cents(seed.family.takeHome - monthSpent(month));
  }

  function billsDueTotal() {
    return cents(state.bills.filter(function (b) { return !b.paid; })
      .reduce(function (s, b) { return s + b.amount; }, 0));
  }

  function billsDueSoon() {
    return state.bills.filter(function (b) { return !b.paid; })
      .slice().sort(function (a, b) { return a.due < b.due ? -1 : 1; });
  }

  function topMerchants(month, n) {
    var byMerchant = {};
    txnsFor(month).forEach(function (t) {
      byMerchant[t.merchant] = cents((byMerchant[t.merchant] || 0) + t.amount);
    });
    return Object.keys(byMerchant).map(function (m) {
      return { merchant: m, total: byMerchant[m] };
    }).sort(function (a, b) { return b.total - a.total; }).slice(0, n || 5);
  }

  function addTransaction(txn) {
    var month = txn.date.slice(0, 7);
    if (!state.transactions[month]) state.transactions[month] = [];
    txn.id = "u" + (state.nextTxn++);
    txn.amount = cents(Math.abs(Number(txn.amount) || 0));
    state.transactions[month].push(txn);
    save(state);
    return txn;
  }

  function updateTransaction(id, month, fields) {
    var list = state.transactions[month] || [];
    var txn = list.find(function (t) { return t.id === id; });
    if (!txn) return null;
    if (fields.merchant !== undefined) txn.merchant = String(fields.merchant);
    if (fields.category !== undefined) txn.category = fields.category;
    if (fields.member !== undefined) txn.member = fields.member;
    if (fields.date !== undefined) txn.date = fields.date;
    if (fields.amount !== undefined) txn.amount = cents(Math.abs(Number(fields.amount) || 0));
    // A date change can move the row to the other month.
    var newMonth = txn.date.slice(0, 7);
    if (newMonth !== month) {
      state.transactions[month] = list.filter(function (t) { return t.id !== id; });
      if (!state.transactions[newMonth]) state.transactions[newMonth] = [];
      state.transactions[newMonth].push(txn);
    }
    save(state);
    return txn;
  }

  function deleteTransaction(id, month) {
    var list = state.transactions[month] || [];
    state.transactions[month] = list.filter(function (t) { return t.id !== id; });
    save(state);
  }

  function setEnvelopeAssigned(category, amount) {
    var env = state.envelopes.find(function (e) { return e.category === category; });
    if (!env) return;
    env.assigned = Math.max(0, cents(Number(amount) || 0));
    save(state);
  }

  function setEnvelopeRollover(category, on) {
    var env = state.envelopes.find(function (e) { return e.category === category; });
    if (!env) return;
    env.rollover = !!on;
    save(state);
  }

  // Paying a bill marks it paid and writes the matching ledger row, so the
  // bill list and the ledger can never drift apart. Undo reverses both.
  function payBill(id) {
    var bill = state.bills.find(function (b) { return b.id === id; });
    if (!bill || bill.paid) return null;
    bill.paid = true;
    var txn = addTransaction({
      date: "2026-11-26", merchant: bill.name, category: billCategory(bill),
      member: "Household", amount: bill.amount
    });
    bill.paidTxnId = txn.id;
    save(state);
    return txn;
  }

  function undoBill(id) {
    var bill = state.bills.find(function (b) { return b.id === id; });
    if (!bill || !bill.paid) return;
    bill.paid = false;
    if (bill.paidTxnId) {
      deleteTransaction(bill.paidTxnId, "2026-11");
      delete bill.paidTxnId;
    }
    save(state);
  }

  function billCategory(bill) {
    if (/rent/i.test(bill.name)) return "Rent";
    if (/power|water|internet/i.test(bill.name)) return "Utilities";
    if (/stream/i.test(bill.name)) return "Fun & Streaming";
    if (/music/i.test(bill.name)) return "Kids & School";
    if (/gym/i.test(bill.name)) return "Health";
    return "Household";
  }

  function addBill(bill) {
    bill.id = "bill-u" + (state.nextTxn++);
    bill.amount = cents(Math.abs(Number(bill.amount) || 0));
    bill.paid = false;
    bill.autopay = !!bill.autopay;
    state.bills.push(bill);
    save(state);
    return bill;
  }

  function addGoalFunds(id, amount) {
    var goal = state.goals.find(function (g) { return g.id === id; });
    if (!goal) return null;
    var add = cents(Math.abs(Number(amount) || 0));
    goal.saved = cents(Math.min(goal.target, goal.saved + add));
    save(state);
    return goal;
  }

  function addGoal(goal) {
    goal.id = "goal-u" + (state.nextTxn++);
    goal.saved = cents(Math.abs(Number(goal.saved) || 0));
    goal.target = Math.max(1, cents(Math.abs(Number(goal.target) || 0)));
    goal.monthly = cents(Math.abs(Number(goal.monthly) || 0));
    state.goals.push(goal);
    save(state);
    return goal;
  }

  function resetDemo() {
    state = freshState();
    save(state);
  }

  function setMonth(month) {
    if (seed.months.some(function (m) { return m.key === month; })) {
      state.month = month;
      save(state);
    }
  }

  function monthLabel(month) {
    var found = seed.months.find(function (m) { return m.key === month; });
    return found ? found.label : month;
  }

  function csvFor(month) {
    var rows = [["Date", "Merchant", "Category", "Member", "Amount (USD)"]];
    txnsFor(month).slice().reverse().forEach(function (t) {
      rows.push([t.date, '"' + t.merchant.replace(/"/g, '""') + '"', t.category, t.member, t.amount.toFixed(2)]);
    });
    return rows.map(function (r) { return r.join(","); }).join("\n");
  }

  window.WillowStore = {
    get state() { return state; },
    seed: seed,
    cents: cents,
    txnsFor: txnsFor,
    monthSpent: monthSpent,
    categoryTotals: categoryTotals,
    assignedTotal: assignedTotal,
    goalsMonthlyTotal: goalsMonthlyTotal,
    safeToSpend: safeToSpend,
    monthSaved: monthSaved,
    billsDueTotal: billsDueTotal,
    billsDueSoon: billsDueSoon,
    topMerchants: topMerchants,
    addTransaction: addTransaction,
    updateTransaction: updateTransaction,
    deleteTransaction: deleteTransaction,
    setEnvelopeAssigned: setEnvelopeAssigned,
    setEnvelopeRollover: setEnvelopeRollover,
    payBill: payBill,
    undoBill: undoBill,
    addBill: addBill,
    addGoalFunds: addGoalFunds,
    addGoal: addGoal,
    resetDemo: resetDemo,
    setMonth: setMonth,
    monthLabel: monthLabel,
    csvFor: csvFor
  };
})();
