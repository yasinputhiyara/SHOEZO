const { loadLogin, verifyLogin } = require("./userController");
const {Admin} = require('../model/Admin')
const {User}= require('../model/User')
const bcrypt = require('bcrypt');
const { Product,Catergory,Brand} = require('../model/Product')

module.exports = {

    loadLogin: async (req, res) => {
        try {
            const error = req.session.error || null; // Get error message from the session
            req.session.error = null; // Clear the error message after it's displayed
            if (req.session.admin) {
                res.redirect('/admin');
            } else {
                res.render('admin/login', { error }); // Pass the error to the view
            }
        } catch (error) {
            

        }

    },

    verifyLogin:async (req,res)=>{
        try {
            
            const {username,password} = req.body
            const admin = await User.findOne({username , isAdmin:true})
            if(admin){
                const passwordMatch = bcrypt.compare(password , admin.password);
                if (passwordMatch){
                    req.session.admin =true ;
                    return res.redirect('/admin')
                }else{
                    return res.redirect('/admin/login')
                }
            }else{
                return res.redirect('/admin/login')
            }

        } catch (error) {
            console.log('login error',error);
            return res.redirect('/error')
            
        }



        // try {
        //     const username = req.body.username;
        //     const password = req.body.password;

        //     const admin = await Admin.findOne({ username: username });

        //     if (admin) {
        //         const passwordMatch = await bcrypt.compare(password, admin.password);

        //         if (passwordMatch) {
        //             req.session.admin = req.body.username; // Set session variable for admin
        //             res.redirect("/admin/dashboard");
        //             console.log("Admin login success");
        //         } else {
        //             req.session.error = "Password doesn't match"; // Set error message in session
        //             return res.redirect('/admin'); // Redirect to login page
        //         }
        //     } else {
        //         req.session.error = "Invalid username"; // Set error message in session
        //         return res.redirect('/admin'); // Redirect to login page
        //     }

        // } catch (error) {
        //     console.error(error);
        //     res.status(500).send("Internal Server Error");
        // }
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