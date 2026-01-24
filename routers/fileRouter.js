const { Router } = require('express');
const router = Router();
const fileController = require('../controllers/fileController');
const multer = require('multer');
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

const { isAuth } = require('../middleware/authMiddleware');

router.get('/', isAuth, fileController.getDashboard);
router.get('/upload', isAuth, (req, res) => res.render('upload'));
router.post('/upload', isAuth, upload.single('file'), fileController.uploadFile);
router.get('/download/:id', isAuth, fileController.downloadFile);
router.post('/check-flag/:id', isAuth, fileController.checkFlag);


module.exports = router;
