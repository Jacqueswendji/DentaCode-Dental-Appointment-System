const Dentist=require('../models/Dentist');
const Appointment=require('../models/Appointment');
const crud=require('./crudFactory');
module.exports=crud(Dentist,['firstName','lastName','specialty','email'],{
 title:'Dentist',
 beforeRemove:async id=>(await Appointment.exists({dentist:id}))?{status:409,message:'Dentist has appointments; remove or reassign them first'}:null
});
