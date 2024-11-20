const isLogin =(req,res)=>{
    try {
        if(req.session.user){

        }else{
            res.render('user/home')
        }
    } catch (error) {
        
    }
}