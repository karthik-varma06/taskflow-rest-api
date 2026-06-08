const { z } = require('zod');

const taskStatus = z.enum(['PENDING', 'IN_PROGRESS', 'COMPLETED']);
const taskPriority = z.enum(['LOW', 'MEDIUM', 'HIGH']);
const dueDate = z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/, 'Due date must be in YYYY-MM-DD format');

const taskSchema = z.object({
  title: z.string().trim().min(2, 'Title must be at least 2 characters').max(150, 'Title is too long'),
  description: z.string().trim().max(2000, 'Description is too long').optional().or(z.literal('')),
  status: taskStatus.optional(),
  priority: taskPriority.optional(),
  due_date: dueDate.optional().or(z.literal('')),
});

const taskUpdateSchema = taskSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  {
    message: 'At least one field is required',
  }
);

const idSchema = z.object({
  id: z.string().uuid('Invalid task id'),
});

module.exports = {
  taskSchema,
  taskUpdateSchema,
  idSchema,
};
