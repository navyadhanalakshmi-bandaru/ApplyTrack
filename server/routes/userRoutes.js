const router = require('express').Router();
const { getProfile, updateProfile } = require('../controllers/userController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { profileRules } = require('../middleware/validators');

router.route('/profile').get(protect, getProfile).put(protect, profileRules, validate, updateProfile);
module.exports = router;
