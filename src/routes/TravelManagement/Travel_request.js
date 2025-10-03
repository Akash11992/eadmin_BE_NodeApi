const express = require("express");
const VerifyToken = require("../../middlewares/authMiddleware");
const autoWrapRoutes = require("../../../utils/autoWrapRoutes");
const decryptRequest = require("../../middlewares/decryptRequest");
const encryptResponse = require("../../middlewares/encryptResponse");
const router = autoWrapRoutes(express.Router());
const travel_controller =require("../../controllers/TravelManagement/travel_request_controller");
const path = require("path");
const multer = require('multer');

const DIR = path.join(__dirname, "../../uploads/travel_vendor_files");

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, DIR);
    },
    filename: (req, file, cb) => {
        cb(null, file.originalname);
    },
});
const upload = multer({ storage: storage });

router.post("/insert_travel_request",VerifyToken,upload.single('p_file_name'),decryptRequest,encryptResponse,travel_controller.insert_travel_request);
router.post("/insert_vendor_details",VerifyToken,upload.array('p_file_name'),decryptRequest,encryptResponse,travel_controller.insert_vendor_details);
router.post("/get_details_by_user_id",VerifyToken,decryptRequest,encryptResponse,travel_controller.get_details_user_id);
router.post("/get_by_id",VerifyToken,decryptRequest,encryptResponse,travel_controller.get_by_id);
router.post("/book_vendor",VerifyToken,decryptRequest,encryptResponse,travel_controller.book_vendor);
router.post("/final_hod_approval",decryptRequest,encryptResponse,travel_controller.final_hod_approval);

router.get('/final_hod_approval/:p_reference_id/:p_STATUS/:p_remarks/:p_user_id', upload.any(),decryptRequest,encryptResponse, travel_controller.final_hod_approval1);

router.post("/add_prereferences",upload.single('traveller_document'),VerifyToken,decryptRequest,encryptResponse,travel_controller.prereferences_details);
router.post("/get_prereferences_details",VerifyToken,decryptRequest,encryptResponse,travel_controller.get_prereferences_details);
module.exports = router;