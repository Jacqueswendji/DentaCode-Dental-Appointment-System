const User=require('../models/User');
const bcrypt=require('bcryptjs');
const jwt=require('jsonwebtoken');
exports.register=async(req,res)=>{
 const {name,email,password}=req.body||{};
 if(typeof name!=='string'||!name.trim()||typeof email!=='string'||!/^\S+@\S+\.\S+$/.test(email.trim())||typeof password!=='string'||password.length<8||Buffer.byteLength(password,'utf8')>72)
  return res.status(400).json({message:'Valid name, email and password (8-72 bytes) required'});
 try{
  const normalized=email.trim().toLowerCase();
  if(await User.exists({email:normalized})) return res.status(409).json({message:'Email already registered'});
  const user=await User.create({name:name.trim(),email:normalized,password:await bcrypt.hash(password,12),role:'staff'});
  res.status(201).json({message:'User registered successfully',user:{id:user.id,name:user.name,email:user.email,role:user.role}});
 }catch(e){res.status(e.code===11000?409:500).json({message:e.code===11000?'Email already registered':'Registration failed'});}
};
exports.login=async(req,res)=>{
 const {email,password}=req.body||{};
 if(typeof email!=='string'||typeof password!=='string') return res.status(400).json({message:'Email and password required'});
 try{
  const user=await User.findOne({email:email.trim().toLowerCase()}).select('+password');
  if(!user||!(await bcrypt.compare(password,user.password))) return res.status(401).json({message:'Invalid credentials'});
  if(!process.env.JWT_SECRET||process.env.JWT_SECRET.length<32) return res.status(500).json({message:'Authentication configuration missing'});
  const token=jwt.sign({id:user.id},process.env.JWT_SECRET,{expiresIn:'1h',algorithm:'HS256'});
  res.json({message:'Login successful',token,role:user.role});
 }catch(e){res.status(500).json({message:'Login failed'});}
};
