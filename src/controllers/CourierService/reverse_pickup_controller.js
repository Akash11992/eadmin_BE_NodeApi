const ValidationException = require("../../../exceptions/validationException");
const reverse_pickup_model = require("../../models/CourierService/reverse_pickup_model");



const reverse_pickup_controller = {
  insert_domestic_courier: async (req, res) => {
    if (req.body.reverse_id === null || req.body.user_id === null || req.body.company_id === null) {
      throw new ValidationException("All fields are required")
    }
    else {
      const travel_request_details = await reverse_pickup_model.insert_reverse_pickup_details(req);
      return {
        data: travel_request_details[0][0].result,
        reverse_token: travel_request_details[0][0].reference_id,
        success: true,
        error: false,
        message: "Details Added Successfully",
      };
    }
  },
  insert_international_courier: async (req, res) => {
    if (req.body.travel_id === null || req.body.user_id === null || req.body.company_id === null) {
      throw new ValidationException("All fields are required")
    }
    else {
      const travel_request_details = await reverse_pickup_model.insert_international_pickup_details(req);
      return {
        data: travel_request_details[0][0].result,
        reverse_token: travel_request_details[0][0].reference_id,
        success: true,
        error: false,
        message: "Details Added Successfully",
      };
    }
  },
  getall_international_details: async (req, res) => {
    if (req.body.p_rolewise === null || req.body.p_user_id === null || req.body.p_filter === null) {
      throw new ValidationException("All fields are required")
    }
    else {
      const travel_request_details = await reverse_pickup_model.get_all_international_pickup_details(req);
      return {
        data: travel_request_details[0],
        success: true,
        error: false,
        message: "Details get successfully",
      };
    }
  },

  get_id_international_details: async (req, res) => {
    if (req.body.token_id === null) {
      throw new ValidationException("All fields are required")
    }
    else {
      const travel_request_details = await reverse_pickup_model.get_id_international_pickup_details(req);
      console.log(travel_request_details, "travel_request_details");
      return {
        data: travel_request_details[0],
        success: true,
        error: false,
        message: "Details get details  Successfully",
      };
    }
  },
  delete_id_international_details: async (req, res) => {
    if (req.body.token_id === null) {
      throw new ValidationException("All fields are required")
    }
    else {
      const travel_request_details = await reverse_pickup_model.delete_id_international_pickup_details(req);
      return {
        data: travel_request_details[0][0].result,
        success: true,
        error: false,
        message: "Details deleted Successfully",
      };
    }

  },
}
module.exports = reverse_pickup_controller;