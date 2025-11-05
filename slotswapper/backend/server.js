const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const {sequelize, User, Event, SwapRequest} = require('./models');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const auth = require('./utils/auth');

const JWT_SECRET = process.env.JWT_SECRET || 'change_this_secret';

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Auth routes
app.post('/api/signup', async (req,res)=>{
  const {name,email,password} = req.body;
  if(!email||!password) return res.status(400).json({error:'email and password required'});
  try{
    const existing = await User.findOne({where:{email}});
    if(existing) return res.status(400).json({error:'email exists'});
    const hash = await bcrypt.hash(password,10);
    const user = await User.create({name,email,passwordHash:hash});
    const token = jwt.sign({id:user.id,email:user.email}, JWT_SECRET);
    res.json({token,user:{id:user.id,name:user.name,email:user.email}});
  }catch(e){ console.error(e); res.status(500).json({error:'server error'}); }
});

app.post('/api/login', async (req,res)=>{
  const {email,password} = req.body;
  if(!email||!password) return res.status(400).json({error:'email and password required'});
  try{
    const user = await User.findOne({where:{email}});
    if(!user) return res.status(401).json({error:'invalid credentials'});
    const ok = await bcrypt.compare(password, user.passwordHash);
    if(!ok) return res.status(401).json({error:'invalid credentials'});
    const token = jwt.sign({id:user.id,email:user.email}, JWT_SECRET);
    res.json({token,user:{id:user.id,name:user.name,email:user.email}});
  }catch(e){ console.error(e); res.status(500).json({error:'server error'}); }
});

// Protected routes helper
app.use('/api', auth(JWT_SECRET));

// Get my profile
app.get('/api/me', async (req,res)=>{
  const user = await User.findByPk(req.user.id, {attributes:['id','name','email']});
  res.json({user});
});

// Events CRUD (only for owner)
app.post('/api/events', async (req,res)=>{
  const {title,startTime,endTime,status} = req.body;
  try{
    const ev = await Event.create({title,startTime,endTime,status: status || 'BUSY', userId: req.user.id});
    res.json(ev);
  }catch(e){ console.error(e); res.status(500).json({error:'server error'}); }
});

app.get('/api/events', async (req,res)=>{
  const events = await Event.findAll({where:{userId:req.user.id}});
  res.json(events);
});

app.put('/api/events/:id', async (req,res)=>{
  const id = req.params.id;
  const ev = await Event.findByPk(id);
  if(!ev || ev.userId !== req.user.id) return res.status(404).json({error:'not found'});
  const {title,startTime,endTime,status} = req.body;
  await ev.update({title,startTime,endTime,status});
  res.json(ev);
});

app.delete('/api/events/:id', async (req,res)=>{
  const id = req.params.id;
  const ev = await Event.findByPk(id);
  if(!ev || ev.userId !== req.user.id) return res.status(404).json({error:'not found'});
  await ev.destroy();
  res.json({ok:true});
});

// GET swappable slots (exclude my own)
app.get('/api/swappable-slots', async (req,res)=>{
  const slots = await Event.findAll({where: {status:'SWAPPABLE', userId: { [sequelize.Op.ne]: req.user.id } }, include: [{model: User, attributes:['id','name','email']}]});
  res.json(slots);
});

// Create swap request
app.post('/api/swap-request', async (req,res)=>{
  const {mySlotId, theirSlotId} = req.body;
  try{
    const mySlot = await Event.findByPk(mySlotId);
    const theirSlot = await Event.findByPk(theirSlotId);
    if(!mySlot || !theirSlot) return res.status(404).json({error:'slot not found'});
    if(mySlot.userId !== req.user.id) return res.status(403).json({error:'not your slot'});
    if(mySlot.status !== 'SWAPPABLE' || theirSlot.status !== 'SWAPPABLE') return res.status(400).json({error:'both slots must be SWAPPABLE'});
    // create SwapRequest and set both slots to SWAP_PENDING
    const sr = await SwapRequest.create({fromUserId: req.user.id, toUserId: theirSlot.userId, mySlotId, theirSlotId, status:'PENDING'});
    await mySlot.update({status:'SWAP_PENDING'});
    await theirSlot.update({status:'SWAP_PENDING'});
    res.json(sr);
  }catch(e){ console.error(e); res.status(500).json({error:'server error'}); }
});

// List incoming and outgoing requests
app.get('/api/swap-requests', async (req,res)=>{
  const incoming = await SwapRequest.findAll({where:{toUserId:req.user.id}, include: [{model: Event, as:'mySlot'}, {model: Event, as:'theirSlot'}]});
  const outgoing = await SwapRequest.findAll({where:{fromUserId:req.user.id}, include: [{model: Event, as:'mySlot'}, {model: Event, as:'theirSlot'}]});
  res.json({incoming,outgoing});
});

// Respond to swap
app.post('/api/swap-response/:requestId', async (req,res)=>{
  const {accept} = req.body;
  const id = req.params.requestId;
  const sr = await SwapRequest.findByPk(id);
  if(!sr) return res.status(404).json({error:'request not found'});
  if(sr.toUserId !== req.user.id) return res.status(403).json({error:'not authorized'});
  if(sr.status !== 'PENDING') return res.status(400).json({error:'request not pending'});
  const mySlot = await Event.findByPk(sr.mySlotId);
  const theirSlot = await Event.findByPk(sr.theirSlotId);
  if(!mySlot || !theirSlot) return res.status(500).json({error:'slots missing'});
  if(!accept){
    await sr.update({status:'REJECTED'});
    await mySlot.update({status:'SWAPPABLE'});
    await theirSlot.update({status:'SWAPPABLE'});
    return res.json({ok:true, status:'rejected'});
  } else {
    // perform swap in a transaction-like manner
    try{
      // swap owners
      const a = mySlot.userId;
      const b = theirSlot.userId;
      await mySlot.update({userId: b, status:'BUSY'});
      await theirSlot.update({userId: a, status:'BUSY'});
      await sr.update({status:'ACCEPTED'});
      return res.json({ok:true, status:'accepted'});
    }catch(e){ console.error(e); return res.status(500).json({error:'swap failed'}); }
  }
});

// Start server and sync DB
const PORT = process.env.PORT || 4000;
async function start(){
  await sequelize.sync();
  app.listen(PORT, ()=> console.log('Server started on', PORT));
}
start();