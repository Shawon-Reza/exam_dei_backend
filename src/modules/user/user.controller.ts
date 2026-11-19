import { Request, Response } from "express";
import { catchAsyncError } from "../../Errors/catchAsyncError"
import { userService } from "./user.service";


const userInfo = catchAsyncError(async (req: Request, res: Response) => {

    const result = await userService.userInfo(req);

    

    res.status(200).json({
        status: 200,
        success: true,
        message: "User info fetched successfully",
        data: result
    })
})

export const userController = {
    userInfo,
}