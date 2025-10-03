const travel_request_model = require("../../models/TravelManagement/travel_request_model");
const NotFoundException = require("../../../exceptions/notFoundException");
const ValidationException = require("../../../exceptions/validationException");
const {
  generateHtmlTemplate,
} = require("../../../templates/EmailApproval/emailApprovalTemplate");
const { ROLE_ENUM } = require("../../../enum/userRole");
require("dotenv").config();

const travel_request_controller = {
  insert_travel_request: async (req, res) => {
    const {
      p_user_id,
      p_traveller_name,
      p_traveller_employee_id,
    } = req.body;

    // Input validation
    if (!p_user_id || !p_traveller_name || !p_traveller_employee_id) {
      throw new ValidationException("All fields are required");
    }
    // Call model
    const travel_request_details = await travel_request_model.insert_travel_request(req);

    // Return response
    return {
      data: travel_request_details[0][0].result,
      reference_id: travel_request_details[0][0].reference_id,
      success: true,
      error: false,
      message: "Details added successfully",
    };
  },

  // ======================================


  insert_vendor_details: async (req, res) => {
    const payload = JSON.parse(req.body);
    const userDetails = req.user;
console.log(req.body,"fg")
    // Validation check
    const isInvalid =
      payload.length === 0 ||
      payload.some(
        (item) =>
          (item.reference_id == null ||
            item.travel_id == null ||
            item.journey_id == null ||
            item.vendorName == null) &&
          !item.TRVD_ID
      );

    if (isInvalid) {
      throw new ValidationException("All fields are required");
    }
    const travel_request_details = await travel_request_model.insert_vendor_details(payload, userDetails);
    return {
      data: travel_request_details[0][0].result,
      success: true,
      error: false,
      message: "Vendor details added successfully",
    };
  },


  // ===================================================

  get_details_user_id: async (req, res) => {
    const userDetails = req.user;
    const { p_user_id } = req.body;

    if (!p_user_id || p_user_id.length === 0) {
      throw new ValidationException("User ID is required");
    }

    const hodAction = userDetails.role_name === ROLE_ENUM.TRAVEL_HOD;

    const travel_request_details = await travel_request_model.get_by_user_id(req, userDetails);

    if (!travel_request_details || travel_request_details.length === 0) {
      throw new NotFoundException("No travel request details found");
    }
    return {
      data: travel_request_details[0],
      success: true,
      error: false,
      hodAction,
      count: travel_request_details[1][0].total_count,
    };
  },


  // ========================================================
  get_by_id: async (req, res) => {
    if (req.body.p_reference_id === null) {
      throw new ValidationException("All fields are required")
    } else {
      const travel_request_details = await travel_request_model.get_by_id(
        req
      );
      const data = travel_request_details[0];
      for (let i = 0; i < data.length; i++) {
        if (data[i].TRF_UPLOADED_DOCS) {
          data[i].TRF_UPLOADED_DOCS_URL = `${process.env.PROTOCOL}://${req.get(
            "host"
          )}/travelVendorDoc/${data[i].TRF_UPLOADED_DOCS}`;
        }
      }
      const finalVendorDetails = travel_request_details[0][0]?.final_vendor_details;
      for (let i = 0; i < finalVendorDetails?.length; i++) {
        if (finalVendorDetails[i].TRVD_DOCUMENT_FILE) {
          finalVendorDetails[i].TRVD_DOCUMENT_FILE_URL = `${process.env.PROTOCOL
            }://${req.get("host")}/travelVendorDoc/${finalVendorDetails[i].TRVD_DOCUMENT_FILE
            }`;
        }
      }
      const VendorDetails = travel_request_details[0][0]?.vendor_details;
      for (let i = 0; i < VendorDetails?.length; i++) {
        if (VendorDetails[i].TRVD_DOCUMENT_FILE) {
          VendorDetails[i].TRVD_DOCUMENT_FILE_URL = `${process.env.PROTOCOL
            }://${req.get("host")}/travelVendorDoc/${VendorDetails[i].TRVD_DOCUMENT_FILE
            }`;
        }
      }
      return {
        data: travel_request_details[0],
        success: true,
        error: false,
        message: "Details Get Successfully",
      };
    }
  },

  // ===================================================================================
  book_vendor: async (req, res) => {

    const payload = req.body
    if (
      payload.length === 0 ||
      payload.some((item) => item.TRVD_REFERENCE_ID == null)
    ) {
      throw new ValidationException("All fields are required")
    }
    else {
      const travel_request_details = await travel_request_model.book_vendor(
        payload
      );
      return {
        data: travel_request_details[0][0].result,
        success: true,
        error: false,
        message: "Vendor Details Add Successfully",
      };
    }
  },

  final_hod_approval: async (req, res) => {
    if (req.body.p_reference_id === null) {
      throw new ValidationException("All fields are required")

    } else {
      const travel_request_details = await travel_request_model.final_hod(
        req
      );
      return travel_request_details[0][0].result;
    }
  },

  final_hod_approval1: async (req, res) => {
    if (req.params.p_reference_id === null) {
      throw new ValidationException("All fields are required")
    } else {
      const travel_request_details = await travel_request_model.final_hod1(
        req
      );
      const isApproved = req.params.p_STATUS === "ACCEPT" ? true : false;
      const resultMessage = travel_request_details[0][0].result;
      const isAlreadySubmitted =
        resultMessage === "Response Already Submitted!";

      const html = generateHtmlTemplate(
        isAlreadySubmitted
          ? "Submission Not Allowed"
          : isApproved
            ? "Approved"
            : " Rejected",
        isAlreadySubmitted
          ? "You have already submitted a response for this request."
          : resultMessage,
        isAlreadySubmitted ? "⚠️" : isApproved ? "✔" : "✘",
        isAlreadySubmitted ? "#ffc107" : isApproved ? "#4caf50" : "#f44336"
      );

      res.send(html) ;
    }

  },
  prereferences_details: async (req, res) => {
    if (req.body.traveller_id === null) {
      throw new ValidationException("All fields are required")
    } else {
      const travel_request_details =
        await travel_request_model.prerefeences_details_insert(req);
      return {
        data: travel_request_details[0][0].result,
        success: true,
        error: false,
        message: "Vendor Details Add Successfully",
      };
    }
  },
  get_prereferences_details: async (req, res) => {

    if (req.body.id === null) {
      throw new ValidationException("All fields are required")
    } else {
      const travel_request_details =
        await travel_request_model.prerefeences_details_get(req);
      return {
        data: travel_request_details[0],
        success: true,
        error: false,
        message: "Vendor Details Add Successfully",
      };
    }
  },
};
module.exports = travel_request_controller;