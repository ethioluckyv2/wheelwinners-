const canvas = document.getElementById("wheel");

const ctx = canvas.getContext("2d");

const socket = io();



// ==========================
// VARIABLES
// ==========================


let players = [];


let rotation = 0;


let spinning = false;


let autoSpinning = true;



let currentWinner = "";


let targetWinner = "";




// ==========================
// SPIN DATA
// ==========================


let spinDuration = 60;


let spinStartTime = 0;


let startRotation = 0;


let endRotation = 0;





// ==========================
// SOUND
// ==========================


const tickSound = new Audio("/sound/tick.mp3");


tickSound.volume = 0.5;


let lastTick = 0;







// ==========================
// SETTINGS
// ==========================


let settings = {


volume:50,


spinSlowly:false,


showTitle:true,


spinTime:60


};







// ==========================
// COLORS
// ==========================


const colors = [


"#3369e8",

"#009925",

"#d50f25",

"#EEB211",


"#8e44ad",

"#16a085",

"#e67e22",

"#2c3e50"


];








// ==========================
// RECEIVE PLAYERS
// ==========================


socket.on(

"players",

(data)=>{


players = data;


drawWheel();


});

// ==========================
// START SPIN
// ==========================


socket.on(

"startSpin",

(data)=>{


if(players.length===0)

return;





spinning = true;


autoSpinning = false;





spinDuration = Number(data.duration) || 60;


targetWinner = data.winner;







let index = players.indexOf(targetWinner);







if(index === -1)

return;







let slice =

(Math.PI * 2) / players.length;







// ==========================
// POINTER POSITION
// RIGHT SIDE
// ==========================


let pointerAngle = 0;







// middle of selected slice

let winnerCenter =

(index * slice) + (slice / 2);








// rotation needed

let targetAngle =

pointerAngle - winnerCenter;







let current =

rotation % (Math.PI * 2);







if(current < 0)

current += Math.PI * 2;







while(targetAngle < current){


targetAngle += Math.PI * 2;


}








// number of complete spins

let extraSpins = 25;







startRotation = rotation;







endRotation =

targetAngle +

(extraSpins * Math.PI * 2);







spinStartTime = Date.now();







requestAnimationFrame(

spinAnimation

);



});











// ==========================
// SMOOTH SPIN ANIMATION
// ==========================


function spinAnimation(){



let elapsed =

(Date.now()-spinStartTime)/1000;







let progress =

elapsed / spinDuration;








if(progress >= 1){



rotation = endRotation;


drawWheel();



// unlock next spin

spinning = false;


autoSpinning = true;



currentWinner = targetWinner;


targetWinner = "";



// show winner

showWinner(currentWinner);



// allow spinning again

setTimeout(()=>{

autoSpinning=false;

},500);



return;



}








let eased;






// ==========================
// SPEED CURVE
// ==========================


// fast first 75%


if(progress < 0.75){



let p = progress / 0.75;



eased = p;



}







// smooth final slowdown


else{



let p =

(progress-0.75)/0.25;







eased =

0.75 +

(0.25 *

(1-Math.pow(1-p,4)));



}







rotation =

startRotation +

(endRotation-startRotation)*eased;







drawWheel();







requestAnimationFrame(

spinAnimation

);



}

// ==========================
// AUTO SPIN
// ==========================


function autoSpin(){



if(autoSpinning){



if(settings.spinSlowly){



rotation += 0.001;



}

else{



rotation += 0.002;



}







drawWheel();







requestAnimationFrame(autoSpin);



}



}











// ==========================
// START AUTO SPIN
// ==========================


window.addEventListener(

"load",

()=>{


autoSpin();


}

);











// ==========================
// POINTER COLOR
// ==========================


function updatePointerColor(){



if(players.length===0)

return;







let slice =

(Math.PI*2)/players.length;







// pointer on right side

let pointerAngle = 0;







let angle =

(pointerAngle - rotation)%(Math.PI*2);







if(angle < 0)

angle += Math.PI*2;








let index =

Math.floor(angle / slice);







if(index >= players.length)

index = players.length-1;








let pointerColor =

colors[index % colors.length];








let pointer =

document.querySelector(".pointer");







if(pointer){



pointer.style.setProperty(

"--pointer-color",

pointerColor

);



}



}












// ==========================
// TICK SOUND
// ==========================


function playTick(){



tickSound.pause();


tickSound.currentTime = 0;







tickSound.volume =

settings.volume/100;







tickSound.play()

.catch(()=>{});



}









function checkTick(){



let tick =

Math.floor(rotation*20);







if(tick !== lastTick){



lastTick=tick;



playTick();



}



}

// ==========================
// DRAW WHEEL
// ==========================


function drawWheel(){


const center = canvas.width / 2;


const radius = canvas.width / 2 - 10;



ctx.clearRect(
0,
0,
canvas.width,
canvas.height
);



if(players.length===0)

return;





const slice =

(Math.PI*2)/players.length;






players.forEach((name,index)=>{



let start =

rotation + (index * slice);



let end =

start + slice;





ctx.beginPath();


ctx.moveTo(
center,
center
);



ctx.arc(
center,
center,
radius,
start,
end
);



ctx.fillStyle =

colors[index % colors.length];



ctx.fill();






// TEXT

ctx.save();



ctx.translate(
center,
center
);



ctx.rotate(

start + slice/2

);



ctx.fillStyle="white";


ctx.font="bold 22px Arial";


ctx.textAlign="right";



ctx.fillText(

name,

radius-25,

8

);



ctx.restore();



});







updatePointerColor();



if(spinning)

checkTick();



}











// ==========================
// CLICK SPIN
// ==========================


function spin(){



if(spinning){

return;

}



autoSpinning=false;



socket.emit(

"spinRequest",

{


duration:settings.spinTime


}

);



}











// ==========================
// WINNER POPUP
// ==========================


function showWinner(name){



let popup =

document.getElementById(

"winnerPopup"

);



let winnerName =

document.getElementById(

"winnerName"

);






if(!popup || !winnerName)

return;







winnerName.innerText = name;



popup.style.display="flex";



}











// ==========================
// CLOSE WINNER
// ==========================


const closeWinner =

document.getElementById(

"closeWinner"

);







if(closeWinner){



closeWinner.onclick = ()=>{



let popup =

document.getElementById(

"winnerPopup"

);



if(popup)

popup.style.display="none";



};



}

// ==========================
// REMOVE WINNER
// ==========================


const removeWinner =

document.getElementById(

"removeWinner"

);







if(removeWinner){



removeWinner.onclick = ()=>{



socket.emit(

"removeWinner",

currentWinner

);







let popup =

document.getElementById(

"winnerPopup"

);







if(popup)

popup.style.display="none";



};



}











// ==========================
// CUSTOM SETTINGS
// ==========================


const sliders =

document.querySelectorAll(

".custom-section input[type='range']"

);







if(sliders.length){



// Volume


sliders[0].addEventListener(

"input",

()=>{



settings.volume =

Number(sliders[0].value);



tickSound.volume =

settings.volume/100;



}

);








// Spin time


sliders[1].addEventListener(

"input",

()=>{



settings.spinTime =

Number(sliders[1].value);



}

);



}












// ==========================
// CHECKBOX SETTINGS
// ==========================


const checks =

document.querySelectorAll(

".custom-section input[type='checkbox']"

);







if(checks.length >= 3){





// Spin slowly


checks[1].addEventListener(

"change",

()=>{



settings.spinSlowly =

checks[1].checked;



}

);











// Show title


checks[2].addEventListener(

"change",

()=>{



settings.showTitle =

checks[2].checked;







let title =

document.querySelector(

".spin-center"

);







if(title){



title.style.display =

settings.showTitle

?

"flex"

:

"none";



}



}

);



}

// ==========================
// CLICK WHEEL TO SPIN
// ==========================


canvas.addEventListener(

"click",

spin

);








// ==========================
// CTRL + ENTER SPIN
// ==========================


document.addEventListener(

"keydown",

(e)=>{



if(e.ctrlKey && e.key==="Enter"){



spin();



}



});