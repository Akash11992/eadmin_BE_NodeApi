const express = require("express");
const autoWrapRoutes = require("../../../utils/autoWrapRoutes");
const router = autoWrapRoutes(express.Router());
const pettyCashController = require("../../controllers/PettyCashManagement/PettyCashController");
const VerifyToken = require("../../middlewares/authMiddleware");
const multer = require("multer");
const fs = require("fs");

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const dir = "uploads/pettyCashFiles";
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    cb(null, dir);
  },
  filename: function (req, file, cb) {
    // const modifiedName = file.originalname.replace(/\s+/g, "");
    const modifiedName = file.originalname;
    cb(null, modifiedName);
    console.log(modifiedName, "modifiedName");
  },
});

const upload = multer({ storage: storage });
router.post(
  "/get-voucher-pettycash",
  VerifyToken,
  pettyCashController.getVoucherPettyCash
);
router.post(
  "/insert-vouchers",
  VerifyToken,
  upload.array("file"),
  pettyCashController.insertVoucherPettyCash
);
//router.get("/approve/:refId/:voucherType", pettyCashController.conveyanceApproveVoucher);
router.get("/approve", pettyCashController.conveyanceApproveVoucher);
router.post("/reject", pettyCashController.conveyanceRejectVoucher);
router.get("/approve-admin", pettyCashController.approveAdminApprovePettyCash);
router.post("/reject-admin", pettyCashController.approveAdminRejectPettyCash);
router.post(
  "/raise-query-admin",
  pettyCashController.approveAdminRaiseQueryPettyCash
);
// router.put("/update-voucher", pettyCashController.updateVoucherPettyCash);
router.post(
  "/delete-voucher",
  VerifyToken,
  pettyCashController.deleteVoucherPettyCash
);
router.post(
  "/balance-update",
  VerifyToken,
  pettyCashController.updateBalanceTable
);
router.post(
  "/get-dashboard-data",
  VerifyToken,
  pettyCashController.getDashboardTable
);

// router.post("/insert-send-vouchers", pettyCashController.insertSendVoucherPettyCash);
router.get("/petty-dropdown", pettyCashController.getPettyCashDropdown);
router.post(
  "/summary-balance",
  VerifyToken,
  pettyCashController.summaryBalancedataPettyCash
);
router.post(
  "/get-summary-balance",
  pettyCashController.getBalanceSummaryPettyCashData
);
router.post(
  "/alert_petty_cash",
  VerifyToken,
  pettyCashController.alertPettyCash
);
router.get(
  "/get_all_alert_petty_cash",
  pettyCashController.getAllAlertPettyCash
);
router.post(
  "/alert_petty_cash_delete",
  pettyCashController.alertPettyCashDelete
);
router.post("/insertEmailRecord", pettyCashController.insertEmailRecord);
router.get(
  "/get_all_email_petty_cash_alert",
  pettyCashController.getAllEmailPettyCashAlert
);
router.get("/approval1/:company_id", pettyCashController.updateEmailApproval1);
router.get("/reject1", pettyCashController.rejectEmailApproval1);
router.get("/approval2/:company_id", pettyCashController.updateEmailApproval2);
router.post("/statusClose", pettyCashController.updateEmailStatus);
router.post("/payemntPaid", pettyCashController.accountVoucherPaymentPettyCash);
router.post("/add-company", VerifyToken, pettyCashController.addCompany);
router.post("/resend-email", VerifyToken, pettyCashController.resendEmail);

// router.post('/update-status', pettyCashController.updatePettyCashStatus);
// router.put("/update-pettycash-voucher", pettyCashController.updatePettyCashVoucher);
// router.get("/office-boys", pettyCashController.getOfficeBoyDetails);
module.exports = router;
