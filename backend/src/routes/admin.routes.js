const router = require('express').Router();
const authMiddleware = require('../middleware/auth.middleware');
const allowRoles = require('../middleware/role.middleware');
const validate = require('../middleware/validate.middleware');
const { idSchema } = require('../validators/task.schemas');
const { listUsers, deleteUser } = require('../controllers/admin.controller');

router.use(authMiddleware, allowRoles('ADMIN'));

router.get('/users', listUsers);
router.delete('/users/:id', validate(idSchema, 'params'), deleteUser);

module.exports = router;
