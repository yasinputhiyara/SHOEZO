

const {User} = require ("../model/User")

const customerInfo = async (req,res)=>{
    try {
        
        let search = "";
        if(req.query.search){
            search=req.query.search
        }

        let page = 1;
        if (req.query.page){
            page = req.query.page
        }
        const limit = 3
        const userData = await User.find({
            isAdmin:false,
            $or:[
                {name:{$regex:".*" + search + ".*"}},
                {email:{$regex:".*" + search + ".*"}}
            ]
        })
        .limit(limit*1)
        .skip((page-1)*limit)
        .exec();

        const count = await User.find({

            isAdmin:false,
            $or:[
                {name:{$regex:".*" + search + ".*"}},
                {email:{$regex:".*" + search + ".*"}}
            ]

        }).countDocuments()

        res.render("admin/view-users",{
            users:userData,
            totalPages:Math.ceil(count/limit),
            currentPage:page

        })

    } catch (error) {
        
    }
}

const blockCustomer = async (req,res)=>{
    try {
        let id = req.query.id;
        await User.updateOne({_id :id} , {$set :{isBlocked : true}})
        res.redirect('/admin/view-users')
    } catch (error) {

        
    }

}

const unBlockCustomer = async (req,res)=>{
    try {
        let id = req.query.id;
        await User.updateOne({_id :id} , {$set :{isBlocked : false}})
        res.redirect('/admin/view-users')
    } catch (error) {
        
        
    }

}
module.exports={
    customerInfo,
    blockCustomer,
    unBlockCustomer

}