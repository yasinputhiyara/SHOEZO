const {Banner} = require('../model/Banner')
const path = require('path')
const fs =require('fs')

const getBanner = async (req,res)=>{
    try {
        const findBanner = await Banner.find({})
        res.render('admin/view-banner',{data:findBanner})
        // res.render('admin/view-banner')
    } catch (error) {
        
    }
}
const getAddBanner = async (req,res)=>{
    try {
        res.render('admin/add-banner')
    } catch (error) {
        
    }
}

const addBanner = async (req,res)=>{
    try {
        const data  = req.body
        const image = req.file
        const newBanner = new Banner({
            image:image.filename,
            title:data.title,
            description: data.description,
            startDate : new Date(data.startDate+'T00:00:00'),
            endDate: new Date(data.endDate+'T00:00:00'),
            link:data.link

        })
        await newBanner.save().then((data)=>console.log(data))
        res.redirect('/admin/view-banner')
        
        
    } catch (error) {
        console.error(error);
        
        
    }
}
const deleteBanner = async (req,res)=>{
    try {
        const id = req.query.id;
        await Banner.deleteOne({_id:id }).then((data)=>console.log(data))
        res.redirect('/admin/view-banner')
    } catch (error) {
        
    }
}

module.exports={
    getBanner,
    getAddBanner,
    addBanner,
    deleteBanner
}