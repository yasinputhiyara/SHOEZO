// const { User } = require('../connection/connection');
const { User } = require('../model/User');
const {Brand,Product,Category}= require ('../model/Product');
const {Banner}= require ("../model/Banner")
const bcrypt = require('bcrypt');
const nodemailer = require('nodemailer');
require("dotenv").config()
// const { getMaxListeners } = require('../app');


function generateOtp() {
    return Math.floor(100000 + Math.random() * 900000).toString()
}

async function sendVerificationEmail(email, otp) {
    try {

        const transporter = nodemailer.createTransport({
            service: "gmail",
            port: 587,
            secure: false,
            requireTLS: true,
            auth: {
                user: process.env.NODEMAILER_EMAIL,
                pass: process.env.NODEMAILER_PASSWORD,
                // user:"yasinputhiyara@gmail.com",
                // pass:"tteb fuqd yeug qtpu"
            }


        })

        const info = await transporter.sendMail({
            from: process.env.NODEMAILER_EMAIL,
            // from:"yasinputhiyara@gmail.com",
            to: email,
            subject: "Verify your account",
            text: `Your OTP is ${otp}`,
            html: `<b> Your OTP ${otp} </b>`
        })

        return info.accepted.length > 0

    } catch (error) {
        console.error("Error sending email", error)
        return false

    }
}


const securePassword = async (password) => {
    try {
        const passwordHash = await bcrypt.hash(password, 10)
        return passwordHash


    } catch (error) {

    }
};


module.exports = {

    loadhome: async (req, res) => {
        try {
            // const user = req.session.user;
            // if (user) {
            //     return res.render('user/home', { title: "Home", user });
            // } else {
            //     return res.render('user/home');
            // }

            const today = new Date().toISOString();
            const findBanner = await Banner.find({
                startDate:{$lt:new Date(today)},
                endDate:{$gt: new Date(today)}
            })

            const user = req.session.user;
            const  categories = await Category.find({isListed:true})
            let productData = await Product.find({
                // isBlocked:false,
                category:{$in:categories.map(category=>category._id)},
                quantity:{$gt:0}

            })
            // console.log(productData)

            // productData.sort((a,b)=> new Date(b.createOn)-new Date(a.createOn))
            // productData = productData.slice(0,4);


            if(user){
                const userData = await User.findOne({_id:user._id})
                return res.render('user/home' , {user:userData , products:productData ,banner:findBanner || []})
            } else {
                return res.render('user/home',{products:productData ,banner:findBanner || []})
            }
            
        } catch (error) {
            console.error("Error loading home:", error);
            res.status(500).send("An error occurred");
        }
    },

    loadShop: async (req,res)=>{
        try {

            const user  =req.session.user
            const userData  = await User.findOne({_id:user })
            const categories = await Category.find({isListed:true})
            const categoryIds = categories.map((category)=>category._id.toString())

            //pagination
            const page = parseInt(req.query.page) || 1;
            const limit = 9
            const skip = (page-1)*limit;
            const products = await Product.find({
                // isBlocked:false,
                category:{$in:categoryIds},
                quantity:{$gt:0}
            }).sort({createdOn : -1}).skip(skip).limit(limit)

            const totalProducts = await Product.countDocuments({
                // isBlocked:false,
                category:{$in:categoryIds},
                quantity:{$gt:0}

            })

            const totalPages = Math.ceil(totalProducts/limit)

            const brands = await Brand.find({isBlocked:false});
            const categorieswithIds = categories.map(category=>({_id:category._id,name:category.name}))


            res.render('user/shop', {
                user:userData,
                products:products,
                category:categorieswithIds,
                brand:brands,
                totalProducts:totalProducts,
                currentPage:page,
                totalPages:totalPages,
                

            })
        } catch (error) {
            console.error(error)
            
        }
    },

    loadRegister: async (req,res)=>{

        if(!req.session.user){
            res.render("user/register")
        }else{
            res.redirect('/')
        }

    },

    verifyRegister: async (req, res) => {
        try {

            const { username, email, phone, password } = req.body
            // console.log(req.body)

            const existingUser = await User.findOne({ email });
            if (existingUser) {
                res.session.error = "User with email already exist"
                res.redirect("/login")
                console.log("User already Exist");
            } else {
                const otp = generateOtp();
                // console.log("Email being sent to:", email);

                const emailSent = await sendVerificationEmail(email, otp)
                if (!emailSent) {
                    return res.json('email-error')
                }

                req.session.userOtp = otp
                req.session.userData = { username, phone, email, password }

                console.log(req.session.userData);


                res.render('user/verify-otp', { title: "OTP VERIFICATION", user: req.session.userData })
                console.log("OTP Sent ", otp)
            }


        } catch (error) {
            console.error("Signup Error", error);
            res.status(500).send("Internal Server Error");
        }
    },

    verifyOtp: async (req, res) => {
        try {
            const { otp } = req.body;  

            console.log('Provided OTP:', otp);
            console.log('Session Data:', req.session);

            if (otp === req.session.userOtp) {
                const user = req.session.userData;
                console.log('Verify - otp user:', user);

                const passwordHash = await securePassword(user.password);
                console.log('Password Hash:', passwordHash);

                const saveUserData = new User({
                    username: user.username,
                    email: user.email,
                    phone: user.phone,
                    password: passwordHash
                });

                try {
                    await saveUserData.save();
                    console.log('User Saved Successfully:', saveUserData);
                } catch (error) {
                    console.error('Error Saving User:', error);
                    return res.status(500).json({ success: false, message: "Error saving user" });
                }

                req.session.user = saveUserData._id;
                console.log('Session User:', req.session.user);

                return res.json({ success: true, redirectUrl: "/login" });
            } else {
                console.error('Invalid OTP');
                return res.status(400).json({ success: false, message: "Invalid OTP, please try again" });
            }

        } catch (error) {
            console.error('Error Verifying OTP:', error);
            return res.status(500).json({ success: false, message: "An error occurred" });
        }
    },


    resendOtp: async (req, res) => {
        

        try {
            console.log("USER DATA", req.session.userData)
            const { email } = req.session.userData

            if (!email) {
                return res.status(400).json({ success: false, massage: "Email not found in session" })

            }

            const otp = generateOtp()
            req.session.userOtp = otp

            const emailSent = await sendVerificationEmail(email, otp)
            if (emailSent) {
                console.log("Resend OTP ", otp);
                res.status(200).json({ success: true, message: "OTP Resend Successfully" })

            } else {
                res.status(500).json({ success: false, message: "Failed to resend OTP , please try again" })
            }


        } catch (error) {

            console.error("Error Resending OTP ", error)
            res.status(500).json({ success: false, message: "Internal Server Error" })

        }

    },

    loadLogin: async (req, res) => {
        try {

            const error = req.session.error || null;
            req.session.error = null;
            if (req.session.user) {
                res.redirect('/');
            } else {
                res.render('user/login', { error, title: "Login" });
            }
        } catch (error) {

        }

    },

    verifyLogin: async (req, res) => {

        try {

            const { username,  password } = req.body
            

            const user = await User.findOne({ isAdmin: 0, username: username });

            if (!user) {
                return res.render("user/login", { message: "USer not found" })
            }
            if (user.isBlocked) {
                return res.render("user/login", { message: "User is Blocked by Admin" })

            }

            const passwordMatch = await bcrypt.compare(password, user.password)

            if (!passwordMatch) {
                return res.render("user/login", { message: "Incorrect Password" })
            }

            req.session.user = {
                _id: user._id,
                username: user.username,
            };
            res.redirect("/")



        } catch (error) {

            console.error("Login Error" , error);
            res.render("user/login" , {message :"Login Failed please try again later"})

        }
    },


    logout: async (req,res)=>{
        try {
            req.session.destroy((err)=>{
                if(err){
                    console.log("Session destruction error" ,err.message)
                }
                return res.redirect('/')
            })
        } catch (error) {
            console.error("Logout Error",error)
            res.redirect("error")
            
        }

    }






}


