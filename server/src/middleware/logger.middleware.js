const logger=(req,res,next)=>{
    const startTime=Date.now();

    res.on('finish',()=>{
        const duration=Date.now()-startTime;
        const statusCode=res.statusCode;

        const logMessage = `${req.method} ${req.originalUrl} ${statusCode} - ${duration}ms`;

         if (req.originalUrl === '/health' || req.originalUrl === '/favicon.ico' || req.originalUrl === '/') return;

         if(req.method==='GET' && statusCode<400) return;

         if(statusCode>=500){
            console.error('🔴 SERVER ERROR: My Bad I messed up... looking into it ASAP!\n',logMessage);
         }
         else if(statusCode>=400){ 
            console.warn('🟠 CLIENT ERROR: Oops! Something went wrong with your request.\n',logMessage);
         }else{
            console.log('🟢 SUCCESS: All good!\n',logMessage);
         }
    });
    next();
}


module.exports=logger;