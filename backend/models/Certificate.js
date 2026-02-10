
const mongoose=require('mongoose');
module.exports=mongoose.model('Certificate',new mongoose.Schema({
userId:String,lab:String,certificateId:String
}));
