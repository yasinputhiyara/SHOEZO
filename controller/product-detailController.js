const {Brand,Product,Category}= require('../model/Product')
const {User} =require('../model/User')


const productDetails = async (req,res)=>{
    try {
        
        const userId = req.session.user
        const userData = await User.findById(userId)
        const productId = req.query.id
        const product = await Product.findById(productId).populate('category')
        const findCategory = product.category;
        const categoryOffer = findCategory ?.categoryOffer || 0
        const productOffer = product.productOffer || 0
        const totalOffer = categoryOffer + productOffer 

        res.render('user/view-productDetails',{
            user:userData,
            product:product,
            quantity:product.quantity,
            totalOffer:totalOffer,
            category:findCategory

        })


    } catch (error) {
        
    }
}

module.exports={
    productDetails
}