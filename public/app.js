window.addEventListener("DOMContentLoaded",()=>{


const socket = io();


const entries =
document.getElementById("entries");



entries.addEventListener(
"input",
()=>{


let list =
entries.innerText
.split("\n")
.filter(x=>x.trim()!="");


document.getElementById("entryCount").innerText =
list.length;


socket.emit(
"updatePlayers",
list
);


});





// ==========================
// CUSTOMIZE PANEL
// ==========================


const customizeBtn =
document.getElementById("customizeBtn");


const customizePanel =
document.getElementById("customizePanel");


const closeCustomize =
document.getElementById("closeCustomize");





customizeBtn.onclick = (e)=>{


e.stopPropagation();


if(customizePanel.style.display === "block"){

customizePanel.style.display="none";

}

else{

customizePanel.style.display="block";

}


};





closeCustomize.onclick = ()=>{

customizePanel.style.display="none";

};





customizePanel.onclick = (e)=>{

e.stopPropagation();

};





document.body.onclick = ()=>{

customizePanel.style.display="none";

};




});