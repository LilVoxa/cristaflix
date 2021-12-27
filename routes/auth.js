const express = require('express');
const authController = require('../controllers/auth');

const router = express.Router();
          
router.post('/register', authController.register);

router.post('/login', authController.login);

router.post('/forgotpassword', authController.forgotpassword);

router.post('/updatepassword', authController.updatepassword);

router.post('/verification_code', authController.code);

router.get('/theme', authController.color);

router.get('/logout', authController.logout);

module.exports = router;