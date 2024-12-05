var express = require('express');
const userController = require('../controller/userController');
const passport = require('passport');

var router = express.Router();

/* GET users listing. */
router.get('/',userController.loadhome );

router.get('/shop',userController.loadShop)

router.get('/product',userController.loadProduct)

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


router.get("/single-product",(req,res)=>{
    res.render('user/single-product-details')
})



router.get('/logout',userController.logout)








module.exports = router;
