function showPassword() {
    const password = document.getElementsByName("password");
    const confirmPassword = document.getElementsByName("passwordConfirm");
    const showpassword = document.getElementsByName("showpassword");
    showpassword.forEach(showPwd => {
        password.forEach(pwd => {
            confirmPassword.forEach(confPwd => {
                if (!showPwd.className.includes("show")) {
                    if (confirmPassword) {
                        confPwd.type = "text";

                    }
                    pwd.type = "text";
                    showPwd.className = "far fa-eye-slash show";
                } else {
                    if (confirmPassword) {
                        confPwd.type = "password";

                    }
                    pwd.type = "password";
                    showPwd.className = "far fa-eye";
                }
            });
        });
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