const { loadLogin, verifyLogin } = require("./userController");
const {Admin} = require('../model/Admin')
const bcrypt = require('bcrypt');

module.exports = {

    loadLogin: async (req, res) => {
        try {
            const error = req.session.error || null; // Get error message from the session
            req.session.error = null; // Clear the error message after it's displayed
            if (req.session.admin) {
                res.redirect('/admin/dashboard');
            } else {
                res.render('admin/login', { error }); // Pass the error to the view
            }
        } catch (error) {
            

        }

    },

    verifyLogin:async (req,res)=>{
        try {
            const username = req.body.username;
            const password = req.body.password;

            const admin = await Admin.findOne({ username: username });

            if (admin) {
                const passwordMatch = await bcrypt.compare(password, admin.password);

                if (passwordMatch) {
                    req.session.admin = req.body.username; // Set session variable for admin
                    res.redirect("/admin/dashboard");
                    console.log("Admin login success");
                } else {
                    req.session.error = "Password doesn't match"; // Set error message in session
                    return res.redirect('/admin'); // Redirect to login page
                }
            } else {
                req.session.error = "Invalid username"; // Set error message in session
                return res.redirect('/admin'); // Redirect to login page
            }

        } catch (error) {
            console.error(error);
            res.status(500).send("Internal Server Error");
        }
    },

    loadDashboard: async (req,res)=>{
        if(req.session.admin){
            res.render('admin/dashboard')
        }else{
            res.redirect('/admin')
        }
    },

    viewUsers: async (req,res)=>{
        if(req.session.admin){
            res.render('admin/view-users')
        }else{
            res.redirect('/admin')
        }
    }
}