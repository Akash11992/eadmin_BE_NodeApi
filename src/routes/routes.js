const express = require("express");
const AdminHelpdeskRoutes = require("./AdminHelpdesk/adminHelpdeskRoutes");
const commonRoutes = require("./CommonDropdown/commonRoutes");
const courierRoutes = require("./CourierService/courierServiceRoutes");
const attachmentRoutes = require("./attachments/uploadAttachment");
const uploadRoutes = require("../routes/UploadInvoice/uploadRoutes");
const olaupload = require("../routes/TravelManagement/Ola&UberTravelRequestRoutes");
const companyRegistration = require("./SettingModule/companyRegistration");
const loginRoutes = require("./SettingModule/loginRoutes");
const useManage = require("./SettingModule/UserRoutes");
const userRegister = require("./SettingModule/userRegister");
const userPermission = require("./SettingModule/UserPermissionRoutes");
const customerSatisfactionForm = require("./CustomerSatisfactionForm/customerSatisfactionForm");
const Travel_Request = require("./TravelManagement/Travel_request");
const courierReport = require("./CourierService/Courier_report_details_routes");
const scheduler = require("../routes/Scheduler/schedulerRoutes");
const downloadRouter = require("./TravelManagement/Ola&UberTravelRequestRoutes");
const VendorManagement = require("./VendorMangement/vendorRoutes");
const alertTravelManagement = require("./Alert/AlertTravelManagement/alertTravelManagementRoutes");
const logsRoutes = require("./SettingModule/logsRoutes");
const visitorDetailsRoutes = require("./VisitorManagement/VisitorDetailsRoutes");
const travelAirCarReconcile = require("./TravelManagement/airCarReconcileRoutes");
const officesuppliceRoutes = require("./Officesupplies/OfficeSuppliceRoute");
const emailSchedulerRoutes = require("./SettingModule/emailDetailsRoutes");
const pattyCashRoutes = require("./PettyCashManagement/PettyCashRoutes");
const amcLicenseRoutes = require("./AMC/amcLicenseRoutes");
const amcRoute = require("./AMC/amcRoutes");
const amcOfficeLeaseRoutes = require("./AMC/officeLeaseRoutes");
const amcContractRoutes = require("./AMC/amcContractRoutes");
const forgotPasswordRoutes = require("./SettingModule/forgotPassword");
const profileManagementRoutes = require("./SettingModule/profileManagement");
const ssoRoutes = require("./SettingModule/ssoLoginRoutes");
module.exports = (app) => {
  //const DIR = path.join(__dirname, "../../uploads/travel_vendor_files");
  app.use("/uploads", express.static("uploads"));
  app.use("/attachments", express.static("attachments"));
  app.use("/attachmentsEmails", express.static("attachmentsEmails"));
  app.use(
    "/uploads/travel_ola_details",
    express.static("src/uploads/travel_ola_details")
  );
  app.use(
    "/downloadGenerateReport",
    express.static("src/uploads/deptwise_ola_details")
  );
  app.use(
    "/travelVendorDoc",
    express.static("src/uploads/travel_vendor_files")
  );
  app.use("/travelAirCar", express.static("src/uploads/airCarReconcile"));
  app.use("/PettyCashFile",express.static("uploads/pettyCashFiles"))
  app.use("/OfficeSupplies",express.static("src/uploads/OfficeSupplies"))

  app.use(ssoRoutes);
  app.use("/api", loginRoutes);
  app.use("/api", customerSatisfactionForm);
  app.use("/api/adminHelpDesk", AdminHelpdeskRoutes);
  app.use("/api", uploadRoutes);
  app.use("/api", commonRoutes);
  app.use("/api", courierRoutes);
  app.use("/api", companyRegistration);
  app.use("/api", attachmentRoutes);
  app.use("/api", olaupload);
  app.use("/api", companyRegistration);
  app.use("/api", useManage);
  app.use("/api", userRegister);
  app.use("/api", userPermission);
  app.use("/api", Travel_Request);
  app.use("/api/v1", courierReport);
  app.use(scheduler);
  app.use(downloadRouter);
  app.use("/api", VendorManagement);
  app.use("/api", alertTravelManagement);
  app.use("/api", logsRoutes);
  app.use("/api", visitorDetailsRoutes);
  app.use("/api/travelairCarReconcile", travelAirCarReconcile);
  app.use("/api", officesuppliceRoutes);
  app.use("/api", emailSchedulerRoutes);
  app.use("/api", pattyCashRoutes);
  app.use("/api/amc", amcRoute);
  app.use("/api/amcLicense", amcLicenseRoutes);
  app.use("/api/amcOffcieLease", amcOfficeLeaseRoutes);
  app.use("/api/amcContract", amcContractRoutes);
  app.use("/api", forgotPasswordRoutes);
  app.use("/api", profileManagementRoutes);
};
