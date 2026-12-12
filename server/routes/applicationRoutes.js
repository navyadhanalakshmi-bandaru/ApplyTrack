const router = require('express').Router();
const c = require('../controllers/applicationController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { idRule, applicationRules } = require('../middleware/validators');

router.use(protect); // every route below requires a valid JWT

router.route('/')
  .get(c.getApplications)
  .post(applicationRules(true), validate, c.createApplication);

router.route('/:id')
  .get(idRule, validate, c.getApplication)
  .put(idRule, applicationRules(false), validate, c.updateApplication)
  .delete(idRule, validate, c.deleteApplication);

module.exports = router;
