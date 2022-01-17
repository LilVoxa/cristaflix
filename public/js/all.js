function showPassword() {
    const password = document.getElementsByName("password");
    const confirmPassword = document.getElementsByName("passwordConfirm");
    const showpassword = document.getElementsByName("showpassword");
    showpassword.forEach(showPwd => {
        if (!showPwd.className.includes("show")) {
            if (confirmPassword) {
                confirmPassword.forEach(confPwd => {
                    confPwd.type = "text";
                });
            }
            password.forEach(pwd => {
                pwd.type = "text";
            });
            showPwd.className = "far fa-eye-slash";
        } else {
            if (confirmPassword) {
                confirmPassword.forEach(confPwd => {
                    confPwd.type = "password";
                });
            }
            password.forEach(pwd => {
                pwd.type = "password";
            });
            showPwd.className = "far fa-eye show";
        }
    });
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