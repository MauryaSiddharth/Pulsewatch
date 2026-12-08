const checkWebsite = async(url ,timeout)=>{
    const startTime = Date.now();
    
    try {
        const response = await fetch(url,{
            method:"GET",
            signal:AbortSignal.timeout(timeout),
            redirect:"manual",
        });

        const responseTime = Date.now()-startTime;
        return{
            isUp:response.status>=200 && response.status<400,
            statusCode:response.status,
            responseTime,
            errorMessage:null,
        }
    } catch (error) {
        const responseTime=Date.now()-startTime;
        return{
            isUp:false,
            statusCode:null,
            responseTime,
            errorMessage:error.message
        }
        
    }
}

export default checkWebsite;

