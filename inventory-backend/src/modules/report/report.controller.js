const catchAsync = require('../../utils/catchAsync');
const sendResponse = require('../../utils/sendResponse');
const messages = require('../../constants/messages');
const reportService = require('./report.service');

const summary = catchAsync(async (req, res) => {
  const data = await reportService.getSummary(req.user._id, req.params.shopId, req.query);
  sendResponse(res, { message: messages.FETCHED, data });
});

const stockReport = catchAsync(async (req, res) => {
  const data = await reportService.getCurrentStockReport(req.user._id, req.params.shopId);
  sendResponse(res, { message: messages.FETCHED, data });
});

const lowStock = catchAsync(async (req, res) => {
  const data = await reportService.getLowStockReport(req.user._id, req.params.shopId);
  sendResponse(res, { message: messages.FETCHED, data });
});

const dailySales = catchAsync(async (req, res) => {
  const data = await reportService.getDailySales(req.user._id, req.params.shopId, req.query);
  sendResponse(res, { message: messages.FETCHED, data });
});

const monthlySales = catchAsync(async (req, res) => {
  const data = await reportService.getMonthlySales(req.user._id, req.params.shopId, req.query);
  sendResponse(res, { message: messages.FETCHED, data });
});

const topProducts = catchAsync(async (req, res) => {
  const data = await reportService.getTopSellingProducts(req.user._id, req.params.shopId, req.query);
  sendResponse(res, { message: messages.FETCHED, data });
});

module.exports = {
  summary,
  stockReport,
  lowStock,
  dailySales,
  monthlySales,
  topProducts,
};
