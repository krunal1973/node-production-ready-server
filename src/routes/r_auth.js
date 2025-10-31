import { Router } from "express";
import {
    changeCurrentPassword,forgotPasswordRequest,getCurrentUser,login,logoutUser,refershAccessToken,registerUser,resendEmailVerification,resetForgotPassword,verifiyEmail
} from "../controllers/auth-controller.js";
import { validate } from "../middlewares/validator-middleware.js";
import { userRegisterValidator,userLoginValidator, userForgotPasswordValidator, userResetForgotPasswordValidator, userChangeCurrentPasswordValidator } from "../validators/index.js";
import { verifyJWT } from "../middlewares/auth-middelware.js"; 

const router = Router();

//unsecured routes
router.route("/register").post( userRegisterValidator(), validate, registerUser);
router.route("/login").post( userLoginValidator(),validate,login);
router.route("/verify-email/:verificationToken").get( verifiyEmail);
router.route("/refresh-token").post( refershAccessToken);
router.route("/forgot-password").post(userForgotPasswordValidator(),validate,forgotPasswordRequest);
router.route("/reset-password/:resetToken").post(userResetForgotPasswordValidator(),validate,resetForgotPassword);

//secure routes
router.route("/logout").post(verifyJWT,logoutUser);
router.route("/current-user").post(verifyJWT,getCurrentUser);
router.route("/change-password").post(verifyJWT,userChangeCurrentPasswordValidator(),validate,changeCurrentPassword);
router.route("/resend-email-verification").post(verifyJWT,resendEmailVerification);



export default router;