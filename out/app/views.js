// Willow House — page renderers.
// One job: pages. Each renderer builds its section from the store, so every
// number on screen comes from the same ledger. Nothing here hard-codes a
// figure: month headings use the live month label, the donut legend lists
// every slice with dollars and percent, and "recent spending" shows
// expenses only (the ledger holds expenses; income is shown separately).
(function () {
  "use strict";

  var S = window.WillowStore;
  var D = window.WillowData;
  var C = window.WillowCharts;
  var money = D.money;
  var esc = C.esc;

  // Filter/sort state for the Transactions page, kept here so a re-render
  // after an add/delete does not lose what the user typed.
  var txnFilter = { q: "", category: "all", member: "all", sort: "date-desc" };

  function setTxnFilter(patch) {
    Object.keys(patch).forEach(function (k) { txnFilter[k] = patch[k]; });
  }

  function categoryOptions(selected) {
    var opts = '<option value="all">All categories</option>';
    S.seed.envelopes.forEach(function (e) {
      opts += '<option value="' + esc(e.category) + '"' + (selected === e.category ? " selected" : "") + ">" + esc(e.category) + "</option>";
    });
    return opts;
  }

  function memberOptions(selected) {
    var opts = '<option value="all">Everyone</option>';
    ["Maya", "Dan", "Sofia", "Leo", "Household"].forEach(function (m) {
      opts += '<option value="' + m + '"' + (selected === m ? " selected" : "") + ">" + m + "</option>";
    });
    return opts;
  }

  function txnRows(list, month, withActions) {
    var balance = 0;
    var rows = list.map(function (t) {
      balance = S.cents(balance + t.amount);
      var actions = withActions
        ? '<td class="row-actions" data-label="Actions"><button type="button" class="btn small" data-action="edit-txn" data-id="' + t.id + '" data-month="' + month + '">Edit</button> ' +
          '<button type="button" class="btn small danger" data-action="delete-txn" data-id="' + t.id + '" data-month="' + month + '">Delete</button></td>'
        : "";
      return '<tr><td data-label="Date">' + esc(t.date) + '</td><td data-label="Where">' + esc(t.merchant) + '</td><td data-label="Category">' + esc(t.category) + '</td><td data-label="Who">' +
        esc(t.member) + '</td><td class="num" data-label="Amount">' + money(t.amount) + "</td>" + actions + "</tr>";
    });
    return { html: rows.join(""), count: list.length };
  }

  function quickAddForm(idPrefix) {
    return '<form id="' + idPrefix + '-form" class="quick-add" data-form="add-txn">' +
      '<h3>Add a transaction</h3>' +
      '<div class="form-grid">' +
      '<label>Date <input type="date" name="date" value="2026-11-26" required></label>' +
      '<label>Where <input type="text" name="merchant" placeholder="e.g. GreenMart" required maxlength="80"></label>' +
      '<label>Category <select name="category">' +
      S.seed.envelopes.map(function (e) { return '<option value="' + esc(e.category) + '">' + esc(e.category) + "</option>"; }).join("") +
      "</select></label>" +
      '<label>Who <select name="member">' +
      ["Maya", "Dan", "Sofia", "Leo", "Household"].map(function (m) { return "<option>" + m + "</option>"; }).join("") +
      "</select></label>" +
      '<label>Amount ($) <input type="number" name="amount" min="0.01" step="0.01" placeholder="0.00" required></label>' +
      "</div>" +
      '<input type="hidden" name="editingId" value="">' +
      '<p><button class="btn primary" type="submit">Add transaction</button> ' +
      '<span class="muted" data-role="edit-note"></span></p>' +
      "</form>";
  }

  // ---- Dashboard ---------------------------------------------------------
  function renderDashboard() {
    var st = S.state;
    var month = st.month;
    var label = S.monthLabel(month);
    var spent = S.monthSpent(month);
    var saved = S.monthSaved(month);
    var safe = S.safeToSpend();
    var totals = S.categoryTotals(month);
    var parts = S.seed.envelopes.map(function (e, i) {
      return { label: e.category, value: totals[e.category] || 0, color: C.palette[i % C.palette.length] };
    }).filter(function (p) { return p.value > 0; });
    var legend = parts.map(function (p) {
      var pct = spent > 0 ? (p.value / spent) * 100 : 0;
      return '<li><span class="dot" style="background:' + p.color + '"></span>' + esc(p.label) +
        ' <span class="legend-val"><strong>' + money(p.value) + "</strong> <span class=\"muted\">" + pct.toFixed(1) + "%</span></span></li>";
    }).join("");

    var glance = S.seed.envelopes.map(function (e) {
      var sp = totals[e.category] || 0;
      var pct = e.assigned > 0 ? Math.round((sp / e.assigned) * 100) : 0;
      return '<li><span>' + esc(e.category) + '</span><span class="muted">' + money(sp) + " of " + money(e.assigned) +
        " · " + pct + "%</span>" + C.envelopeBar(sp, e.assigned) + "</li>";
    }).join("");

    var dueSoon = S.billsDueSoon();
    var billsHtml = dueSoon.length === 0
      ? "<p>Every November bill is paid. Nice work, Alvarez family.</p>"
      : "<ul class=\"bill-list\">" + dueSoon.map(function (b) {
          return "<li><span><strong>" + esc(b.name) + "</strong><br><span class=\"muted\">Due " + esc(b.due) + (b.autopay ? " · autopay" : "") +
            "</span></span><span><strong>" + money(b.amount) + "</strong> " +
            '<button type="button" class="btn small primary" data-action="pay-bill" data-id="' + b.id + '">Pay</button></span></li>';
        }).join("") + "</ul><p>Still due in total: <strong>" + money(S.billsDueTotal()) + "</strong></p>";

    var goalsHtml = '<ul class="goal-list">' + st.goals.map(function (g) {
      return '<li><span class="goal-ring">' + C.ring(g.saved / g.target, 84) + "</span><span><strong>" + esc(g.name) +
        "</strong><br>" + money(g.saved) + " of " + money(g.target) + ' · ' + money(g.monthly) + '/month</span></li>';
    }).join("") + "</ul>";

    var recent = S.txnsFor(month).slice(0, 8);
    var recentRows = txnRows(recent, month, false);

    return '<section class="hero" aria-labelledby="hero-title">' +
      '<p class="eyebrow">Welcome home, Alvarez family</p>' +
      '<h1 id="hero-title">Safe to Spend</h1>' +
      '<p class="hero-number">' + money(safe) + "</p>" +
      '<p class="hero-note">Take-home ' + money(D.family.takeHome) + " minus " + money(S.assignedTotal()) +
      " assigned to envelopes and " + money(S.goalsMonthlyTotal()) + " to savings goals. " +
      "If it is in this number, the house can afford it.</p>" +
      "</section>" +
      '<section class="stat-row" aria-label="Month summary">' +
      '<div class="stat"><span>Income · ' + esc(label) + "</span><strong>" + money(D.family.takeHome) + "</strong></div>" +
      '<div class="stat"><span>Spent · ' + esc(label) + "</span><strong>" + money(spent) + "</strong></div>" +
      '<div class="stat"><span>Saved · ' + esc(label) + "</span><strong>" + money(saved) + "</strong></div>" +
      '<div class="stat"><span>Transactions</span><strong>' + S.txnsFor(month).length + "</strong></div>" +
      "</section>" +
      '<div class="grid-2">' +
      '<section class="card" aria-labelledby="map-title"><h2 id="map-title">Where ' + esc(label) + "’s money went</h2>" +
      '<div class="donut-wrap">' + C.donut(parts, spent, 240) + '<ul class="legend">' + legend + "</ul></div>" +
      '<p class="muted">The slices add up to ' + money(spent) + " — the month's spending, straight from the ledger.</p></section>" +
      '<section class="card" aria-labelledby="env-title"><h2 id="env-title">Envelopes at a glance</h2><ul class="env-glance">' + glance + "</ul>" +
      '<p><a class="btn" href="#/budgets">Open all envelopes</a></p></section>' +
      "</div>" +
      '<div class="grid-2">' +
      '<section class="card" aria-labelledby="bills-title"><h2 id="bills-title">Bills due soon</h2>' + billsHtml +
      '<p><a class="btn" href="#/bills">See all bills</a></p></section>' +
      '<section class="card" aria-labelledby="goals-title"><h2 id="goals-title">Savings jars</h2>' + goalsHtml +
      '<p><a class="btn" href="#/goals">Open goals</a></p></section>' +
      "</div>" +
      '<section class="card" aria-labelledby="recent-title"><h2 id="recent-title">Recent spending</h2>' +
      '<div class="table-wrap"><table><thead><tr><th>Date</th><th>Where</th><th>Category</th><th>Who</th><th class="num">Amount</th></tr></thead>' +
      "<tbody>" + recentRows.html + "</tbody></table></div>" +
      '<p><a class="btn" href="#/transactions">See the full ledger</a></p></section>' +
      quickAddForm("quick");
  }

  // ---- Transactions ------------------------------------------------------
  function renderTransactions() {
    var st = S.state;
    var month = st.month;
    var label = S.monthLabel(month);
    var all = S.txnsFor(month);
    var q = txnFilter.q.trim().toLowerCase();
    var list = all.filter(function (t) {
      if (txnFilter.category !== "all" && t.category !== txnFilter.category) return false;
      if (txnFilter.member !== "all" && t.member !== txnFilter.member) return false;
      if (q && (t.merchant.toLowerCase().indexOf(q) === -1 && t.category.toLowerCase().indexOf(q) === -1)) return false;
      return true;
    });
    if (txnFilter.sort === "date-asc") list = list.slice().reverse();
    if (txnFilter.sort === "amount-desc") list = list.slice().sort(function (a, b) { return b.amount - a.amount; });
    if (txnFilter.sort === "amount-asc") list = list.slice().sort(function (a, b) { return a.amount - b.amount; });
    var shown = txnRows(list, month, true);
    var shownTotal = S.cents(list.reduce(function (s, t) { return s + t.amount; }, 0));

    return '<section class="card"><h1>Transactions — ' + esc(label) + "</h1>" +
      '<p class="muted">' + all.length + " transactions · " + money(S.monthSpent(month)) + " spent · " +
      money(D.family.takeHome) + " take-home. Use the month switcher in the header to see October.</p>" +
      '<form class="filters" data-form="txn-filter">' +
      '<label>Search <input type="search" name="q" value="' + esc(txnFilter.q) + '" placeholder="Merchant or category"></label>' +
      '<label>Category <select name="category">' + categoryOptions(txnFilter.category) + "</select></label>" +
      '<label>Who <select name="member">' + memberOptions(txnFilter.member) + "</select></label>" +
      '<label>Sort <select name="sort">' +
      '<option value="date-desc"' + (txnFilter.sort === "date-desc" ? " selected" : "") + ">Newest first</option>" +
      '<option value="date-asc"' + (txnFilter.sort === "date-asc" ? " selected" : "") + ">Oldest first</option>" +
      '<option value="amount-desc"' + (txnFilter.sort === "amount-desc" ? " selected" : "") + ">Largest amount</option>" +
      '<option value="amount-asc"' + (txnFilter.sort === "amount-asc" ? " selected" : "") + ">Smallest amount</option>" +
      "</select></label></form>" +
      '<div class="table-wrap stacked"><table><thead><tr><th>Date</th><th>Where</th><th>Category</th><th>Who</th><th class="num">Amount</th><th>Actions</th></tr></thead>' +
      "<tbody>" + (shown.html || '<tr><td colspan="6">No transactions match. Try clearing the search.</td></tr>') + "</tbody></table></div>" +
      '<p>Showing <strong>' + shown.count + "</strong> of " + all.length + " · shown total <strong>" + money(shownTotal) + "</strong> · " +
      'running total for the month <strong>' + money(S.monthSpent(month)) + "</strong></p>" +
      '<p><button type="button" class="btn" data-action="export-csv">Download CSV for ' + esc(label) + "</button></p>" +
      "</section>" + quickAddForm("ledger");
  }

  // ---- Budgets -----------------------------------------------------------
  function renderBudgets() {
    var st = S.state;
    var month = st.month;
    var label = S.monthLabel(month);
    var totals = S.categoryTotals(month);
    var cards = st.envelopes.map(function (e) {
      var spent = totals[e.category] || 0;
      var left = S.cents(e.assigned - spent);
      var pct = e.assigned > 0 ? (spent / e.assigned) * 100 : 0;
      var warn = pct > 100
        ? '<p class="warn">Over by ' + money(-left) + " — " + Math.round(pct - 100) + "% past the envelope.</p>"
        : Math.round(pct) === 100 ? '<p class="warn soft">Fully used — right on budget.</p>'
        : pct > 85 ? '<p class="warn soft">Nearly there — ' + Math.round(pct) + "% used.</p>" : "";
      return '<article class="card envelope"><h2>' + esc(e.category) + "</h2>" +
        '<p class="big">' + money(spent) + ' <span class="muted">of ' + money(e.assigned) + "</span></p>" +
        C.envelopeBar(spent, e.assigned) +
        '<p>' + (left >= 0 ? money(left) + " left" : money(-left) + " over") + " · " + Math.round(pct) + "% used</p>" + warn +
        '<p class="muted">' + esc(e.note) + "</p>" +
        '<form class="env-edit" data-form="envelope" data-category="' + esc(e.category) + '">' +
        '<label>Assigned ($) <input type="number" name="assigned" min="0" step="1" value="' + e.assigned + '"></label> ' +
        '<button class="btn small" type="submit">Save</button> ' +
        '<label class="roll"><input type="checkbox" name="rollover" data-action="toggle-rollover" data-category="' + esc(e.category) + '"' +
        (e.rollover ? " checked" : "") + "> Roll over leftover</label></form></article>";
    }).join("");

    return '<section><h1>Envelopes — ' + esc(label) + "</h1>" +
      '<p>Give every dollar a job before the month starts. Assigned in total: <strong>' + money(S.assignedTotal()) +
      "</strong> of " + money(D.family.takeHome) + " take-home. Spent is counted from the ledger, so it can never disagree with it.</p>" +
      '<div class="env-grid">' + cards + "</div></section>";
  }

  // ---- Bills -------------------------------------------------------------
  function renderBills() {
    var st = S.state;
    var unpaid = st.bills.filter(function (b) { return !b.paid; });
    var paid = st.bills.filter(function (b) { return b.paid; });
    function billRow(b) {
      var action = b.paid
        ? '<button type="button" class="btn small" data-action="undo-bill" data-id="' + b.id + '">Undo</button>'
        : '<button type="button" class="btn small primary" data-action="pay-bill" data-id="' + b.id + '">Pay</button>';
      return "<li><span><strong>" + esc(b.name) + "</strong><br><span class=\"muted\">Due " + esc(b.due) +
        (b.autopay ? " · autopay" : " · manual") + "</span></span><span><strong>" + money(b.amount) + "</strong> " +
        (b.paid ? '<span class="paid-tag">Paid</span> ' : "") + action + "</span></li>";
    }
    return '<section><h1>Bills</h1>' +
      '<p class="muted">The fixed November 2026 set — these are this month’s recurring bills, so there is no month switcher here. ' +
      "Paying a bill writes the matching row into the ledger; Undo takes it back out.</p>" +
      '<section class="card"><h2>Still due — ' + unpaid.length + " bills · " + money(S.billsDueTotal()) + "</h2>" +
      (unpaid.length ? '<ul class="bill-list">' + unpaid.map(billRow).join("") + "</ul>" : "<p>All bills are paid.</p>") + "</section>" +
      '<section class="card"><h2>Paid — ' + paid.length + " bills</h2>" +
      (paid.length ? '<ul class="bill-list">' + paid.map(billRow).join("") + "</ul>" : "<p>Nothing paid yet.</p>") + "</section>" +
      '<section class="card"><h2>Add a bill</h2>' +
      '<form class="quick-add" data-form="add-bill"><div class="form-grid">' +
      '<label>Bill name <input type="text" name="name" placeholder="e.g. Piano lessons" required maxlength="80"></label>' +
      '<label>Amount ($) <input type="number" name="amount" min="0.01" step="0.01" required></label>' +
      '<label>Due date <input type="date" name="due" value="2026-11-28" required></label>' +
      '<label class="check"><input type="checkbox" name="autopay"> Autopay</label>' +
      '</div><p><button class="btn primary" type="submit">Add bill</button></p></form></section>' +
      "</section>";
  }

  // ---- Goals -------------------------------------------------------------
  function renderGoals() {
    var st = S.state;
    var jars = st.goals.map(function (g) {
      var pct = g.saved / g.target;
      var remaining = S.cents(g.target - g.saved);
      var monthsLeft = g.monthly > 0 ? Math.ceil(remaining / g.monthly) : null;
      return '<article class="card goal"><div class="goal-head">' + C.ring(pct, 110) +
        "<div><h2>" + esc(g.name) + "</h2><p class=\"muted\">" + esc(g.note) + "</p>" +
        "<p><strong>" + money(g.saved) + "</strong> of " + money(g.target) + " · " + money(remaining) + " to go" +
        (monthsLeft !== null ? " · about " + monthsLeft + " months at " + money(g.monthly) + "/month" : "") + "</p></div></div>" +
        '<form class="fund" data-form="add-funds" data-goal="' + g.id + '">' +
        '<label>Add funds ($) <input type="number" name="amount" min="1" step="1" value="50" required></label> ' +
        '<button class="btn small primary" type="submit">Add funds</button></form></article>';
    }).join("");
    var totalSaved = S.cents(st.goals.reduce(function (s, g) { return s + g.saved; }, 0));
    var totalTarget = S.cents(st.goals.reduce(function (s, g) { return s + g.target; }, 0));

    return '<section><h1>Savings goals</h1>' +
      '<p>' + money(totalSaved) + " saved across " + st.goals.length + " jars, toward " + money(totalTarget) +
      ". Funding them costs " + money(S.goalsMonthlyTotal()) + " a month — that is the goals slice of Safe to Spend.</p>" +
      '<div class="goal-grid">' + jars + "</div>" +
      '<section class="card"><h2>Start a new jar</h2>' +
      '<form class="quick-add" data-form="add-goal"><div class="form-grid">' +
      '<label>Goal name <input type="text" name="name" placeholder="e.g. New bikes" required maxlength="60"></label>' +
      '<label>Target ($) <input type="number" name="target" min="1" step="1" required></label>' +
      '<label>Saved so far ($) <input type="number" name="saved" min="0" step="1" value="0"></label>' +
      '<label>Monthly ($) <input type="number" name="monthly" min="0" step="1" value="25"></label>' +
      '</div><p><button class="btn primary" type="submit">Create goal</button></p></form></section>' +
      "</section>";
  }

  // ---- Reports -----------------------------------------------------------
  function renderReports() {
    var st = S.state;
    var month = st.month;
    var label = S.monthLabel(month);
    var spent = S.monthSpent(month);
    var totals = S.categoryTotals(month);
    var breakdown = S.seed.envelopes.map(function (e) {
      var sp = totals[e.category] || 0;
      var pct = spent > 0 ? (sp / spent) * 100 : 0;
      return "<tr><td>" + esc(e.category) + "</td><td class=\"num\">" + money(e.assigned) + "</td><td class=\"num\">" + money(sp) +
        "</td><td class=\"num\">" + money(S.cents(e.assigned - sp)) + '</td><td class="num">' + pct.toFixed(1) + "%</td></tr>";
    }).join("");

    var merchants = S.topMerchants(month, 5).map(function (m, i) {
      return "<li><span>" + (i + 1) + ". " + esc(m.merchant) + "</span><strong>" + money(m.total) + "</strong></li>";
    }).join("");

    // Insights, written from the live numbers — nothing here is typed in.
    var insights = [];
    var dining = S.seed.envelopes.find(function (e) { return e.category === "Dining Out"; });
    var diningSpent = totals["Dining Out"] || 0;
    if (diningSpent > dining.assigned) {
      var over = S.cents(diningSpent - dining.assigned);
      var overPct = Math.round(((diningSpent / dining.assigned) - 1) * 100);
      insights.push("Dining Out is " + overPct + "% over its envelope (" + money(over) + " past " + money(dining.assigned) +
        "). One home-cooked dinner a week would cover it.");
    }
    var biggest = S.seed.envelopes.map(function (e) { return { c: e.category, v: totals[e.category] || 0 }; })
      .sort(function (a, b) { return b.v - a.v; })[0];
    if (biggest) {
      insights.push(biggest.c + " is the biggest slice at " + money(biggest.v) + " — " +
        (spent > 0 ? Math.round((biggest.v / spent) * 100) : 0) + "% of everything spent in " + label + ".");
    }
    var saved = S.monthSaved(month);
    insights.push("The family kept " + money(saved) + " of its " + money(D.family.takeHome) + " take-home in " + label +
      " — a " + Math.round((saved / D.family.takeHome) * 100) + "% savings rate.");
    var other = month === "2026-11" ? "2026-10" : "2026-11";
    var diff = S.cents(spent - S.monthSpent(other));
    insights.push("Spending is " + money(Math.abs(diff)) + (diff <= 0 ? " lower" : " higher") + " than in " +
      S.monthLabel(other) + " (" + money(S.monthSpent(other)) + ").");
    var topTxn = S.txnsFor(month).filter(function (t) { return t.category !== "Rent"; })
      .sort(function (a, b) { return b.amount - a.amount; })[0];
    if (topTxn) {
      insights.push("Biggest single purchase besides rent: " + esc(topTxn.merchant) + " at " + money(topTxn.amount) + " on " + esc(topTxn.date) + ".");
    }

    return '<section><h1>Reports — ' + esc(label) + "</h1>" +
      '<section class="card"><h2>Income vs spending — last 6 months</h2>' +
      C.trendBars(S.seed.history, 560, 220) +
      '<p class="muted"><span class="dot" style="background:#7ba05b"></span> Income &nbsp; <span class="dot" style="background:#d96c3f"></span> Spending · ' +
      "October and November match the ledger exactly.</p></section>" +
      '<section class="card"><h2>Where the money went — ' + esc(label) + "</h2>" +
      '<div class="table-wrap"><table><thead><tr><th>Category</th><th class="num">Assigned</th><th class="num">Spent</th><th class="num">Left</th><th class="num">Share</th></tr></thead>' +
      "<tbody>" + breakdown + '</tbody></table></div>' +
      '<p>Total spent in ' + esc(label) + ": <strong>" + money(spent) + "</strong> · take-home " + money(D.family.takeHome) + "</p></section>" +
      '<div class="grid-2">' +
      '<section class="card"><h2>Top merchants — ' + esc(label) + "</h2><ol class=\"top-list\">" + merchants + "</ol></section>" +
      '<section class="card"><h2>What the numbers say</h2><ul class="insights">' +
      insights.map(function (s) { return "<li>" + s + "</li>"; }).join("") + "</ul></section>" +
      "</div>" +
      '<p><button type="button" class="btn primary" data-action="export-csv">Download ' + esc(label) + ' as CSV</button></p>' +
      "</section>";
  }

  window.WillowViews = {
    renderDashboard: renderDashboard,
    renderTransactions: renderTransactions,
    renderBudgets: renderBudgets,
    renderBills: renderBills,
    renderGoals: renderGoals,
    renderReports: renderReports,
    setTxnFilter: setTxnFilter,
    getTxnFilter: function () { return txnFilter; }
  };
})();
