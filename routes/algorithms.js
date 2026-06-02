const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/algorithmController');

router.post('/dijkstra', ctrl.dijkstra);
router.post('/prim',     ctrl.prim);
router.post('/kruskal',  ctrl.kruskal);
router.get('/history',   ctrl.history);

module.exports = router;
