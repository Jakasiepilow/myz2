const router = require('express').Router();
const ctrl   = require('../controllers/userController');
const { verifyToken, authorizeRole } = require('../middlewares/authMiddleware');

const superAdmin = [verifyToken, authorizeRole('super_admin')];

router.get('/',       ...superAdmin, ctrl.getAllUsers);
router.get('/:id',    ...superAdmin, ctrl.getUserById);
router.put('/:id',    ...superAdmin, ctrl.updateUser);
router.delete('/:id', ...superAdmin, ctrl.deleteUser);

module.exports = router;
