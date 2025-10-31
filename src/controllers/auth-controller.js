import { User } from "../model/user-model.js";
import jwt from "jsonwebtoken";
import { ApiResponse } from "../utils/api-response.js";
import { asyncHandler } from "../utils/async-handler.js";
import { ApiError } from "../utils/api-error.js";
import { emailVerificationMailgenContent, forgotPasswordMailgenContent, sendEmail } from "../utils/mail.js";

const generateAccessandRefreshTokens = async (userId) => {
  try {
    const user = await User.findById(userId);
    const accessToken = user.generateAccessToken();
    const refreshToken = user.generateRefreshToken();

    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });

    return { accessToken, refreshToken };
  } catch (error) {
    throw new ApiError(
      500,
      "Something went wrong while generating access and refresh tokens."
    );
  }
};

const registerUser = asyncHandler(async (req, res) => {
  const { email, username, password, role } = req.body;

  const existedUser = await User.findOne({
    $or: [{ username }, { email }],
  });

  if (existedUser) {
    throw new ApiError(
      409,
      "User with this email or username already exists.",
      []
    );
  }

  const user = await User.create({
    email,
    password,
    username,
    isEmailVerified: false,
  });

  const { unHashedToken, hashedToken, tokenExpiry } =
    user.generateTemporaryToken();

  user.emailVerificationToken = hashedToken;
  user.emailVerificationExpiry = tokenExpiry;

  await user.save({ validateBeforeSave: false });

  await sendEmail({
    email: user?.email,
    subject: "Please verify your email",
    mailgenContent: emailVerificationMailgenContent(
      user.username,
      `${req.protocol}://${req.get("host")}/api/v1/users/verify-email/${unHashedToken}`
    ),
  });

  const createdUser = await User.findById(user._id).select(
    "-password -refreshToken -emailVerificationToken -emailVerificationExpiry"
  );

  if (!createdUser) {
    throw new ApiError(500, "Something went wrong while registering user.");
  }

  return res
    .status(201)
    .json(
      new ApiResponse(
        200,
        { user: createdUser },
        "User registered successfully and a verification email has been sent to your email address."
      )
    );
});

const login = asyncHandler(async(req,res)=>{
  const {email,password,username}=req.body
/*  if(!username || !email){
    throw new ApiError (400,"username or email is required")
  }*/
   if(!email){
    throw new ApiError (400,"email is required")
  }

 const user = await User.findOne({email});


 if(!user){
  throw new ApiError(400,"user does not  exists");
 }

 const isPasswordValid = await user.isPasswordCorrect(password);
 if(!isPasswordValid){
  throw new ApiError (400,"password is credentials")
 }

 const {accessToken,refreshToken} = await generateAccessandRefreshTokens(user._id);
   const loggedinUser = await User.findById(user._id).select(
    "-password -refreshToken -emailVerificationToken -emailVerificationExpiry"
  );
 const options = {
  httpOnly:true,
  secure:true
 }

 return res.status(200).cookie("accessToken",accessToken,options).cookie("refreshToken",refreshToken,options).json(new ApiResponse(200,{
  user: loggedinUser,
  accessToken,
  refreshToken
 },
 "user logged in successfully"
) )

});

const logoutUser = asyncHandler(async(req,res)=>{
  await User.findByIdAndUpdate(req.user._id,{$set:{refreshToken: ""}},{new: true},);
  const options = {httpOnly: true,secure: true}
  return res.status(200).clearCookie("accessToken", options).clearCookie("refreshToken", options).json(new ApiResponse(200, {},"user logged out"));

});

const getCurrentUser = asyncHandler(async(req,res)=>{
  return res.status(200).json(new ApiResponse(200,req.user,"current user fetched successfully"));
});
const verifiyEmail = asyncHandler(async(req,res)=>{
  const {verificationToken} = req.params
  if(!verificationToken){
    throw new ApiError(400,"email verification token is missing");
  }

  let hashedToken = crypto.createHash("sha25").update(verificationToken).digest("hex")
  const user =await User.findOne({
    emailVerificationToken: hashedToken,
    emailVerificationExpiry: {$gt: Date.now()}
  })
  if(!user){
    throw new ApiError(400,"token is invalid or expired");
  }
  user.emailVerificationToken = undefined;
  user.emailVerificationExpiry = undefined;

  user.isEmailVerified = true
  await user.save({validateBeforeSave: false});
  return res.status(200).json(new ApiResponse(200,{isEmailVerified: true},"Email is verified",),);
});

const resendEmailVerification = asyncHandler(async(req,res)=>{
  const user = await User.findById(req.user?._id);

  if(!user){
    throw new ApiError(404,"user does not exist");
  }
  if(user.isEmailVerified){
    throw new ApiError(409,"Email is already verified");
  }
  const { unHashedToken, hashedToken, tokenExpiry } =
    user.generateTemporaryToken();

  user.emailVerificationToken = hashedToken;
  user.emailVerificationExpiry = tokenExpiry;

  await user.save({ validateBeforeSave: false });

  await sendEmail({
    email: user?.email,
    subject: "Please verify your email",
    mailgenContent: emailVerificationMailgenContent(
      user.username,
      `${req.protocol}://${req.get("host")}/api/v1/users/verify-email/${unHashedToken}`
    ),
  });
  return res.status(200).json(new ApiResponse(200,{},"Mail has been sent to your email ID"))
});

const refershAccessToken = asyncHandler(async(req,res)=>{
  const incomingRefreshToken = req.cookies.refreshToken || req.body.refreshToken
  if(!refershAccessToken){
    throw new ApiError(401,"Unauthorized access")
  }

  try{
    const decodedToken = jwt.verify(incomingRefreshToken,process.env.REFRESH_TOKEN_SECRET)
    const user = await User.findById(decodedToken?._id);
    if(!user){
      throw new ApiError(401,"Invalid refresh token");
    }
    if(incomingRefreshToken !== user?.refreshToken){
      throw new ApiError(401,"Refresh token is expired");
    } 
    const options = {
      httpOnly: true,
      secure: true
    }
    const {accessToken, refreshToken: newRefreshToken} = await generateAccessandRefreshTokens(user._id)
    user.refreshToken = newRefreshToken;
    await user.save()
    return res.status(200).cookie("accessToken", accessToken,options).cookie("refreshToken", newRefreshToken,options).json(new ApiResponse(200,{accessToken,refreshToken: newRefreshToken},"Access token refresh"))
  }catch(error){
    throw new ApiError(401,"Invalid refresh token");
  }
});

const forgotPasswordRequest = asyncHandler(async(req,res)=>{
  const {email} = req.body
  const user = await User.findOne({email})
  if(!user){
      throw new ApiError(404,"User does not exists",[]);
    }
    const {unHashedToken,hashedToken,tokenExpiry} = user.generateTemporaryToken();
    user.forgotPasswordToken = hashedToken
    user.forgotPasswordExpiry= tokenExpiry
    await user .save({validateBeforeSave: false})
    await sendEmail({
    email: user?.email,
    subject: "Password reset request",
    mailgenContent: forgotPasswordMailgenContent(
      user.username,
      `${process.env.FORGOT_PASSWORD_REDIRECT_URL}/${unHashedToken}`
    ),
  });
  return res.status(200).json(new ApiResponse(200,{},"Password reset mail has been sent on your mail id."))
});

const resetForgotPassword = asyncHandler(async(req,res)=>{
  const {resetToken} = req.params
  const {newPassword} = req.body
  let hashedToken = crypto.createHash("sha256").update(resetToken).digest("hex")
  const user = await User.findOne({
    forgotPasswordToken: hashedToken,
    forgotPasswordExpiry: {$gt: Date.now()}
  })
  if(!user){
    throw new ApiError(489,"Token is invalid or expired")
  }
  user.forgotPasswordExpiry= undefined;
  user.forgotPasswordToken = undefined;
  user.password = newPassword
  await user.save({validateBeforeSave: false})
  return res.status(200).json(new ApiResponse(200,{},"password reset successfully"));
});

const changeCurrentPassword = asyncHandler(async(req,res)=>{
  const {oldPassword,newPassword} = req.body
  const user = await User.findById(req.user?._id);
  const isPasswordValid = await user.isPasswordCorrect(oldPassword)
  if(!isPasswordValid){
    throw new ApiError(400,"Invalid old password");
  }
  user.password=newPassword
  await user.save({validateBeforeSave: false})
  return res.status(200).json(new ApiResponse(200,{},"Password changed success fully"));
});

export { registerUser ,login,logoutUser,getCurrentUser,verifiyEmail,resendEmailVerification,refershAccessToken,forgotPasswordRequest,resetForgotPassword,changeCurrentPassword};