const jwt = require('jsonwebtoken');
module.exports = (secret) => {
  return (req,res,next)=>{
    const auth = req.headers.authorization;
    if(!auth) return res.status(401).json({error:'no token'});
    const parts = auth.split(' ');
    if(parts.length!==2) return res.status(401).json({error:'bad auth'});
    const token = parts[1];
    try{
      const payload = jwt.verify(token, secret);
      req.user = {id: payload.id, email: payload.email};
      next();
    }catch(e){ return res.status(401).json({error:'invalid token'}); }
  };
};