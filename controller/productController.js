const { Product, Brand, Category } = require('../model/Product')
const fs = require('fs')
const path = require('path')
const sharp = require('sharp')




module.exports = {

    getProduct: async (req, res) => {

        try {

            const productData = await Product.find({}).populate('category')
            const category = await Category.find({isListed:true})
            const brand =await Brand.find({isBlocked:false})

            if(category && brand){
                res.render('admin/view-products' ,{
                    data:productData,
                    cat:category,
                    brand:brand

                })
            }else{
                // res.render("error")
                res.send("error")
            }

        } catch (error) {

        }
    },

    getAddProduct: async (req, res) => {
        try {
            // if (req.session.admin) {
            //     res.render("admin/add-product")
            // } else {
            //     res.redirect('/admin')
            // }


            const category = await Category.find({ isListed: true })
            const brand = await Brand.find({ isBlocked: false })
            res.render('admin/add-product', {
                cat: category,
                brand: brand
            })


        } catch (error) {

        }
    },

    addProduct: async (req, res) => {
        try {
            const products = req.body;

            const productExists = await Product.findOne({
                productName: products.productName
            });

            if (productExists) {
                return res.status(400).json("Product already exists, please try with another name");
            }

            const images = [];
            if (req.files && req.files.length > 0) {
                for (let i = 0; i < req.files.length; i++) {
                    const originaImagePath = path.join('public', 'product-images', req.files[i].filename);
                    const resizedImagePath = path.join('public', 'resized-images', req.files[i].filename); 
                    await sharp(originaImagePath).resize({ width: 440, height: 440 }).toFile(resizedImagePath);
                    images.push(path.join('product-images',req.files[i].filename));
                }
            } else {
                return res.status(400).json("Please upload at least one image.");
            }

            const categoryId = await Category.findOne({ name: products.category });
            if (!categoryId) {
                return res.status(400).json({ message: "Invalid category name" });
            }

            const newProduct = new Product({
                productName: products.productName,
                description: products.description,
                brand: products.brand,
                category: categoryId._id,
                regularPrice: products.regularPrice,
                salePrice: products.salePrice,
                createdOn: Date.now(),
                quantity: products.quantity,
                // size: products.size, 
                color: products.color,
                productImages: images,
                status: "Available"
            });

            await newProduct.save();
            return res.redirect('/admin/view-products');
        } catch (error) {
            console.error("Error adding product: ", error);
            return res.status(500).json({ message: "Server error" });
        }
    },

    unblockProduct: async (req,res)=>{
        try {
            let id = req.query.id;
            await Product.updateOne({_id:id},{$set:{isBlocked:false}})
            res.redirect('/admin/view-products')
        } catch (error) {
            
        }

    },

    blockProduct: async (req,res)=>{
        try {
            let id = req.query.id;
            await Product.updateOne({_id:id},{$set:{isBlocked:true}})
            res.redirect('/admin/view-products')
        } catch (error) {
            
        }

    },

    getEditProduct: async (req,res)=>{
        try {
            const id = req.query.id;
            const product = await Product.findOne({_id:id})
            const category = await Category.find({})

            const brand = await Brand.find({})

            res.render("admin/edit-product",{
                product:product,
                cat:category,
                brand:brand
            })

        } catch (error) {
            
        }
    },

    editProduct : async (req,res)=>{

        try {
        const id = req.params.id
        const product = await Product.findOne({_id:id})
        const data = req.body

        const existingProduct = await Product.findOne({
            productName:data.productName,
            _id:{$ne:id}
        })

        if(existingProduct){
            return res.status(400).json({error: "Product with this name already exist "})
        }

        const images = []

        if(req.files && req.files.length > 0){
            for(let i =0 ; i< req.files.length ; i++){
                images.push(req.files[i].filename)
            }
        }

        const updateFields = {
            productName:data.productName,
            description:data.description,
            brand:data.brand,
            category:product.category,
            regularPrice:data.regularPrice,
            salePrice:data.salePrice,
            quantity:data.quantity,
            size:data.size,
            color:data.color
        }

        if (images.length > 0) {
            updateFields.$push = { productImages: { $each: images } };
        }

        const updatedProduct = await Product.findByIdAndUpdate(
            id,
            images.length > 0 ? { $set: updateFields, $push: updateFields.$push } : { $set: updateFields },
            { new: true }
        );

        res.redirect('/admin/view-products')
            
        } catch (error) {
            
        }
        
    },

    deleteImage: async (req,res)=>{
        try {
            const {imageNameToServer , productIdToServer} = req.body
            const product = await Product.findByIdAndUpdate(productIdToServer , {$pull:{productImages : imageNameToServer}})

            const imagePath = path.join('public','product-images', imageNameToServer)

            if(fs.existsSync(imagePath)){
                await fs.unlinkSync(imagePath);
                console.log(`Image ${imageNameToServer} deleted successfully`)
            }else{
                console.log(`Image ${imageNameToServer} not found`)
            }          

        } catch (error) {
            console.error(error);
            
            
        }
    },

    addOffer: async (req,res)=>{
        try {
            const {productId , percentage} = req.body
            const findProduct = await Product.findOne({_id:productId})
            const findCategory = await Category.findOne({_id:findProduct.category})

            if(findCategory.categoryOffer > percentage){
                return res.json({status:false, message:"This product category already hhas a category offer"})
            }

            findProduct.salePrice = findProduct.salePrice.Math.floor(findProduct.regularPrice * (percentage/100))
            findProduct.productOffer = parseInt(percentage);
            await findProduct.save()
            findCategory.categoryOffer=0
            await findCategory.save()
            res.json({status:true})

        } catch (error) {
            console.error(error);
            
            
        }

    },

    removeOffer: async (req,res)=>{
        try {
            const {productId} = req.body
            const findProduct = await Product.findOne({_id:productId})
            const percentage = findProduct.productOffer
            findProduct.salePrice = findProduct.salePrice.salePrice + Math.floor(findProduct.regularPrice * (percentage/100))
            findProduct.productOffer = 0
            await findProduct.save()

        } catch (error) {
            console.error(error);
            
            
        }
    }


}