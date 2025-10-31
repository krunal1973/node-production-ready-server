import { body } from "express-validator";


const userRegisterValidator =()=>{
    return [
        body("email")
        .trim().notEmpty().withMessage("email is required").isEmail().withMessage("email is invalid"),
        body("username").trim().notEmpty().withMessage("username is required").isLowercase().withMessage(" user name must be in lower case").isLength({min: 6}).withMessage("username must be 6 charectors long"),
        body("password")
        .trim().notEmpty().withMessage("password is required "),/*
        .isStrongPassword({
        minLength: 6,
        minLowercase: 1,
        minUppercase: 1,
        minNumbers: 1,
        minSymbols: 1,
      })
      .withMessage(
        "Password must be at least 6 characters long and include at least one uppercase letter, one lowercase letter, one number, and one special character"
      ),
        */
       body("fullName")
       .optional().trim(),
       
       

    ]
}
const userLoginValidator = ( ) => {
  return[
    body("email").optional().isEmail().withMessage("Email is invalid"),

    body("password").notEmpty().withMessage("password is required")
  ];
};

const userChangeCurrentPasswordValidator = () =>{
  return [
    body("oldPassword").notEmpty().withMessage("Old password is required"),
    body("newPassword").notEmpty().withMessage("New password is required"),
  ];
};

const userForgotPasswordValidator =() =>{
  return[
    body("email").notEmpty().withMessage("email is required").isEmail("Email is invalid")
  ];
};

const userResetForgotPasswordValidator = () =>{
  return[
    body("newPassword").notEmpty().withMessage("Password is required")
  ];
};

export {userRegisterValidator,userLoginValidator,userChangeCurrentPasswordValidator,userForgotPasswordValidator,userResetForgotPasswordValidator}