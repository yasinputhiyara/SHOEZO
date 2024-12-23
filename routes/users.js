var express = require('express');
const userController = require('../controller/userController');
const productDetails = require ('../controller/product-detailController')
const {userAuth}= require('../middleware/auth')
const passport = require('passport');

var router = express.Router();

/* GET users listing. */
router.get('/',userController.loadhome );

router.get('/shop',userController.loadShop)

router.get('/login',userController.loadLogin)
router.post ('/verify',userController.verifyLogin)


router.get('/register',userController.loadRegister)
router.post('/register',userController.verifyRegister)

router.post('/verify-otp',userController.verifyOtp)
router.post('/resend-otp' , userController.resendOtp)

router.get('/auth/google',passport.authenticate('google',{scope:['profile','email']}))
router.get('/auth/google/callback',passport.authenticate('google',{failureRedirect:'/login'}),(req,res)=>{
    res.redirect('/')
}) 


router.get("/view-productDetails",productDetails.productDetails)




router.get('/logout',userController.logout)








module.exports = router;
