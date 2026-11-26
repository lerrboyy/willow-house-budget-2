// Willow House — seed data for the Alvarez family household budget.
// One job: the data. Every figure the site shows is derived from this file
// (via the store), so the ledger, the envelopes, the bills and the reports
// always agree with each other. Money is stored in dollars as numbers with
// at most two decimals; formatting lives in the `money` helper below.
(function () {
  "use strict";

  var FAMILY = {
    name: "The Alvarez family",
    home: "Willow House",
    members: ["Maya", "Dan", "Sofia", "Leo"],
    // Monthly take-home pay: Maya $3,900 + Dan $2,950.
    takeHome: 6850,
    incomeParts: [
      { who: "Maya — teacher, take-home", amount: 3900 },
      { who: "Dan — mechanic, take-home", amount: 2950 }
    ]
  };

  // Months the site can show. The ledger holds real rows for both; the
  // month switcher flips between them and every view re-derives from here.
  var MONTHS = [
    { key: "2026-10", label: "October 2026", short: "Oct 2026" },
    { key: "2026-11", label: "November 2026", short: "Nov 2026" }
  ];

  // Envelopes: what the family planned to spend this month. Assigned totals
  // $4,652. Goals are funded $400 a month, so Safe to Spend is
  // $6,850 - $4,652 - $400 = $1,798. `rollover` carries leftover money
  // into next month instead of freeing it.
  var ENVELOPES = [
    { category: "Rent", assigned: 1850, rollover: false, note: "Due the 1st, autopay" },
    { category: "Groceries", assigned: 780, rollover: true, note: "GreenMart + FreshCo" },
    { category: "Dining Out", assigned: 260, rollover: false, note: "Two date nights a month" },
    { category: "Transport", assigned: 310, rollover: true, note: "Fuel, transit, parking" },
    { category: "Utilities", assigned: 215, rollover: false, note: "Power, water, internet" },
    { category: "Kids & School", assigned: 385, rollover: true, note: "Lunches, books, classes" },
    { category: "Household", assigned: 265, rollover: true, note: "Cleaning, repairs, bits" },
    { category: "Fun & Streaming", assigned: 145, rollover: false, note: "Shows, music, books" },
    { category: "Health", assigned: 230, rollover: true, note: "Pharmacy + checkups" },
    { category: "Clothing", assigned: 212, rollover: true, note: "Kids grow fast" }
  ];

  // Bills: the fixed November 2026 set. This list does not change with the
  // month switcher — it is November's bills, and the page says so.
  var BILLS = [
    { id: "bill-rent", name: "Rent — Willow House", amount: 1850, due: "2026-11-01", paid: true, autopay: true },
    { id: "bill-stream", name: "StreamFlix + TuneBox bundle", amount: 32.98, due: "2026-11-05", paid: true, autopay: true },
    { id: "bill-internet", name: "Northside Internet", amount: 44.2, due: "2026-11-08", paid: true, autopay: true },
    { id: "bill-trash", name: "Trash & recycling", amount: 28, due: "2026-11-10", paid: true, autopay: false },
    { id: "bill-power", name: "City Power — electric", amount: 96.4, due: "2026-11-12", paid: true, autopay: false },
    { id: "bill-water", name: "City Water", amount: 58.15, due: "2026-11-15", paid: true, autopay: false },
    { id: "bill-gym", name: "Riverside Gym — family", amount: 45, due: "2026-11-18", paid: false, autopay: false },
    { id: "bill-phone", name: "Mobile phones — Maya + Dan", amount: 112, due: "2026-11-20", paid: false, autopay: false },
    { id: "bill-music", name: "Music lessons — Sofia", amount: 85, due: "2026-11-22", paid: false, autopay: false },
    { id: "bill-car", name: "Car insurance — Dan's truck", amount: 148.5, due: "2026-11-25", paid: false, autopay: true }
  ];

  // Savings jars. Monthly contributions add to $400, which is the goals
  // slice of the Safe-to-Spend calculation.
  var GOALS = [
    { id: "goal-emergency", name: "Emergency fund", target: 10000, saved: 6400, monthly: 200, note: "Six months of rent, one day" },
    { id: "goal-holiday", name: "Summer holiday", target: 2400, saved: 1150, monthly: 100, note: "A week at the lake cabin" },
    { id: "goal-sofa", name: "New sofa", target: 1800, saved: 620, monthly: 50, note: "The old one sags in the middle" },
    { id: "goal-college", name: "College fund", target: 25000, saved: 4300, monthly: 50, note: "Sofia + Leo, a little at a time" }
  ];

  // Six months of income vs spending for the Reports trend chart. October
  // and November match the ledgers below exactly; June–September are the
  // family's recorded history (no ledger rows kept that far back).
  var HISTORY = [
    { month: "Jun 2026", income: 6850, spent: 3720.5 },
    { month: "Jul 2026", income: 6850, spent: 3845.25 },
    { month: "Aug 2026", income: 6850, spent: 3912.8 },
    { month: "Sep 2026", income: 6850, spent: 3988.1 },
    { month: "Oct 2026", income: 6850, spent: 4055 },
    { month: "Nov 2026", income: 6850, spent: 3951.43 }
  ];

  // November 2026 ledger: 43 expense rows, $3,951.43 in total.
  // Category totals — Rent 1850.00 (1), Groceries 640.18 (10),
  // Dining Out 306.80 (6), Transport 228.40 (5), Utilities 198.75 (3),
  // Kids & School 291.60 (5), Household 128.30 (4), Fun & Streaming
  // 132.90 (4), Health 96.50 (3), Clothing 78.00 (2).
  var NOVEMBER_TXNS = [
    { id: "n01", date: "2026-11-01", merchant: "Willow House — rent", category: "Rent", member: "Household", amount: 1850 },
    { id: "n02", date: "2026-11-02", merchant: "GreenMart", category: "Groceries", member: "Maya", amount: 86.42 },
    { id: "n03", date: "2026-11-03", merchant: "Casa Verde Taqueria", category: "Dining Out", member: "Dan", amount: 48.6 },
    { id: "n04", date: "2026-11-04", merchant: "Shell — fuel", category: "Transport", member: "Dan", amount: 52 },
    { id: "n05", date: "2026-11-05", merchant: "StreamFlix", category: "Fun & Streaming", member: "Household", amount: 15.99 },
    { id: "n06", date: "2026-11-05", merchant: "FreshCo Market", category: "Groceries", member: "Dan", amount: 74.15 },
    { id: "n07", date: "2026-11-06", merchant: "School lunch — Sofia", category: "Kids & School", member: "Sofia", amount: 84 },
    { id: "n08", date: "2026-11-07", merchant: "Home Depot — light bulbs", category: "Household", member: "Dan", amount: 42.15 },
    { id: "n09", date: "2026-11-07", merchant: "Noodle House", category: "Dining Out", member: "Maya", amount: 62.35 },
    { id: "n10", date: "2026-11-08", merchant: "GreenMart", category: "Groceries", member: "Maya", amount: 92.3 },
    { id: "n11", date: "2026-11-08", merchant: "Northside Internet", category: "Utilities", member: "Household", amount: 44.2 },
    { id: "n12", date: "2026-11-09", merchant: "Metro Transit — monthly pass", category: "Transport", member: "Maya", amount: 48.75 },
    { id: "n13", date: "2026-11-09", merchant: "TuneBox Music", category: "Fun & Streaming", member: "Maya", amount: 12.99 },
    { id: "n14", date: "2026-11-10", merchant: "Pizza night — Tony's", category: "Dining Out", member: "Household", amount: 34.8 },
    { id: "n15", date: "2026-11-10", merchant: "Pharmacy — prescription", category: "Health", member: "Maya", amount: 32 },
    { id: "n16", date: "2026-11-11", merchant: "Bookstore — Leo", category: "Kids & School", member: "Leo", amount: 62.5 },
    { id: "n17", date: "2026-11-12", merchant: "GreenMart", category: "Groceries", member: "Maya", amount: 58.76 },
    { id: "n18", date: "2026-11-12", merchant: "City Power — electric", category: "Utilities", member: "Household", amount: 96.4 },
    { id: "n19", date: "2026-11-13", merchant: "Shell — fuel", category: "Transport", member: "Dan", amount: 61.2 },
    { id: "n20", date: "2026-11-13", merchant: "Target — cleaning supplies", category: "Household", member: "Maya", amount: 28.9 },
    { id: "n21", date: "2026-11-14", merchant: "The Corner Bistro", category: "Dining Out", member: "Dan", amount: 57.25 },
    { id: "n22", date: "2026-11-14", merchant: "Old Navy — Sofia", category: "Clothing", member: "Sofia", amount: 46 },
    { id: "n23", date: "2026-11-15", merchant: "FreshCo Market", category: "Groceries", member: "Dan", amount: 120.44 },
    { id: "n24", date: "2026-11-15", merchant: "City Water", category: "Utilities", member: "Household", amount: 58.15 },
    { id: "n25", date: "2026-11-16", merchant: "Kids' art supplies", category: "Kids & School", member: "Sofia", amount: 45.75 },
    { id: "n26", date: "2026-11-16", merchant: "Concert tickets — The Wrens", category: "Fun & Streaming", member: "Dan", amount: 89 },
    { id: "n27", date: "2026-11-17", merchant: "City parking", category: "Transport", member: "Dan", amount: 38.45 },
    { id: "n28", date: "2026-11-17", merchant: "Dental checkup — Leo", category: "Health", member: "Leo", amount: 45.5 },
    { id: "n29", date: "2026-11-18", merchant: "GreenMart", category: "Groceries", member: "Maya", amount: 45.9 },
    { id: "n30", date: "2026-11-19", merchant: "Burger Joint", category: "Dining Out", member: "Leo", amount: 41.9 },
    { id: "n31", date: "2026-11-19", merchant: "Hardware store — batteries", category: "Household", member: "Dan", amount: 35.6 },
    { id: "n32", date: "2026-11-20", merchant: "School field trip — Leo", category: "Kids & School", member: "Leo", amount: 58.35 },
    { id: "n33", date: "2026-11-21", merchant: "GreenMart", category: "Groceries", member: "Dan", amount: 63.28 },
    { id: "n34", date: "2026-11-21", merchant: "E-book — Maya", category: "Fun & Streaming", member: "Maya", amount: 14.92 },
    { id: "n35", date: "2026-11-22", merchant: "Shell — fuel", category: "Transport", member: "Maya", amount: 28 },
    { id: "n36", date: "2026-11-23", merchant: "Casa Verde Taqueria", category: "Dining Out", member: "Maya", amount: 61.9 },
    { id: "n37", date: "2026-11-23", merchant: "Thrift store — Dan", category: "Clothing", member: "Dan", amount: 32 },
    { id: "n38", date: "2026-11-24", merchant: "FreshCo Market", category: "Groceries", member: "Maya", amount: 38.55 },
    { id: "n39", date: "2026-11-24", merchant: "Pharmacy — household", category: "Household", member: "Maya", amount: 21.65 },
    { id: "n40", date: "2026-11-25", merchant: "Sofia's dance class", category: "Kids & School", member: "Sofia", amount: 41 },
    { id: "n41", date: "2026-11-26", merchant: "GreenMart", category: "Groceries", member: "Dan", amount: 41.2 },
    { id: "n42", date: "2026-11-26", merchant: "Pharmacy — vitamins", category: "Health", member: "Dan", amount: 19 },
    { id: "n43", date: "2026-11-27", merchant: "GreenMart", category: "Groceries", member: "Maya", amount: 19.18 }
  ];

  // October 2026 ledger: 28 expense rows, $4,055.00 in total.
  // Category totals — Rent 1850.00 (1), Groceries 812.40 (7),
  // Dining Out 268.15 (4), Transport 301.55 (4), Utilities 204.30 (3),
  // Kids & School 236.75 (3), Household 141.85 (2), Fun & Streaming
  // 118.00 (2), Health 84.00 (1), Clothing 38.00 (1).
  var OCTOBER_TXNS = [
    { id: "o01", date: "2026-10-01", merchant: "Willow House — rent", category: "Rent", member: "Household", amount: 1850 },
    { id: "o02", date: "2026-10-03", merchant: "GreenMart", category: "Groceries", member: "Maya", amount: 124.6 },
    { id: "o03", date: "2026-10-04", merchant: "Noodle House", category: "Dining Out", member: "Dan", amount: 72.4 },
    { id: "o04", date: "2026-10-05", merchant: "Shell — fuel", category: "Transport", member: "Dan", amount: 88.3 },
    { id: "o05", date: "2026-10-06", merchant: "FreshCo Market", category: "Groceries", member: "Dan", amount: 98.35 },
    { id: "o06", date: "2026-10-06", merchant: "Concert tickets", category: "Fun & Streaming", member: "Dan", amount: 89 },
    { id: "o07", date: "2026-10-07", merchant: "School lunch — Sofia", category: "Kids & School", member: "Sofia", amount: 95 },
    { id: "o08", date: "2026-10-08", merchant: "Northside Internet", category: "Utilities", member: "Household", amount: 40.75 },
    { id: "o09", date: "2026-10-09", merchant: "Home Depot", category: "Household", member: "Dan", amount: 76.4 },
    { id: "o10", date: "2026-10-10", merchant: "GreenMart", category: "Groceries", member: "Maya", amount: 142.8 },
    { id: "o11", date: "2026-10-11", merchant: "Casa Verde Taqueria", category: "Dining Out", member: "Maya", amount: 58.9 },
    { id: "o12", date: "2026-10-12", merchant: "Shell — fuel", category: "Transport", member: "Maya", amount: 74.6 },
    { id: "o13", date: "2026-10-12", merchant: "City Power — electric", category: "Utilities", member: "Household", amount: 102.15 },
    { id: "o14", date: "2026-10-14", merchant: "GreenMart", category: "Groceries", member: "Dan", amount: 87.45 },
    { id: "o15", date: "2026-10-15", merchant: "Bookstore — Leo", category: "Kids & School", member: "Leo", amount: 78.25 },
    { id: "o16", date: "2026-10-15", merchant: "City Water", category: "Utilities", member: "Household", amount: 61.4 },
    { id: "o17", date: "2026-10-17", merchant: "Dental checkup — Sofia", category: "Health", member: "Sofia", amount: 84 },
    { id: "o18", date: "2026-10-18", merchant: "The Corner Bistro", category: "Dining Out", member: "Dan", amount: 84.25 },
    { id: "o19", date: "2026-10-19", merchant: "FreshCo Market", category: "Groceries", member: "Maya", amount: 110.2 },
    { id: "o20", date: "2026-10-19", merchant: "Metro Transit", category: "Transport", member: "Maya", amount: 65.15 },
    { id: "o21", date: "2026-10-20", merchant: "StreamFlix", category: "Fun & Streaming", member: "Household", amount: 29 },
    { id: "o22", date: "2026-10-21", merchant: "Target — cleaning supplies", category: "Household", member: "Maya", amount: 65.45 },
    { id: "o23", date: "2026-10-22", merchant: "Kids' art supplies", category: "Kids & School", member: "Sofia", amount: 63.5 },
    { id: "o24", date: "2026-10-23", merchant: "GreenMart", category: "Groceries", member: "Maya", amount: 96 },
    { id: "o25", date: "2026-10-24", merchant: "Old Navy — Leo", category: "Clothing", member: "Leo", amount: 38 },
    { id: "o26", date: "2026-10-25", merchant: "Pizza night — Tony's", category: "Dining Out", member: "Household", amount: 52.6 },
    { id: "o27", date: "2026-10-27", merchant: "City parking", category: "Transport", member: "Dan", amount: 73.5 },
    { id: "o28", date: "2026-10-28", merchant: "GreenMart", category: "Groceries", member: "Dan", amount: 153 }
  ];

  // One shared money formatter so every page prints the same shape.
  function money(n) {
    var v = Math.round(n * 100) / 100;
    return "$" + v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  function money0(n) {
    return "$" + Math.round(n).toLocaleString("en-US");
  }

  window.WillowData = {
    family: FAMILY,
    months: MONTHS,
    envelopes: ENVELOPES,
    bills: BILLS,
    goals: GOALS,
    history: HISTORY,
    transactions: { "2026-11": NOVEMBER_TXNS, "2026-10": OCTOBER_TXNS },
    money: money,
    money0: money0
  };
})();
