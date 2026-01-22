const authenticationController = require('../controllers/authenticationController')
const { Router } = require('express');
const router = Router();

router.get('/login', authenticationController.getLogin);
router.get('/register', authenticationController.getRegister);
router.post('/login', authenticationController.postLogin);
router.post('/register', authenticationController.postRegister);
router.get('/logout', authenticationController.logout);

module.exports = router;