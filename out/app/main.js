// Willow House — app boot.
// One job: the app shell. Hash router, nav state, month switcher, and one
// delegated event handler for every button and form the views render.
// Nothing here knows a dollar figure; the store answers those.
(function () {
  "use strict";

  var S = window.WillowStore;
  var V = window.WillowViews;
  var D = window.WillowData;

  var ROUTES = {
    "": V.renderDashboard,
    "/": V.renderDashboard,
    "/transactions": V.renderTransactions,
    "/budgets": V.renderBudgets,
    "/bills": V.renderBills,
    "/goals": V.renderGoals,
    "/reports": V.renderReports
  };

  function currentRoute() {
    var hash = window.location.hash || "#/";
    var path = hash.slice(1);
    return ROUTES[path] ? path : "/";
  }

  function render() {
    var view = document.getElementById("view");
    var path = currentRoute();
    view.innerHTML = (ROUTES[path] || V.renderDashboard)();
    document.querySelectorAll("#main-nav a").forEach(function (a) {
      var target = a.getAttribute("href").slice(1) || "/";
      a.setAttribute("aria-current", target === path ? "page" : "false");
      a.classList.toggle("active", target === path);
    });
    var switcher = document.getElementById("month-switch");
    if (switcher) switcher.value = S.state.month;
    document.title = "Willow House — " + S.monthLabel(S.state.month) + " budget";
  }

  function formValues(form) {
    var out = {};
    new window.FormData(form).forEach(function (v, k) { out[k] = v; });
    return out;
  }

  function handleForm(form) {
    var kind = form.getAttribute("data-form");
    var vals = formValues(form);

    if (kind === "add-txn") {
      var editingId = vals.editingId;
      var fields = {
        date: vals.date, merchant: vals.merchant.trim(),
        category: vals.category, member: vals.member,
        amount: Number(vals.amount)
      };
      if (!fields.merchant || !(fields.amount > 0)) return;
      if (editingId) {
        S.updateTransaction(editingId, S.state.month, fields);
      } else {
        S.addTransaction(fields);
      }
      form.reset();
      var hidden = form.querySelector('input[name="editingId"]');
      if (hidden) hidden.value = "";
      var note = form.querySelector('[data-role="edit-note"]');
      if (note) note.textContent = "";
      var btn = form.querySelector('button[type="submit"]');
      if (btn) btn.textContent = "Add transaction";
      render();
      return;
    }

    if (kind === "txn-filter") {
      V.setTxnFilter({ q: vals.q || "", category: vals.category, member: vals.member, sort: vals.sort });
      render();
      // Keep the focus in the search box after a filter re-render.
      var box = document.querySelector('input[name="q"]');
      if (box && document.activeElement !== box) { box.focus(); box.setSelectionRange(box.value.length, box.value.length); }
      return;
    }

    if (kind === "envelope") {
      S.setEnvelopeAssigned(form.getAttribute("data-category"), Number(vals.assigned));
      render();
      return;
    }

    if (kind === "add-bill") {
      S.addBill({ name: vals.name.trim(), amount: Number(vals.amount), due: vals.due, autopay: !!vals.autopay });
      render();
      return;
    }

    if (kind === "add-funds") {
      S.addGoalFunds(form.getAttribute("data-goal"), Number(vals.amount));
      render();
      return;
    }

    if (kind === "add-goal") {
      S.addGoal({
        name: vals.name.trim(), target: Number(vals.target),
        saved: Number(vals.saved) || 0, monthly: Number(vals.monthly) || 0,
        note: "A new jar for the family"
      });
      render();
      return;
    }
  }

  function downloadCsv() {
    var month = S.state.month;
    var blob = new window.Blob([S.csvFor(month)], { type: "text/csv;charset=utf-8" });
    var url = window.URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = "willow-house-" + month + ".csv";
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);
  }

  function handleClick(ev) {
    var el = ev.target.closest("[data-action]");
    if (!el) return;
    var action = el.getAttribute("data-action");

    if (action === "delete-txn") {
      S.deleteTransaction(el.getAttribute("data-id"), el.getAttribute("data-month"));
      render();
      return;
    }
    if (action === "edit-txn") {
      var id = el.getAttribute("data-id");
      var month = el.getAttribute("data-month");
      var txn = S.txnsFor(month).find(function (t) { return t.id === id; });
      if (!txn) return;
      var form = document.getElementById("ledger-form");
      if (!form) return;
      form.querySelector('input[name="date"]').value = txn.date;
      form.querySelector('input[name="merchant"]').value = txn.merchant;
      form.querySelector('select[name="category"]').value = txn.category;
      form.querySelector('select[name="member"]').value = txn.member;
      form.querySelector('input[name="amount"]').value = txn.amount;
      form.querySelector('input[name="editingId"]').value = txn.id;
      var btn = form.querySelector('button[type="submit"]');
      if (btn) btn.textContent = "Save changes";
      var note = form.querySelector('[data-role="edit-note"]');
      if (note) note.textContent = "Editing “" + txn.merchant + "” — save or add a new one below.";
      form.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    if (action === "pay-bill") {
      S.payBill(el.getAttribute("data-id"));
      render();
      return;
    }
    if (action === "undo-bill") {
      S.undoBill(el.getAttribute("data-id"));
      render();
      return;
    }
    if (action === "export-csv") {
      downloadCsv();
      return;
    }
    if (action === "reset-demo") {
      if (window.confirm("Reset Willow House back to the Alvarez family's November data? Your changes will be lost.")) {
        S.resetDemo();
        render();
      }
      return;
    }
  }

  function handleChange(ev) {
    var el = ev.target;
    if (el.id === "month-switch") {
      S.setMonth(el.value);
      render();
      return;
    }
    if (el.getAttribute("data-action") === "toggle-rollover") {
      S.setEnvelopeRollover(el.getAttribute("data-category"), el.checked);
      return;
    }
    // Live-apply the transaction filters as the user types or picks.
    var form = el.closest('form[data-form="txn-filter"]');
    if (form) {
      var vals = formValues(form);
      V.setTxnFilter({ q: vals.q || "", category: vals.category, member: vals.member, sort: vals.sort });
      render();
      var box = document.querySelector('input[name="q"]');
      if (box && el.name === "q") { box.focus(); box.setSelectionRange(box.value.length, box.value.length); }
    }
  }

  function boot() {
    var view = document.getElementById("view");
    view.addEventListener("submit", function (ev) {
      ev.preventDefault();
      handleForm(ev.target);
    });
    view.addEventListener("click", handleClick);
    view.addEventListener("change", handleChange);
    view.addEventListener("input", handleChange);
    var switcher = document.getElementById("month-switch");
    if (switcher) {
      switcher.addEventListener("change", handleChange);
    }
    var resetBtn = document.getElementById("reset-demo");
    if (resetBtn) resetBtn.addEventListener("click", handleClick);
    window.addEventListener("hashchange", render);
    render();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
