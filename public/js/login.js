let prism = document.querySelector(".rec-prism");

function showSignup(){
  prism.style.transform = "translateZ(-100px) rotateY( -90deg)";
}
function showLogin(){
  prism.style.transform = "translateZ(-100px)";
}
function showForgotPassword(){
  prism.style.transform = "translateZ(-100px) rotateY( -180deg)";
}
function showDiscord(){
  prism.style.transform = "translateZ(-100px) rotateX( -90deg)";
}
function showContactUs(){
  prism.style.transform = "translateZ(-100px) rotateY( 90deg)";
}
function showThankYou(){
  prism.style.transform = "translateZ(-100px) rotateX( 90deg)";
}
function redirectDiscord() {
  window.open("https://discord.gg/C8C7RFRswf");
}