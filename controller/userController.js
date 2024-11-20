// const { User } = require('../connection/connection');
const {User} = require('../model/User')
const bcrypt = require('bcrypt');

module.exports = {

    loadhome: async (req, res, next) => {
        try {
            res.render('user/home', { title: "Home" })
        } catch (error) {
            next(error); // Pass errors to the error handler
        }
    },

    loadLogin: async (req, res) => {
        try {
            const error = req.session.error || null; 
            req.session.error = null; 
            if (req.session.user) {
              res.redirect('/');
            } else {
              res.render('user/login', { error,title:"Login" });
            }
        } catch (error) {

        }

    },

    loadRegister: async (req, res) => {

        try {
            if (req.session.user) {
                res.redirect('/home');
            } else {
                res.render('user/register')
            }
        } catch (error) {

        }
    },

    verifyRegister: async (req, res) => {
        try {
            const data = {
                username: req.body.username,
                email: req.body.email,
                password: req.body.password
            }

            console.log(data)

            const existingUser = await User.findOne({ email: data.email });
            if (existingUser) {
                res.send("user Exist");
                console.log("User already Exist");
            } else {
                const saltRounds = 10;
                const hashedPassword = await bcrypt.hash(data.password, saltRounds);

                data.password = hashedPassword;
                const newUser = await User.create(data);
                console.log(newUser);

                res.redirect('/')
            }


        } catch (error) {
            console.error(error);
            res.status(500).send("Internal Server Error");
        }
    },

    verifyLogin: async (req, res) => {
        try {

            // Check if username or password is missing
            if (!req.body.username || !req.body.password) {
                req.session.error = "Username and password are required";
                return res.redirect('/');
            }

            const user = await User.findOne({ username: req.body.username });
            if (user) {
                // Compare the password
                const passwordMatch = await bcrypt.compare(req.body.password, user.password);
                if (passwordMatch) {
                    req.session.user = req.body.username;
                    return res.redirect('/');
                } else {
                    req.session.error = 'Incorrect username or password';
                    return res.redirect('/login');
                }
            } else {
                req.session.error = 'Incorrect username or password';
                return res.redirect('/login');
            }

        } catch (error) {
            console.error(error);
            res.status(500).send("Internal Server Error");

        }
    },


    loadProduct: async (req, res) => {
        try {
            res.render('user/single-product-details', { title: "Product" })
        } catch (error) {

        }
    }




}


