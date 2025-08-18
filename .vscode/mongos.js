import {MongoClient} from 'mongodb'
const url = 'mongodb://localhost:27017';
const client = new MongoClient(url);
const dbName='mydata';

async function run(){
    try{
    await client.connect();
    console.log('chlra kya');

    const db=client.db(dbName);
    const collection= db.collection('paras');

    const show = await collection.insertOne({ name : 'Ashish Khan Pakistan Wala'});

   const result= await collection.find().toArray();
    console.log(result); 
    }
    catch(err){
        console.error(err);
    }
    finally{
    await client.close();
}
}
 run();