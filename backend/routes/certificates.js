
const r=require('express').Router();
const jwt=require('jsonwebtoken');
const Certificate=require('../models/Certificate');
r.get('/my',(req,res)=>{
const u=jwt.verify(req.headers.authorization,'secret');
Certificate.find({userId:u.id}).then(d=>res.json(d));
});
module.exports=r;
