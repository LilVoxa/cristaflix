(($) => {
  let scrollValue = 0;  // Store the current position
  const list = $('#scroll-with-buttons');
  const maxHorizontalScroll = 1000;
  const scrollSpeed = 20;
  let direction = 'none';
  let scrollInterval = null;

  function startScrolling() {
    if (direction == 'L') {
      scrollValue -= scrollSpeed;

      if (scrollValue < 1) {
        scrollValue = 0;
      }

      list.scrollLeft(scrollValue);
    }
    else if (direction == 'R') {
      scrollValue += scrollSpeed;

      if (scrollValue > maxHorizontalScroll) {
        scrollValue = maxHorizontalScroll;
      }

      list.scrollLeft(++scrollValue);
    }
  }

  $('#left-scroll').on('mousedown', () => {
    direction = 'L';
    scrollInterval = setInterval(startScrolling, 10);
  });

  $('#right-scroll').on('mousedown', () => {
    direction = 'R';
    scrollInterval = setInterval(startScrolling, 10);
  });

  $(document).mouseup(() => {
    direction = '';
    clearInterval(scrollInterval);
  });
})(jQuery);

function showPassword() {
  const password = document.getElementById("password");
  const confirmPassword = document.getElementById("passwordConfirm");
  const showpassword = document.getElementById("showpassword");

  if (!showpassword.className.includes("show")) {
    if (confirmPassword) {
      confirmPassword.type = "text";
    }
    password.type = "text";
    showpassword.className = "fas fa-eye-slash show";
  } else {
    if (confirmPassword) {
      confirmPassword.type = "password";
    }
    password.type = "password";
    showpassword.className = "fas fa-eye";
  }
}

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