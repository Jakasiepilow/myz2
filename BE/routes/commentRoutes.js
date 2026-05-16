const router = require('express').Router({ mergeParams: true });
const ctrl   = require('../controllers/commentController');
const { verifyToken } = require('../middlewares/authMiddleware');

router.get('/',       verifyToken, ctrl.getCommentsByReport);
router.post('/',      verifyToken, ctrl.createComment);
router.delete('/:id', verifyToken, ctrl.deleteComment);

module.exports = router;
