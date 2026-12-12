const { body, param } = require('express-validator');
const { STATUSES, JOB_TYPES } = require('../utils/constants');

const registerRules = [
  body('name').trim().notEmpty().withMessage('Name is required').isLength({ max: 60 }),
  body('email').trim().isEmail().withMessage('Please provide a valid email').normalizeEmail(),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
];

const loginRules = [
  body('email').trim().isEmail().withMessage('Please provide a valid email').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required'),
];

const profileRules = [
  body('name').optional().trim().notEmpty().withMessage('Name cannot be empty').isLength({ max: 60 }),
  body('email').optional().trim().isEmail().withMessage('Please provide a valid email').normalizeEmail(),
  body('password').optional().isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
];

const idRule = [param('id').isMongoId().withMessage('Invalid application id')];

// "isCreate" makes companyName and jobRole required on create but optional on update.
const applicationRules = (isCreate) => {
  const req = (field, msg) =>
    isCreate ? body(field).trim().notEmpty().withMessage(msg) : body(field).optional().trim().notEmpty().withMessage(msg);
  return [
    req('companyName', 'Company name is required'),
    req('jobRole', 'Job role is required'),
    body('status').optional().isIn(STATUSES).withMessage(`Status must be one of: ${STATUSES.join(', ')}`),
    body('jobType').optional().isIn(JOB_TYPES).withMessage(`Job type must be one of: ${JOB_TYPES.join(', ')}`),
    body('applicationDate').optional({ values: 'falsy' }).isISO8601().withMessage('Application date must be a valid date'),
    body('jobUrl').optional({ values: 'falsy' }).isURL().withMessage('Job URL must be a valid URL'),
    body('interviews').optional().isArray().withMessage('Interviews must be a list'),
    body('interviews.*.round').optional().trim().notEmpty().withMessage('Interview round name is required'),
  ];
};

module.exports = { registerRules, loginRules, profileRules, idRule, applicationRules };
