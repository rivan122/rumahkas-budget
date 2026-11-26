// RumahKas — the Hartono household's own seed data.
// One family, Jakarta, November 2026. Every figure below is the household's
// real ledger for the month; the site lets the family keep it going.
export const HOUSEHOLD = {
  name: 'The Hartono Household',
  members: 'Andi & Maya Hartono, with Dita (11) and Bimo (8)',
  city: 'Jakarta',
  currency: 'IDR',
};

export const CATEGORIES = [
  { name: 'Groceries', color: '#1e5c46' },
  { name: 'Rent', color: '#5b7d6a' },
  { name: 'Utilities', color: '#c99a3c' },
  { name: 'Transport', color: '#4a7fa5' },
  { name: 'Dining Out', color: '#c96f4a' },
  { name: 'School & Kids', color: '#7a5ea8' },
  { name: 'Health', color: '#b3402e' },
  { name: 'Entertainment', color: '#d97ba6' },
  { name: 'Household', color: '#8a7a4d' },
  { name: 'Personal', color: '#3e6b6f' },
  { name: 'Income', color: '#1e5c46' },
];

// Monthly spending limits the family set for itself, in rupiah.
export const BUDGET_LIMITS = {
  'Groceries': 4500000,
  'Rent': 3800000,
  'Utilities': 1200000,
  'Transport': 1500000,
  'Dining Out': 900000,
  'School & Kids': 2200000,
  'Health': 800000,
  'Entertainment': 600000,
  'Household': 700000,
  'Personal': 900000,
};

export const BILLS = [
  { id: 'b1', name: 'Apartment rent', amount: 3800000, dueDay: 1, paid: true, paidDate: '2026-11-01', note: 'Bank transfer to landlord' },
  { id: 'b2', name: 'School fees — Dita & Bimo', amount: 1100000, dueDay: 10, paid: true, paidDate: '2026-11-04', note: 'Term 2 installment' },
  { id: 'b3', name: 'PLN electricity token', amount: 350000, dueDay: 5, paid: true, paidDate: '2026-11-03', note: 'Prepaid token, 20 kWh block' },
  { id: 'b4', name: 'PDAM water', amount: 212000, dueDay: 15, paid: true, paidDate: '2026-11-15', note: 'Metered bill' },
  { id: 'b5', name: 'Internet — IndiHome', amount: 389000, dueDay: 20, paid: true, paidDate: '2026-11-20', note: '100 Mbps fibre' },
  { id: 'b6', name: 'Streaming — films & music', amount: 149000, dueDay: 21, paid: true, paidDate: '2026-11-21', note: 'Family plan' },
  { id: 'b7', name: 'Health insurance — BPJS', amount: 350000, dueDay: 28, paid: false, paidDate: null, note: 'Family of four' },
  { id: 'b8', name: 'Car service — 10,000 km', amount: 650000, dueDay: 30, paid: false, paidDate: null, note: 'Booked at the workshop' },
];

export const GOALS = [
  { id: 'g1', name: 'Emergency fund', target: 30000000, saved: 18750000, note: 'Six months of rent, in a separate account.' },
  { id: 'g2', name: 'Bali family trip', target: 12000000, saved: 7400000, note: 'Flights and a villa for four, school holidays.' },
  { id: 'g3', name: 'New laptop for Maya', target: 9500000, saved: 3100000, note: 'Her design work outgrew the old one.' },
  { id: 'g4', name: 'Kids\u2019 education fund', target: 50000000, saved: 22000000, note: 'A little each month since Dita started school.' },
];

// Earlier months, kept as summaries (the detailed ledger starts in October).
export const HISTORY = [
  { month: '2026-06', income: 20900000, spent: 13420000 },
  { month: '2026-07', income: 21200000, spent: 14050000 },
  { month: '2026-08', income: 21845000, spent: 12980000 },
  { month: '2026-09', income: 21500000, spent: 13760000 },
];

// The detailed ledger. Positive amounts are money in; negative are money out.
// October totals: income Rp 22,100,000, spending Rp 11,809,000.
// November totals: income Rp 21,845,000, spending Rp 12,839,500.
export const TRANSACTIONS = [
  // October 2026
  { id: 't01', date: '2026-10-01', desc: 'Apartment rent — October', category: 'Rent', amount: -3800000 },
  { id: 't02', date: '2026-10-02', desc: 'Pasar Santa — weekly shop', category: 'Groceries', amount: -640000 },
  { id: 't03', date: '2026-10-03', desc: 'Salary — Andi Hartono', category: 'Income', amount: 18500000 },
  { id: 't04', date: '2026-10-05', desc: 'PLN electricity token', category: 'Utilities', amount: -365000 },
  { id: 't05', date: '2026-10-06', desc: 'School fees installment', category: 'School & Kids', amount: -1100000 },
  { id: 't06', date: '2026-10-08', desc: 'Super Indo — groceries', category: 'Groceries', amount: -512000 },
  { id: 't07', date: '2026-10-10', desc: 'Fuel — Pertamina', category: 'Transport', amount: -320000 },
  { id: 't08', date: '2026-10-11', desc: 'Freelance design — Maya', category: 'Income', amount: 3200000 },
  { id: 't09', date: '2026-10-12', desc: 'Family lunch — Sate Senayan', category: 'Dining Out', amount: -240000 },
  { id: 't10', date: '2026-10-14', desc: 'Super Indo — groceries', category: 'Groceries', amount: -588000 },
  { id: 't11', date: '2026-10-16', desc: 'Doctor visit — Bimo', category: 'Health', amount: -520000 },
  { id: 't12', date: '2026-10-18', desc: 'Cinema — family outing', category: 'Entertainment', amount: -380000 },
  { id: 't13', date: '2026-10-20', desc: 'Internet — IndiHome', category: 'Utilities', amount: -389000 },
  { id: 't14', date: '2026-10-22', desc: 'Pasar Santa — weekly shop', category: 'Groceries', amount: -455000 },
  { id: 't15', date: '2026-10-24', desc: 'GoPay top-up', category: 'Transport', amount: -250000 },
  { id: 't16', date: '2026-10-26', desc: 'New curtains & bedding', category: 'Household', amount: -610000 },
  { id: 't17', date: '2026-10-28', desc: 'Quarterly bonus — Andi', category: 'Income', amount: 400000 },
  { id: 't18', date: '2026-10-28', desc: 'Weekend dinner — Bakmi GM', category: 'Dining Out', amount: -410000 },
  { id: 't19', date: '2026-10-30', desc: 'Clothes — Dita & Bimo', category: 'Personal', amount: -890000 },
  { id: 't20', date: '2026-10-31', desc: 'Fruit & vegetables — market', category: 'Groceries', amount: -340000 },
  // November 2026
  { id: 't21', date: '2026-11-01', desc: 'Apartment rent — November', category: 'Rent', amount: -3800000 },
  { id: 't22', date: '2026-11-01', desc: 'Pasar Santa — weekly shop', category: 'Groceries', amount: -612000 },
  { id: 't23', date: '2026-11-02', desc: 'GoPay top-up', category: 'Transport', amount: -200000 },
  { id: 't24', date: '2026-11-02', desc: 'Warung dinner — family', category: 'Dining Out', amount: -184000 },
  { id: 't25', date: '2026-11-03', desc: 'Salary — Andi Hartono', category: 'Income', amount: 18500000 },
  { id: 't26', date: '2026-11-03', desc: 'PLN electricity token', category: 'Utilities', amount: -350000 },
  { id: 't27', date: '2026-11-04', desc: 'School fees installment', category: 'School & Kids', amount: -1100000 },
  { id: 't28', date: '2026-11-05', desc: 'Super Indo — groceries', category: 'Groceries', amount: -428500 },
  { id: 't29', date: '2026-11-06', desc: 'Pharmacy — vitamins', category: 'Health', amount: -156000 },
  { id: 't30', date: '2026-11-07', desc: 'Cinema — Saturday film', category: 'Entertainment', amount: -210000 },
  { id: 't31', date: '2026-11-08', desc: 'Pasar Santa — weekly shop', category: 'Groceries', amount: -534000 },
  { id: 't32', date: '2026-11-09', desc: 'Fuel — Pertamina', category: 'Transport', amount: -300000 },
  { id: 't33', date: '2026-11-10', desc: 'Freelance design — Maya', category: 'Income', amount: 3200000 },
  { id: 't34', date: '2026-11-10', desc: 'Cleaning supplies', category: 'Household', amount: -187000 },
  { id: 't35', date: '2026-11-11', desc: 'Bakso lunch — school run', category: 'Dining Out', amount: -96000 },
  { id: 't36', date: '2026-11-12', desc: 'Haircut — Andi', category: 'Personal', amount: -85000 },
  { id: 't37', date: '2026-11-13', desc: 'KRL commuter top-up', category: 'Transport', amount: -150000 },
  { id: 't38', date: '2026-11-14', desc: 'Super Indo — groceries', category: 'Groceries', amount: -491000 },
  { id: 't39', date: '2026-11-15', desc: 'Bank interest — savings', category: 'Income', amount: 145000 },
  { id: 't40', date: '2026-11-15', desc: 'PDAM water bill', category: 'Utilities', amount: -212000 },
  { id: 't41', date: '2026-11-16', desc: 'Books & stationery — kids', category: 'School & Kids', amount: -342000 },
  { id: 't42', date: '2026-11-17', desc: 'Weekend brunch — café', category: 'Dining Out', amount: -268000 },
  { id: 't43', date: '2026-11-18', desc: 'Dental checkup — Maya', category: 'Health', amount: -450000 },
  { id: 't44', date: '2026-11-19', desc: 'Pasar Santa — weekly shop', category: 'Groceries', amount: -578000 },
  { id: 't45', date: '2026-11-20', desc: 'Internet — IndiHome', category: 'Utilities', amount: -389000 },
  { id: 't46', date: '2026-11-21', desc: 'Streaming subscription', category: 'Entertainment', amount: -149000 },
  { id: 't47', date: '2026-11-22', desc: 'Rice cooker repair', category: 'Household', amount: -275000 },
  { id: 't48', date: '2026-11-23', desc: 'Fruit & vegetables — market', category: 'Groceries', amount: -312000 },
  { id: 't49', date: '2026-11-24', desc: 'New shoes — Bimo', category: 'Personal', amount: -425000 },
  { id: 't50', date: '2026-11-25', desc: 'Family dinner — restaurant', category: 'Dining Out', amount: -356000 },
  { id: 't51', date: '2026-11-26', desc: 'GoPay top-up', category: 'Transport', amount: -200000 },
];
