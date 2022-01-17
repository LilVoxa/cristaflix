const functions = require('../util/functions.js');
const settings = require('../util/settings.js');
var { db, acceptTypeEmail } = require('../util/variables.js');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const nodemailer = require('nodemailer');
const { promisify } = require('util');
const geoip = require('geoip-lite');
const util = require('util');
const { id } = require('translate-google/languages');

functions.handleDisconnect();

exports.updatesettings = async (req, res) => {
    let { email, username, password, newPassword } = req.body;
    let hashedPassword = await bcrypt.hash(password, 8);

    db.query('SELECT * FROM users WHERE password = ?', [hashedPassword], async (error, results) => {
        if (error) {
            console.log(error);
            return res.status(404).render('settings', {
                message: 'Une erreur est survenue',
                messageType: 'danger',
                an: settings.appInfo.name,
            });
        } else if (!results.length > 0) {
            return res.status(401).render('settings', {
                message: 'Mot de passe actuel incorrect',
                messageType: 'danger',
                an: settings.appInfo.name,
            });
        } else {
            req.user = results[0];

            if (email && username.length <= 0 && newPassword.length <= 0) {
                db.query('UPDATE users SET email = ? WHERE password = ?', [email,hashedPassword], async (error, results) => {
                    if (error) {
                        console.log(error);
                        return res.status(404).render('settings', {
                            message: 'Une erreur est survenue',
                            messageType: 'danger',
                            an: settings.appInfo.name,
                        });
                    } else {
                        res.redirect(req.headers.host + req.url);
                    }
                });
            } else if (username && email.length <= 0 && newPassword.length <= 0) {
                db.query('UPDATE users SET username = ? WHERE password = ?', [username,hashedPassword], async (error, results) => {
                    if (error) {
                        console.log(error);
                        return res.status(404).render('settings', {
                            message: 'Une erreur est survenue',
                            messageType: 'danger',
                            an: settings.appInfo.name,
                        });
                    } else {
                        res.redirect(req.headers.host + req.url);
                    }
                });
            } else if (newPassword && email.length <= 0 && username.length <= 0) {
                let hashedNewPassword = await bcrypt.hash(newPassword, 8);
                db.query('UPDATE users SET password = ? WHERE password = ?', [hashedNewPassword,hashedPassword], async (error, results) => {
                    if (error) {
                        console.log(error);
                        return res.status(404).render('settings', {
                            message: 'Une erreur est survenue',
                            messageType: 'danger',
                            an: settings.appInfo.name,
                        });
                    } else {
                        res.redirect(req.headers.host + req.url);
                    }
                });
            } else if (newPassword && email && username) {
                let hashedNewPassword = await bcrypt.hash(newPassword, 8);
                db.query('UPDATE users SET email = ? AND username = ? AND password = ? WHERE password = ?', [email,username,hashedNewPassword,hashedPassword], async (error, results) => {
                    if (error) {
                        console.log(error);
                        return res.status(404).render('settings', {
                            message: 'Une erreur est survenue',
                            messageType: 'danger',
                            an: settings.appInfo.name,
                        });
                    } else {
                        res.redirect(req.headers.host + req.url);
                    }
                }); 
            }
        }
    });
}
exports.updatepassword = async (req, res) => {
    let { email, password, passwordConfirm } = req.body;

    db.query("SELECT * FROM users WHERE email = ?", [email], async (error, results) => {
        if (error || results.length <= 0) {
            return res.render('updatepassword', {
                an: settings.appInfo.name,
                displayType: 'none',
                message: 'Une erreur est survenue',
                messageType: 'danger'
            });

            setTimeout(() => {
                res.redirect("//cristaflix.com/auth#forgotpassword");
            }, 3000);
        } else {
            req.user = results[0];
            if (password !== passwordConfirm) {
                return res.render('updatepassword', {
                    message: 'Les mots de passe ne correspondent pas',
                    messageType: 'danger',
                    displayType: 'block',
                    an: settings.appInfo.name,
                    user: req.user
                });
            } else {
                let hashedPassword = await bcrypt.hash(password, 8);
                db.query(`UPDATE users SET password = "${hashedPassword}" WHERE id = ?`, [req.user.id], async (error) => {
                    if (error) {
                        return res.render('updatepassword', {
                            message: 'Une erreur est survenue',
                            messageType: 'danger',
                            displayType: 'block',
                            an: settings.appInfo.name,
                            user: req.user,
                        });
                    } else {
                        db.query("UPDATE users SET verification_code = 'nocode' WHERE id = ?", [req.user.id], async (error) => {
                            if (error) return console.log(error);
                        });

                        return res.render('login', {
                            message: 'Vous pouvez vous connecter !',
                            messageType: 'success',
                            an: settings.appInfo.name
                        });
                    }
                });
            }
        }
    });
}
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (email && password) {
            db.query('SELECT * FROM users WHERE email = ?', [email], async (error, results) => {
                if (!results.length > 0 || !(await bcrypt.compare(password, results[0].password))) {
                    return res.status(401).render('index', {
                        message: 'Adresse e-mail ou mot de passe incorrect',
                        messageType: 'danger',
                        an: settings.appInfo.name,
                        onlyLogin: true
                    });
                } else {
                    const id = results[0].id;
                    const token = jwt.sign({ id }, process.env.JWT_SECRET, {
                        expiresIn: process.env.JWT_EXPIRES_IN
                    });
                    const cookieOptions = {
                        expires: new Date(Date.now() + process.env.JWT_COOKIE_EXPIRES * 24 * 60 * 60 * 1000),
                        httpOnly: true
                    }
                    res.cookie('jwt', token, cookieOptions);
                    res.status(200).redirect("/");
                }
            });
        } else {
            return res.status(400).render('index', {
                message: 'Veuillez fournir une adresse e-mail et un mot de passe',
                messageType: 'danger',
                an: settings.appInfo.name,
                onlyLogin: true
            });
        }
    } catch (error) {
        res.status(500).render('index', {
            message: 'Une erreur est survenue',
            messageType: 'danger',
            an: settings.appInfo.name,
            onlyLogin: true
        });
        console.log(error);
    }
}
exports.register = (req, res) => {
    var { username, email, password, passwordConfirm } = req.body;
    var ip = req.headers['x-forwarded-for'] || req.connection.remoteAddress;
    var geo = geoip.lookup(ip);
    var typePlat = req.headers['sec-ch-ua-mobile'];
    var typeEmail = email.split('@')[1];
    var platform;

    if (typePlat === "?0") {
        platform = "pc";
    } else if (typePlat != "?0") {
        platform = "mobile";
    }

    if (!functions.contains(typeEmail, acceptTypeEmail)) {
        res.render('login', {
            message: 'Votre email n\'est pas accepté',
            type: 'danger',
            an: settings.appInfo.name
        });
    } else {
        db.query('SELECT * FROM users WHERE ip = ?', [ip], async (error, results) => {
            if (error) {
                res.render('login', {
                    message: 'Une erreur est survenue',
                    type: 'danger',
                    an: settings.appInfo.name
                });
                console.log(error);
            } else if (results.length > 0) {
                return res.render('login', {
                    message1: 'Vous avez été bloqué par notre système de sécurité',
                    message2: 'Double compte potentiel détecté',
                    type: 'danger',
                    an: settings.appInfo.name
                });
            } else {
                db.query('SELECT * FROM users WHERE headers = ?', [JSON.stringify(req.headers)], async (error, results) => {
                    if (error) {
                        res.render('login', {
                            message: 'Une erreur est survenue',
                            type: 'danger',
                            an: settings.appInfo.name
                        });
                        console.log(error);
                    } else if (results.length > 0) {
                        return res.render('login', {
                            message1: 'Vous avez été bloqué par notre système de sécurité',
                            message2: 'Double compte potentiel détecté',
                            type: 'danger',
                            an: settings.appInfo.name
                        });
                    } else {
                        db.query('SELECT * FROM users WHERE geoip = ?', [JSON.stringify(geo)], async (error, results) => {
                            if (error) {
                                res.render('login', {
                                    message: 'Une erreur est survenue',
                                    type: 'danger',
                                    an: settings.appInfo.name
                                });
                                console.log(error);
                            } else if (results.length > 0) {
                                return res.render('login', {
                                    message1: 'Vous avez été bloqué par notre système de sécurité',
                                    message2: 'Double compte potentiel détecté',
                                    type: 'danger',
                                    an: settings.appInfo.name
                                });
                            } else {
                                db.query('SELECT * FROM users WHERE username = ?', [username], async (error, results) => {
                                    if (error) {
                                        res.render('login', {
                                            message: 'Une erreur est survenue',
                                            type: 'danger',
                                            an: settings.appInfo.name
                                        });
                                        console.log(error);
                                    } else if (results.length > 0) {
                                        return res.render('login', {
                                            message: 'Pseudo déjà utilisé',
                                            type: 'danger',
                                            an: settings.appInfo.name
                                        });
                                    } else {
                                        db.query('SELECT * FROM users WHERE email = ?', [email], async (error, results) => {
                                            if (error) {
                                                res.render('login', {
                                                    message: 'Une erreur est survenue',
                                                    type: 'danger',
                                                    an: settings.appInfo.name
                                                });
                                                console.log(error);
                                            } else {
                                                if (results.length > 0) {
                                                    return res.render('login', {
                                                        message: 'E-mail déjà utilisé',
                                                        type: 'danger',
                                                        an: settings.appInfo.name
                                                    });
                                                } else if (password !== passwordConfirm) {
                                                    return res.render('login', {
                                                        message: 'Les mots de passe ne correspondent pas',
                                                        type: 'danger',
                                                        an: settings.appInfo.name
                                                    });
                                                } else {
                                                    let hashedPassword = await bcrypt.hash(password, 8);
                                                    db.query('INSERT INTO users SET ?', { username: username, email: email, password: hashedPassword, headers: JSON.stringify(req.headers), navigatorlangage: req.headers["accept-language"], geoip: JSON.stringify(geo), ip: ip, country: geo.country, city: geo.city, pictureprofile: "/avatar.png", vanityurl: username.toLowerCase().replace(/\s/g, "_"), createdAt: new Date() }, (error, results) => {
                                                        if (error) {
                                                            res.render('login', {
                                                                message: 'Une erreur est survenue',
                                                                type: 'danger',
                                                                an: settings.appInfo.name
                                                            });
                                                            console.log(error);
                                                        } else {
                                                            return res.redirect("/");
                                                        }
                                                    });
                                                }
                                            }
                                        });
                                    }
                                });
                            }
                        });
                    }
                });
            }
        });
    }
}

exports.forgotpassword = async (req, res, next) => {
    const { email } = req.body;

    db.query('SELECT * FROM users WHERE email = ?', [email], async (error, results) => {
        if (!results.length > 0) {
            return res.render('login', {
                message: 'E-mail lié à aucun compte !',
                messageType: 'danger',
                onlyForgotpassword: true,
                an: settings.appInfo.name
            });
        } else {
            req.user = results[0];

            var rdmCode = functions.randomCode(1e6);

            var t1 = 1;

            let transporter = nodemailer.createTransport({
                host: "gout.o2switch.net",
                port: 465,
                secure: true, // true for 465, false for other ports
                auth: {
                    user: 'no-reply@cristaflix.com',
                    pass: 'Atsuki@4sh/'
                }
            });

            let mailOptions = {
                from: `"${settings.appInfo.name}" no-reply@cristaflix.com`,
                to: `${req.user.email}`,
                subject: `${rdmCode} – Votre code de vérification ${settings.appInfo.name}`,
                text: `Voici votre code de vérification ${settings.appInfo.name}. Il s'agit d'un e-mail automatique.`,
                html: `<h1>Votre code est <strong>${rdmCode}<strong>. Il expire dans ${t1} ${t1 > 1 ? "minutes" : "minute"}.<h1><br> <a href="https://www.${settings.appInfo.name.toLowerCase()}.com/auth/newpassword?code=${rdmCode}" style="text-decoration: none;">Cliquez ici</a>`
            }

            if (req.user.cooldown_email === 0) {
                transporter.sendMail(mailOptions, function (error, info) {
                    if (error) {
                        return res.render("login", {
                            user: req.user,
                            message: 'Une erreur est survenue !',
                            messageType: 'danger',
                            an: settings.appInfo.name
                        });
                    } else {
                        db.query("UPDATE users SET cooldown_email = 1 WHERE id = ?", [req.user.id], async (error, result) => {
                            db.query(`UPDATE users SET verification_code = ${rdmCode} where id = ?`, [req.user.id], async (error, result) => {
                                if (error) return console.log(error)
                            });
                            return res.render("login", {
                                user: req.user,
                                message: 'E-mail envoyé !',
                                messageType: 'success',
                                an: settings.appInfo.name
                            });
                        });

                    }
                });
            } else if (req.user.cooldown_email === 1) {
                res.render("login", {
                    user: req.user,
                    message: `Réessayer dans ${t1} ${t1 > 1 ? "minutes" : "minute"} !`,
                    messageType: 'danger',
                    an: settings.appInfo.name,
                    onlyForgotpassword: true
                });
            }
        }
    });
}

exports.isLoggedIn = async (req, res, next) => {
    // console.log(req.cookies);
    if (req.cookies.jwt) {
        try {
            const decoded = await promisify(jwt.verify)(req.cookies.jwt, process.env.JWT_SECRET);
            db.query('SELECT * FROM users WHERE id = ?', [decoded.id], async (error, result) => {
                if (!result) {
                    return next();
                }
                req.user = result[0];
                /*console.log("user is") console.log(req.user);*/
                return next();
            });
        } catch (error) {
            console.log(error);
            return next();
        }
    } else {
        next();
    }
}
exports.logout = async (req, res) => {
    res.cookie('jwt', 'logout', {
        expires: new Date(Date.now() + 2 * 1000),
        httpOnly: true
    });
    res.status(200).redirect('/');
}