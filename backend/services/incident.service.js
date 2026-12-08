import Monitor from '../models/monitor.model.js'
import Incident from '../models/incident.model.js'

const FAILURE_THRESHOLD=2;

export const updateIncidentState= async(monitorId,result)=>{
    //  case1: website is up

    if(result.isUp){
       // reset consecutive failure count
       await Monitor.findByIdAndUpdate(monitorId,{
        $set:{
            consecutiveFailures:0,

        },
       });


    //     resolve any exisiting open incident 
    const resolvedIncident = await Incident.findOneAndUpdate(
        {
            monitorId,
            status:"OPEN"
        },
        {
            $set:{
                status:"RESOLVED",
                resolvedAt:new Date(),

            },
        },
        { returnDocument: "after" }
    );

    if(resolvedIncident){
        console.log("Incident resolved",resolvedIncident._id);
        
    }

    return ;



    }

    // case : website is down

        //  automatically increase failure count
        const monitor = await Monitor.findByIdAndUpdate(monitorId,
            {
                $inc:{
                    consecutiveFailures:1,
                },
            },
            { returnDocument: "after" }
        );

        if(!monitor){
            throw new Error("Monitor not found while updating Incident");

        }

        console.log("consecutive failures",monitor.consecutiveFailures);

        //   wait for the required number of failure
        if(monitor.consecutiveFailures<FAILURE_THRESHOLD){
            console.log("waiting for another failed check");
            return ;
            
        }

        const reason = result.errorMessage || (result.statusCode ? `Received HTTP ${result.statusCode}`:"Website check failed");

          // Create an incident only if one is not already OPEN
  const incident = await Incident.findOneAndUpdate(
    {
      monitorId,
      status: "OPEN",
    },
    {
      $setOnInsert: {
        monitorId,
        status: "OPEN",
        reason,
        startedAt: new Date(),
      },
    },
    {
      upsert: true,
      new: true,
      setDefaultsOnInsert: true,
    }
  );

  console.log("Incident is OPEN:", incident._id);

  console.log("Incident collection:", Incident.collection.name);
console.log("Incident database:", Incident.db.name);
console.log("Incident document:", incident);
}
