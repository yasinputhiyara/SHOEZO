var express = require('express');
const userController = require('../controller/userController'); 
const adminContoller = require('../controller/adminContoller');
var router = express.Router();

/* GET home page. */
router.get('/',adminContoller.loadLogin);

router.post('/verify',adminContoller.verifyLogin);

router.get('/dashboard',adminContoller.loadDashboard)

router.get('/view-users',adminContoller.viewUsers)


module.exports = router;
