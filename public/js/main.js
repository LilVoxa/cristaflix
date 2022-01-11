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
})(JQuery);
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