import { Router } from "express";
import { authController } from "../controllers/auth.controller.js";
import { protect } from "../middleware/auth.middleware.js";
import { errorHandler } from "../middleware/error.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import { changePasswordSchema, forgotPasswordSchema, loginSchema, registerSchema } from "../validators/auth.validation.js";

const router = Router();

router.post("/register", validate(registerSchema), authController.register);
router.post("/login", validate(loginSchema), authController.login);
router.post("/forgot-password", validate(forgotPasswordSchema), authController.forgotPassword);
router.post("/logout", authController.logout);
router.get("/me", protect, authController.me);
router.patch("/change-password", protect, validate(changePasswordSchema), authController.changePassword);

router.use(errorHandler);

export default router;
