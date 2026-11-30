import { auth } from "../../lib/auth";
import { env } from "../../config/env";
import { prisma } from "../../lib/prisma";
import { tokenUtils } from "../../utils/tokens";
import { notificationsService } from "../notifications/notifications.service";
const emailLogin = async (payload) => {
    const { email, password, callbackURL, rememberMe } = payload;
    const userExistance = await prisma.user.findUnique({
        where: {
            email: email
        }
    });
    if (!userExistance) {
        throw new Error("No account found with this email");
    }
    const result = await auth.api.signInEmail({
        body: {
            email: email,
            password: password,
            rememberMe: rememberMe || true,
            callbackURL: callbackURL || env.FRONTEND_URL,
        },
    });
    await notificationsService.recordLogin(result.user.id);
    console.log(result);
    // --------------------- Access Token and Refresh Token Generation ---------------------
    const accessToken = tokenUtils.createAccessToken({
        userId: result.user.id,
        email: result.user.email,
        name: result.user.name,
        role: result.user.role,
        image: result.user.image,
        needPasswordChange: result.user.needPasswordChange,
    });
    const refreshToken = tokenUtils.createRefreshToken({
        userId: result.user.id,
        email: result.user.email,
        name: result.user.name,
        role: result.user.role,
        image: result.user.image,
        needPasswordChange: result.user.needPasswordChange,
    });
    return { ...result, accessToken, refreshToken };
};
const emailRegister = async (payload) => {
    const { name, email, password, image } = payload;
    const existingUser = await prisma.user.findUnique({
        where: {
            email: email,
        },
    });
    if (existingUser) {
        throw new Error("User already exists");
    }
    const data = await auth.api.signUpEmail({
        body: {
            name: name,
            email: email,
            password: password,
            image: image,
        },
    });
    await notificationsService.recordRegistration(data.user.id);
    return data;
};
const logout = async (betterAuthSessionToken) => {
    const data = await auth.api.signOut({
        // Pass the current request headers so Better Auth can read and set cookies.
        // headers: await headers(),
        headers: new Headers({
            Authorization: `Bearer ${betterAuthSessionToken}`
        }),
    });
    return data;
};
const emailOTPVerification = async (payload) => {
    const { email, otp } = payload;
    const result = await auth.api.verifyEmailOTP({
        body: {
            email: email, // required, Email address to verify.
            otp: otp, // required, OTP to verify.
        },
    });
    await notificationsService.recordLogin(result.user.id);
    // --------------------- Access Token and Refresh Token Generation ---------------------
    const accessToken = tokenUtils.createAccessToken({
        userId: result.user.id,
        email: result.user.email,
        name: result.user.name,
        role: result.user.role,
        image: result.user.image,
        needPasswordChange: result.user.needPasswordChange,
    });
    const refreshToken = tokenUtils.createRefreshToken({
        userId: result.user.id,
        email: result.user.email,
        name: result.user.name,
        role: result.user.role,
        image: result.user.image,
        needPasswordChange: result.user.needPasswordChange,
    });
    return { ...result, accessToken, refreshToken };
};
const googleSignInSuccess = async (user) => {
    await notificationsService.recordLogin(user.id);
    const tokenPayload = {
        userId: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        needPasswordChange: user.needPasswordChange,
    };
    return {
        accessToken: tokenUtils.createAccessToken(tokenPayload),
        refreshToken: tokenUtils.createRefreshToken(tokenPayload),
    };
};
const resetPasswordRequest = async (payload) => {
    const { email } = payload;
    const user = await prisma.user.findUnique({
        where: {
            email: email,
        },
    });
    if (!user) {
        throw new Error("No account found with this email address");
    }
    const data = await auth.api.requestPasswordResetEmailOTP({
        body: {
            email: email, // required, Email address to send the OTP.
        },
    });
    return data;
};
const checkVerificationOTP = async (payload) => {
    const { email, otp, type } = payload;
    const data = await auth.api.checkVerificationOTP({
        body: {
            email: email, // required, Email address to send the OTP.
            type: type, // required, Type of the OTP.
            otp: otp, // required, OTP sent to the email.
        },
    });
    return data;
};
const resetPassword = async (payload) => {
    const { email, otp, password } = payload;
    const data = await auth.api.resetPasswordEmailOTP({
        body: {
            email: email, // required, Email address to reset the password.
            otp: otp, // required, OTP sent to the email.
            password: password, // required, New password.
        },
    });
    return data;
};
const sendVerificationOTP = async (payload) => {
    const { email } = payload;
    const data = await auth.api.sendVerificationOTP({
        body: {
            email: email, // required, Email address to send the OTP.
            type: "email-verification", // required, Type of the OTP.
        },
    });
    return data;
};
const me = async (payload) => {
    const { email } = payload;
    const user = await prisma.user.findUnique({
        where: {
            email,
        },
    });
    console.log(user);
    return user;
};
export const authServices = {
    emailLogin,
    emailRegister,
    googleSignInSuccess,
    logout,
    emailOTPVerification,
    resetPasswordRequest,
    checkVerificationOTP,
    resetPassword,
    sendVerificationOTP,
    me
};
//# sourceMappingURL=auth.services.js.map