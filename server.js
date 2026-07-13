const express = require("express");
const http = require("http");
const { Server } = require("socket.io");


const app = express();

const server = http.createServer(app);

const io = new Server(server);



app.use(express.static("public"));

app.use("/admin", express.static("admin"));



app.get("/admin",(req,res)=>{


res.sendFile(
__dirname + "/admin/admin.html"
);


});




// ==========================
// PLAYERS
// ==========================


let players = [


"Ali",

"Beatriz",

"Charles",

"Diya",

"Eric",

"Fatima",

"Gabriel",

"Hanna",

"hjsd",

"klsd"


];




// ==========================
// WINNER DATA
// ==========================


let magnetWinner = null;

let currentWinner = null;




// ==========================
// CONNECTION
// ==========================


io.on(

"connection",

(socket)=>{


console.log(
"Connected"
);



socket.emit(
"players",
players
);





// UPDATE PLAYERS

socket.on(

"updatePlayers",

(data)=>{


players=data;


io.emit(
"players",
players
);



});





// SET WINNER

socket.on(

"setMagnet",

(name)=>{


magnetWinner=name;


console.log(
"Selected:",
name
);



});

// ==========================
// START SPIN
// ==========================


socket.on(

"spinRequest",

(data)=>{


console.log(
"Spin started"
);





let duration =

Number(data.duration) || 60;






// ==========================
// CHOOSE WINNER FIRST
// ==========================


let selectedWinner;





if(magnetWinner){


selectedWinner = magnetWinner;


}

else{


selectedWinner =

players[

Math.floor(

Math.random()*players.length

)

];


}






currentWinner = selectedWinner;






console.log(

"Winner selected:",

currentWinner

);







// send winner immediately

io.emit(

"startSpin",

{


duration:duration,


winner:selectedWinner



}

);






});











// ==========================
// REMOVE WINNER
// ==========================


socket.on(

"removeWinner",

(name)=>{


players =

players.filter(

(player)=>player !== name

);






if(magnetWinner===name){


magnetWinner=null;


}






if(currentWinner===name){


currentWinner=null;


}






io.emit(

"players",

players

);



});











// ==========================
// DISCONNECT
// ==========================


socket.on(

"disconnect",

()=>{


console.log(

"Disconnected"

);



});



});











// ==========================
// SERVER START
// ==========================


server.listen(

3000,

()=>{


console.log(

"Server running on port 3000"

);



});