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
  const password = document.getElementsByName("password");
  const confirmPassword = document.getElementsByName("passwordConfirm");
  const showpassword = document.getElementById("showpassword");
  if (!showpassword.className.includes("show")) {
    if (confirmPassword) {
      confirmPassword.forEach(confPwd => {
        confPwd.type = "text";
      });
    }
    password.forEach(pwd => {
      pwd.type = "text";
    });
    showpassword.className = "far fa-eye-slash show";
  } else {
    if (confirmPassword) {
      confirmPassword.forEach(confPwd => {
        confPwd.type = "password";
      });
    }
    password.forEach(pwd => {
      pwd.type = "password";
    });
    showpassword.className = "far fa-eye";
  }
}
let prism = document.querySelector(".rec-prism");
let y = document.getElementById("logface");
var x;

if (window.location.toString().includes("#signup")) {
  x = document.getElementById("signupface");
  x.className = "face face-front";
  y.className = "face face-right";

  document.title = "Inscription - {{an}}";

  function showLogin() {
    window.location.href = "#login";
    document.title = "Connexion - {{an}}";
    prism.style.transform = "translateZ(-100px) rotateY( -90deg)";
  }
  function showForgotPassword() {
    window.location.href = "#forgotpassword";
    document.title = "Mot de passe oublié - {{an}}";
    prism.style.transform = "translateZ(-100px) rotateY( -180deg)";
  }
  function showSignup() {
    window.location.href = "#signup";
    document.title = "Inscription - {{an}}";
    prism.style.transform = "translateZ(-100px)";
  }
  function showDiscord() {
    window.location.href = "#discord";
    document.title = "Discord - {{an}}";
    prism.style.transform = "translateZ(-100px) rotateX( -90deg)";
  }
  function showContactUs() {
    window.location.href = "#contactus";
    document.title = "Nous contacter - {{an}}";
    prism.style.transform = "translateZ(-100px) rotateY( 90deg)";
  }
  function showThankYou() {
    window.location.href = "#tankyou";
    document.title = "Merci - {{an}}";
    prism.style.transform = "translateZ(-100px) rotateX( 90deg)";
  }
} else if (window.location.toString().includes("#forgotpassword")) {
  x = document.getElementById("fpwface");
  x.className = "face face-front";
  y.className = "face face-back";

  document.title = "Mot de passe oublié - {{an}}";

  function showLogin() {
    window.location.href = "#login";
    document.title = "Connexion - {{an}}";
    prism.style.transform = "translateZ(-100px) rotateY( -180deg)";
  }
  function showForgotPassword() {
    window.location.href = "#forgotpassword";
    document.title = "Mot de passe oublié - {{an}}";
    prism.style.transform = "translateZ(-100px)";
  }
  function showSignup() {
    window.location.href = "#signup";
    document.title = "Inscription - {{an}}";
    prism.style.transform = "translateZ(-100px) rotateY( -90deg)";
  }
  function showDiscord() {
    window.location.href = "#discord";
    document.title = "Discord - {{an}}";
    prism.style.transform = "translateZ(-100px) rotateX( -90deg)";
  }
  function showContactUs() {
    window.location.href = "#contactus";
    document.title = "Nous contacter - {{an}}";
    prism.style.transform = "translateZ(-100px) rotateY( 90deg)";
  }
  function showThankYou() {
    window.location.href = "#thankyou";
    document.title = "Merci - {{an}}";
    prism.style.transform = "translateZ(-100px) rotateX( 90deg)";
  }
} else if (window.location.toString().includes("#contactus")) {
  x = document.getElementById("contactusface");
  x.className = "face face-front";
  y.className = "face face-left";

  document.title = "Mot de passe oublié - {{an}}";

  function showLogin() {
    window.location.href = "#login";
    document.title = "Connexion - {{an}}";
    prism.style.transform = "translateZ(-100px) rotateY( 90deg)";
  }
  function showForgotPassword() {
    window.location.href = "#forgotpassword";
    document.title = "Mot de passe oublié - {{an}}";
    prism.style.transform = "translateZ(-100px) rotateY( -180deg)";
  }
  function showSignup() {
    window.location.href = "#signup";
    document.title = "Inscription - {{an}}";
    prism.style.transform = "translateZ(-100px) rotateY( -90deg)";
  }
  function showDiscord() {
    window.location.href = "#discord";
    document.title = "Discord - {{an}}";
    prism.style.transform = "translateZ(-100px) rotateX( -90deg)";
  }
  function showContactUs() {
    window.location.href = "#contactus";
    document.title = "Nous contacter - {{an}}";
    prism.style.transform = "translateZ(-100px)";
  }
  function showThankYou() {
    window.location.href = "#thankyou";
    document.title = "Merci - {{an}}";
    prism.style.transform = "translateZ(-100px) rotateX( 90deg)";
  }
} else {
  function showLogin() {
    window.location.href = "#login";
    document.title = "Connexion - {{an}}";
    prism.style.transform = "translateZ(-100px)";
  }
  function showForgotPassword() {
    window.location.href = "#forgotpassword";
    document.title = "Mot de passe oublié - {{an}}";
    prism.style.transform = "translateZ(-100px) rotateY( -180deg)";
  }
  function showSignup() {
    window.location.href = "#signup";
    document.title = "Inscription - {{an}}";
    prism.style.transform = "translateZ(-100px) rotateY( -90deg)";
  }
  function showDiscord() {
    window.location.href = "#discord";
    document.title = "Discord - {{an}}";
    prism.style.transform = "translateZ(-100px) rotateX( -90deg)";
  }
  function showContactUs() {
    window.location.href = "#contactus";
    document.title = "Nous contacter - {{an}}";
    prism.style.transform = "translateZ(-100px) rotateY( 90deg)";
  }
  function showThankYou() {
    window.location.href = "#thankyou";
    document.title = "Merci - {{an}}";
    prism.style.transform = "translateZ(-100px) rotateX( 90deg)";
  }
}
function redirectDiscord() {
  window.open("https://discord.gg/C8C7RFRswf");
}
function sendMail() {
  var link = "mailto:contact@cristaflix.com"
    + "?cc=contact@cristaflix.com"
    + "&subject=" + encodeURIComponent("Message for Cristaflix")
    + "&body=" + encodeURIComponent(document.getElementById('contentMsg').value)
    ;
  window.location.href = link;
}