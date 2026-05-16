const router = require('express').Router();
const ctrl   = require('../controllers/categoryController');
const { verifyToken, authorizeRole } = require('../middlewares/authMiddleware');

router.get('/',       verifyToken, ctrl.getAllCategories);
router.post('/',      verifyToken, authorizeRole('admin', 'super_admin'), ctrl.createCategory);
router.put('/:id',    verifyToken, authorizeRole('admin', 'super_admin'), ctrl.updateCategory);
router.delete('/:id', verifyToken, authorizeRole('super_admin'), ctrl.deleteCategory);

module.exports = router;
