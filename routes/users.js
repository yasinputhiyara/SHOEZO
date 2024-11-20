var express = require('express');
const userController = require('../controller/userController');

var router = express.Router();

/* GET users listing. */
router.get('/',userController.loadhome );

router.get('/product',userController.loadProduct)

router.get('/login',userController.loadLogin)

router.get('/register',userController.loadRegister)

router.post('/register',userController.verifyRegister)

router.post ('/verify',userController.verifyLogin)





module.exports = router;
