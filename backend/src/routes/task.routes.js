const router = require('express').Router();
const authMiddleware = require('../middleware/auth.middleware');
const validate = require('../middleware/validate.middleware');
const { taskSchema, taskUpdateSchema, idSchema } = require('../validators/task.schemas');
const { listTasks, getTask, createTask, updateTask, deleteTask } = require('../controllers/task.controller');

router.use(authMiddleware);

router.get('/', listTasks);
router.get('/:id', validate(idSchema, 'params'), getTask);
router.post('/', validate(taskSchema), createTask);
router.put('/:id', validate(idSchema, 'params'), validate(taskUpdateSchema), updateTask);
router.delete('/:id', validate(idSchema, 'params'), deleteTask);

module.exports = router;
