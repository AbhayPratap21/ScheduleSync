const multer = require('multer');
const { randomUUID } = require('crypto');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads'); // Ensure this folder exists
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = `${randomUUID()}-${file.originalname}`;
    cb(null, uniqueSuffix);
  }
});

const upload = multer({ storage: storage });

module.exports = upload;
