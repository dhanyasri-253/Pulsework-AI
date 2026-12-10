import rateLimit from "express-rate-limit";
const aiRateLimit=rateLimit({
    windowMs:5*60*100,
    max:5,
    keyGenerator:(req)=>{
        return req.user.userId;
    },
    handler:(res)=>{
        res.status(429).json({message:"Too many requests,please try again later,"});
    }
})
export default aiRateLimit; 