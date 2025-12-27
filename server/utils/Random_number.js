const  Random_number=()=>{
    return Math.floor(new Date().getTime() * Math.random()*10000);
}

module.exports = Random_number;