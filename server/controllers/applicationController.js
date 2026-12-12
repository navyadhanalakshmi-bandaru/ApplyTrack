const Application = require('../models/Application');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

// Only these fields may be set by the client (userId always comes from the token).
const ALLOWED = ['companyName', 'jobRole', 'jobDescription', 'jobType', 'location', 'salary',
  'applicationDate', 'status', 'jobUrl', 'notes', 'interviews'];
const pick = (body) => Object.fromEntries(Object.entries(body).filter(([k]) => ALLOWED.includes(k)));

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Finds an application that belongs to the logged-in user, or throws 404.
// Returning 404 (not 403) for other users' records avoids revealing that they exist.
const findOwned = async (id, userId) => {
  const app = await Application.findOne({ _id: id, userId });
  if (!app) throw new ApiError(404, 'Application not found');
  return app;
};

// POST /api/applications
const createApplication = asyncHandler(async (req, res) => {
  const application = await Application.create({ ...pick(req.body), userId: req.user._id });
  res.status(201).json({ success: true, application });
});

// GET /api/applications?search=&status=&sort=newest|oldest
const getApplications = asyncHandler(async (req, res) => {
  const { search, status, sort } = req.query;
  const filter = { userId: req.user._id };
  if (status && status !== 'All') filter.status = status;
  if (search) {
    const rx = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ companyName: rx }, { jobRole: rx }, { location: rx }];
  }
  const order = sort === 'oldest' ? 1 : -1;
  const applications = await Application.find(filter).sort({ applicationDate: order, createdAt: order });
  res.json({ success: true, count: applications.length, applications });
});

// GET /api/applications/:id
const getApplication = asyncHandler(async (req, res) => {
  res.json({ success: true, application: await findOwned(req.params.id, req.user._id) });
});

// PUT /api/applications/:id
const updateApplication = asyncHandler(async (req, res) => {
  const application = await findOwned(req.params.id, req.user._id);
  application.set(pick(req.body));
  await application.save(); // runs schema validation
  res.json({ success: true, application });
});

// DELETE /api/applications/:id
const deleteApplication = asyncHandler(async (req, res) => {
  const application = await findOwned(req.params.id, req.user._id);
  await application.deleteOne();
  res.json({ success: true, message: 'Application deleted' });
});

module.exports = { createApplication, getApplications, getApplication, updateApplication, deleteApplication };
