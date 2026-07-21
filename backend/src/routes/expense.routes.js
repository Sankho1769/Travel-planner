import { Router } from "express";
import { expenseController } from "../controllers/expense.controller.js";
import { authenticate } from "../middleware/authenticate.js";
import { validate } from "../middleware/validate.js";
import {
  createExpenseSchema,
  updateExpenseSchema,
  expenseIdParamSchema,
  listExpensesQuerySchema,
} from "../validations/expense.validation.js";

const router = Router();

router.use(authenticate);
router.post("/", validate(createExpenseSchema), expenseController.create);
router.get("/", validate(listExpensesQuerySchema), expenseController.list);
router.patch("/:id", validate(updateExpenseSchema), expenseController.update);
router.delete("/:id", validate(expenseIdParamSchema), expenseController.remove);

export default router;
