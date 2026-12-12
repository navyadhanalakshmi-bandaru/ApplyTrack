const Application = require('../models/Application');
const asyncHandler = require('../utils/asyncHandler');
const { STATUSES } = require('../utils/constants');

// GET /api/dashboard/stats
const getStats = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  // Count applications per status using an aggregation pipeline
  const grouped = await Application.aggregate([
    { $match: { userId } },
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);
  const byStatus = Object.fromEntries(STATUSES.map((s) => [s, 0]));
  grouped.forEach((g) => { byStatus[g._id] = g.count; });
  const total = Object.values(byStatus).reduce((a, b) => a + b, 0);

  // Applications per month for the last 6 months
  const since = new Date();
  since.setMonth(since.getMonth() - 5, 1);
  since.setHours(0, 0, 0, 0);
  const monthly = await Application.aggregate([
    { $match: { userId, applicationDate: { $gte: since } } },
    { $group: { _id: { y: { $year: '$applicationDate' }, m: { $month: '$applicationDate' } }, count: { $sum: 1 } } },
  ]);
  const months = [];
  for (let i = 0; i < 6; i += 1) {
    const d = new Date(since.getFullYear(), since.getMonth() + i, 1);
    const hit = monthly.find((x) => x._id.y === d.getFullYear() && x._id.m === d.getMonth() + 1);
    months.push({ month: d.toLocaleString('en-US', { month: 'short' }), count: hit ? hit.count : 0 });
  }

  const recent = await Application.find({ userId }).sort({ applicationDate: -1, createdAt: -1 }).limit(5)
    .select('companyName jobRole status applicationDate location');

  res.json({
    success: true,
    stats: {
      total,
      applied: byStatus.Applied,
      interview: byStatus.Interview,
      selected: byStatus.Selected,
      rejected: byStatus.Rejected,
      byStatus,
      monthly: months,
      recent,
    },
  });
});

module.exports = { getStats };
