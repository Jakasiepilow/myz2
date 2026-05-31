const router = require('express').Router();
const ctrl   = require('../controllers/reportController');
const { verifyToken, authorizeRole } = require('../middlewares/authMiddleware');
const upload = require('../middlewares/multerMiddleware');

// ⚠️ /activity harus SEBELUM /:id biar tidak bentrok
router.get('/activity',    verifyToken, authorizeRole('admin', 'super_admin'), ctrl.getActivity);

router.get('/',            verifyToken, ctrl.getAllReports);
router.get('/:id',         verifyToken, ctrl.getReportById);
router.post('/',           verifyToken, upload.single('image'), ctrl.createReport);
router.put('/:id',         verifyToken, upload.single('image'), ctrl.updateReport);
router.patch('/:id/status',verifyToken, authorizeRole('admin', 'super_admin'), ctrl.updateStatus);
router.delete('/:id',      verifyToken, ctrl.deleteReport);

module.exports = router;