const mongoose = require('mongoose');

const reviewsSchema = new mongoose.Schema({
    orderId:{
        type:String,
         required:true
        },
    ownerUsername:{
        type:String,
         required:true
        },
    stars:{
        type:Number,
         required:true
        },
    description:{
        type:String,
         default:null
        }
})
const reviews = mongoose.model('reviews', reviewsSchema);
module.exports = { reviews }