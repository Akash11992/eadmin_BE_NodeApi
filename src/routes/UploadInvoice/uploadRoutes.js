const express = require('express');
const router = express.Router();
const multer = require('multer');
const storage = multer.diskStorage({
    destination: function (req, files, cb) {
        cb(null, 'uploads/')
    },
    filename: function (req, files, cb) {
        cb(null, files.originalname)
    }
});
const upload = multer({ storage: storage });

// const upload = multer({ dest: 'uploads/' });
const uploadController = require("../../controllers/UploadInvoice/uploadController")
const verifyToken = require('../../middlewares/authMiddleware') // JWT verification middleware


// router.post("/upload", upload.single("file"), uploadController.getuploadFile);
router.post("/upload", upload.array("files"), uploadController.getuploadFile);


module.exports = router;

