const mongoose=require('mongoose');
const schema=new mongoose.Schema({
 firstName:{type:String,required:true,trim:true},lastName:{type:String,required:true,trim:true},
 specialty:{type:String,required:true,trim:true},email:{type:String,required:true,lowercase:true,trim:true}
},{timestamps:true});
module.exports=mongoose.model('Dentist',schema);
