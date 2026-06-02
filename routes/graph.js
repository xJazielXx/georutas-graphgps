const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/graphController');

router.get('/',       ctrl.getGraph);
router.post('/import', ctrl.importGraph);

module.exports = router;
