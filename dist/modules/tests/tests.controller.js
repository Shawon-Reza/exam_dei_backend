import { catchAsyncError } from "../../Errors/catchAsyncError";
import { testsService } from "./test.services";
const getTest = catchAsyncError(async (req, res) => {
    console.log("Get Test Controller Triggered::", req.query);
    const result = await testsService.getTest(req.query);
    return res.status(200).json({
        status: 200,
        success: true,
        message: "Test fetched successfully",
        data: result
    });
});
const createTest = catchAsyncError(async (req, res) => {
    const result = await testsService.createTest(req.body);
    res.status(200).json({
        status: 200,
        success: true,
        message: "Test created successfully",
        data: result
    });
});
const deleteTrestByID = catchAsyncError(async (req, res) => {
    const { id } = req.params;
    const result = await testsService.deleteTrestByID(id);
    res.status(200).json({
        status: 200,
        success: true,
        message: "Test deleted successfully",
        data: result
    });
});
const updateTest = catchAsyncError(async (req, res) => {
    const result = await testsService.updateTest(req.body, req.params.id);
    res.status(200).json({
        status: 200,
        success: true,
        message: "Test updated successfully",
        data: result
    });
});
export const testsController = {
    getTest,
    createTest,
    deleteTrestByID,
    updateTest
};
//# sourceMappingURL=tests.controller.js.map