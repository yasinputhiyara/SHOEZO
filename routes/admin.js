var express = require('express');
const userController = require('../controller/userController'); 
const adminController = require('../controller/adminController');
const customerController = require ('../controller/customerController')
const productController = require('../controller/productController');
const categoryController = require('../controller/categoryController')
const brandController = require ('../controller/brandController')
const bannerController = require('../controller/bannerController')

const upload = require ('../middleware/multer')
const multer = require('multer')
const path = require('path')

const {userAuth , adminAuth} = require("../middleware/auth");
const { Category } = require('../model/Product');
var router = express.Router();

// let storage = multer.diskStorage({
//     destination: 'public/product-images/',
//     filename: (req, file, cb) => {
//       cb(null, Date.now() + path.extname(file.originalname));
//     },
//   });
  
//   let upload = multer({ storage: storage });



 
/* GET home page. */
router.get('/login',adminController.loadLogin);

router.post('/verify',adminController.verifyLogin);

router.get('/',adminAuth,adminController.loadDashboard)

// router.get('/view-users',adminController.viewUsers)
router.get("/view-users" , adminAuth , customerController.customerInfo)
router.get('/block-user',adminAuth , customerController.blockCustomer)
router.get('/unblock-user',adminAuth , customerController.unBlockCustomer)

// router.get('/update-user/:_id',adminAuth,adminController.updateUser)
// router.put('/update-user/:_id' , adminController.verifyUpdate)

router.get('/view-products',adminAuth,productController.getProduct )
router.get('/add-product',adminAuth,productController.getAddProduct)

router.post('/add-product',adminAuth,upload.array("images", 4),productController.addProduct)

router.get('/blockProduct',adminAuth,productController.blockProduct)
router.get('/unblockProduct',adminAuth,productController.unblockProduct)
router.get('/edit-product',productController.getEditProduct)
router.post('/edit-product/:id' ,upload.array('images',4), productController.editProduct)
router.post('/deleteImage' ,productController.deleteImage)
router.post('/addProductOffer', productController.addOffer)
router.post('/removeProductOffer', productController.removeOffer)


router.get('/view-category' ,adminAuth,categoryController.categoryInfo)
router.post('/add-category',adminAuth ,categoryController.addCategory)

router.post('/addCategoryOffer',adminAuth,categoryController.addCategoryOffer)
router.post('/removeCategoryOffer',adminAuth,categoryController.removeCategoryOffer)

router.get("/listCategory" ,adminAuth, categoryController.getListCategory);
router.get('/unlistCategory',adminAuth , categoryController.getUnlistCategory)
 
router.get("/editCategory",adminAuth,categoryController.getEditCategory)
router.post("/editCategory/:id",adminAuth , categoryController.editCategory)

router.get('/view-brands',adminAuth,brandController.getBrand)
router.post('/addBrand',adminAuth,upload.single('image'),brandController.addBrand)

router.get('/blockBrand' ,adminAuth, brandController.blockBrand)
router.get('/unblockBrand',adminAuth, brandController.unblockBrand)


router.get("/view-banner", bannerController.getBanner)
router.get('/add-banner',bannerController.getAddBanner);
router.post('/add-banner',upload.single('images'),bannerController.addBanner);
router.get('/deleteBanner', bannerController.deleteBanner)

router.get('/logout',adminController.logout)


module.exports = router;
