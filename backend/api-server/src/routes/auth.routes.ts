import express from "express"
import { userRegistrationSchema,userLoginSchema} from "../validation/auth.validation.js";
import { validate} from "../middlewares/validate.middleware.js";
import { register,login ,logout} from "../controllers/user.controllers.js";
const authRoutes = express.Router();


authRoutes.post("/register",validate(userRegistrationSchema),register);
authRoutes.post("/login",validate(userLoginSchema),login)
authRoutes.post("/logout",logout)
export default authRoutes
