const fileUploadValidate = (req, res, next) => {
    const image = req.file;
  
    // Combined allowed file types and their extensions
    const allowedFiles = {
      'png': 'image/png',
      'jpeg': 'image/jpeg',
      'jpg': 'image/jpeg',
      'pdf': 'application/pdf',
      'doc': 'application/msword'
    };
  
    // Allowed file size in MB (100 MB in this case)
    const allowedFileSize = 100;
  
    // Check if a file is uploaded
    if (!image) {
      return res.status(400).json({ success: false, message: "No file uploaded." });
    }
  
    // Get the extension of the uploaded file
    const fileExtension = image.originalname.split('.').pop().toLowerCase();
  
    // Check if the uploaded file is allowed
    if (!allowedFiles[fileExtension] || allowedFiles[fileExtension] !== image.mimetype) {
      return res.status(400).json({
        success: false,
        message: 'Invalid file type. Allowed types: PNG, JPEG, JPG, PDF, DOC.'
      });
    }
  
    // Check if the file size is within the allowed limit
    if ((image.size / (1024 * 1024)) > allowedFileSize) {
      return res.status(400).json({
        success: false,
        message: `File too large. Maximum allowed size is ${allowedFileSize}MB.`
      });
    }
  
    // Proceed to the next middleware if validation passes
    return next();
  };
  
  module.exports = fileUploadValidate;
  