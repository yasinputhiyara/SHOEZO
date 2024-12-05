const {Product ,Brand }=require('../model/Product')

const getBrand = async (req,res)=>{

    try {

        const brandData = await Brand.find({})          
        
        
        res.render("admin/view-brand", {
            data: brandData,
            
        });
        
    } catch (error) {
        
    }



}

const addBrand = async (req,res)=>{
    try {
        const brand = req.body.name
        const findBrand = await Brand.findOne({brand})

        if(!findBrand){
            const image = req.file.filename;
            const newBrand = new Brand({
                brandName : brand,
                brandImage : image,
            })

            await newBrand.save()
            res.redirect("/admin/view-brands")
            console.log(newBrand);

        }

    } catch (error) {
        
    }
}

const blockBrand = async( req,res)=>{

    try {
        const id = req.query.id
        await Brand.updateOne({_id:id},{$set:{isBlocked:true}})
        res.redirect('/admin/view-brands');
    } catch (error) {
        
    }



}
const unblockBrand = async( req,res)=>{
    const id = req.query.id
    await Brand.updateOne({_id:id},{$set:{isBlocked:false}})
    res.redirect('/admin/view-brands');

}

module.exports ={
    getBrand,
    addBrand,
    blockBrand,
    unblockBrand
}