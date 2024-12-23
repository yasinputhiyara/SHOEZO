const { loadLogin, verifyLogin } = require("./userController");
const {Admin} = require('../model/Admin')
const {User}= require('../model/User')
const bcrypt = require('bcrypt');
const { Product,Catergory,Brand} = require('../model/Product')

module.exports = {

    loadLogin: async (req, res) => {
        try {
            // Retrieve error message from session and clear it afterward
            const error = req.session.error || null;
            req.session.error = null;
    
            // If already logged in as admin, redirect to the admin dashboard
            if (req.session.admin) {
                return res.redirect('/admin');
            }
    
            // Render the login page with error messages if any
            res.render('admin/login', { error });
        } catch (err) {
            console.error('Error loading login page:', err);
            res.status(500).redirect('/error'); // Redirect to error page on failure
        }
    },
    
    verifyLogin: async (req, res) => {
        try {
            const { username, password } = req.body;
    
            // Find admin user with the provided username
            const admin = await User.findOne({ username, isAdmin: true });
    
            if (admin) {
                // Compare the provided password with the hashed password in the database
                const passwordMatch = await bcrypt.compare(password, admin.password);
    
                if (passwordMatch) {
                    // Store admin session and redirect to dashboard
                    req.session.admin = true;
                    return res.redirect('/admin');
                } else {
                    // Invalid password
                    req.session.error = 'Invalid username or password';
                    return res.redirect('/admin/login');
                }
            } else {
                // Username not found
                req.session.error = 'Invalid username or password';
                return res.redirect('/admin/login');
            }
        } catch (err) {
            console.error('Error verifying login:', err);
            return res.redirect('/error'); // Redirect to error page on failure
        }
    },
    

    loadDashboard: async (req,res)=>{
        try {
            if(req.session.admin){
                res.render('admin/dashboard')
            }else{
                res.redirect('/admin/login')
            }
            
        } catch (error) {
            
        }
        
    },

    viewUsers: async (req,res)=>{
        try {

            if(req.session.admin){
                const users = await User.find({})
                res.render('admin/view-users',{users})
            }else{
                res.redirect('/admin')
            }
            
        } catch (error) {
            
        }
       
    },
    updateUser:async (req,res)=>{
        try {
            if(req.session.admin){
                const userId = req.params._id
                 const user = await User.findOne({_id:userId})
                 res.render('admin/update-user',{userId , user})
            }else{
                res.redirect("/admin")
            }
        } catch (error) {
            
        }
    },
    verifyUpdate:async (req,res)=>{
        try {

            const userId = req.params._id;
            const {username , email , userRole} = req.body
            
            const updatedUser = await User.findByIdAndUpdate(
                {_id:userId},
                { username, email,  role: userRole },
                { new: true, runValidators: true }
              );
            
            console.log(updatedUser)
            res.redirect("/admin/view-users")
        } catch (error) {
            console.error('Error updating user:', error);
            res.status(500).send('An error occurred while updating the user');            
        }
    } ,

    logout : async (req,res)=>{
        try {
            req.session.destroy(err=>{
                if(err){
                    console.log("Error Destroying Session" ,err);
                                       
                }
                res.redirect('/admin/login')
            })
        } catch (error) { 
            console.log("Logout Error")
            
        }
    }
    
}