const express = require('express');
const authController = require('../controllers/auth');
const router = express.Router();
          
router.post('/register', authController.register);
router.post('/login', authController.login);
router.post('/forgotpassword', authController.forgotpassword);
router.post('/updatepassword', authController.updatepassword);
router.post('/updatesettings', authController.updatesettings);
router.get('/logout', authController.logout);

module.exports = router;