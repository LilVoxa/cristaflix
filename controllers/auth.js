const functions = require('../util/functions.js');
const settings = require('../util/settings.js');
var { db } = require('../util/variables.js');


const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const nodemailer = require('nodemailer');
const { promisify } = require('util');
const geoip = require('geoip-lite');

functions.handleDisconnect();

var random = Math.floor((Math.random() * 1000) + Math.random() * (999999 - 100000) + 100000);
                        
var t1 = 1;
var t2 = t1*60000;

exports.code = async (req, res) => {
    const code = req.body.code;
    
    db.query('SELECT * FROM users WHERE verification_code = ?', [code], async (error, results) => {
        if(error) { 
            console.log(error); 
            res.render('updatepassword', {
                db: "block",
                dn: "none",
                dcB: "block",
                an: settings.appInfo.name,
                message: "Le code est invalide !",
                type: "danger"
            });
        } else if (!results.length > 0) {            
            res.render('updatepassword', {
                db: "block",
                dn: "none",
                dcB: "block",
                an: settings.appInfo.name,
                message: "Le code est invalide !", 
                type: "danger"
            });
        } else {            
            req.user = results[0];
            
            res.render('updatepassword', {
                user: req.user,
                db: "none",
                dn: "block",
                dcB: "block",
                an: settings.appInfo.name,
                message: "Le code est valide !",
                type: "success"
            });

        }
    });
}

exports.updatepassword = async (req, res, next) => {
    const {email, password, passwordConfirm} = req.body;
    
    db.query("SELECT * FROM users WHERE email = ?", [email], async (error, results) => {
        if (error) {
            console.log(error);
        } else {
            req.user = results[0];
            
            if(password !== passwordConfirm) {
                return res.render('updatepassword', {
                    message: 'Les mots de passe ne correspondent pas',
                    type: 'danger',
                    an: settings.appInfo.name,
                    db: "none",
                    dn: "block",
                    dcB: "block",
                    user: req.user
                });
            } else {
                let hashedPassword = await bcrypt.hash(password, 8);
                db.query(`UPDATE users SET password = "${hashedPassword}" WHERE id = ?`, [req.user.id], async (error, results) => {
                    if (error) {
                        console.log(error);
                        res.render('updatepassword', {
                            message: 'Une erreur est survenue !',
                            type: 'danger',
                            an: settings.appInfo.name,
                            db: "block",
                            dn: "none",
                            dcB: "block"
                        });
                    } else {
                        /*res.render('updatepassword', {
                            message1: 'Le mot de passe a été modifié !',
                            message2: 'Vous allez être redirigé...',
                            type: 'success',
                            an: settings.appInfo.name,
                            db: "none",
                            dn: "none",
                            dcB: "none"
                        });*/
                        
                        res.render('login', {
                            message: 'Vous pouvez vous connecter !',
                            type: 'success',
                            an: settings.appInfo.name
                        })
                    }
                });
            }
        }
    });
}

exports.color = async (req, res) => {
    if(req.cookies.jwt) {
        try {
            const decoded = await promisify(jwt.verify)(req.cookies.jwt,process.env.JWT_SECRET);
            db.query('SELECT * FROM users WHERE id = ?', [decoded.id], async (error, result) => {
                if(!result) {
                    return next();
                }
                req.user = result[0];
                if (req.user.adjust_dlm === 0) {
                    db.query('UPDATE users SET adjust_dlm = 1 WHERE id = ?', [req.user.id], async (error, results) => {
                        res.redirect('back')
                    });
                } else if (req.user.adjust_dlm === 1) {
                    db.query('UPDATE users SET adjust_dlm = 0 WHERE id = ?', [req.user.id], async (error, results) => {
                        res.redirect('back')
                    });
                }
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

exports.login = async (req, res) => {
    try {
        const {email, password } = req.body;
        if(!email || !password) {
            return res.status(400).render('login', {
                message: 'Veuillez fournir un e-mail et un mot de passe',
                type: 'danger',
                an: settings.appInfo.name
            });
        }
        db.query('SELECT * FROM users WHERE email = ?', [email], async (error, results) => {
            if(!results.length > 0 || !(await bcrypt.compare(password, results[0].password)) ) {
                return res.status(401).render('login', {
                    message: 'E-mail ou mot de passe incorrect',
                    type: 'danger',
                    an: settings.appInfo.name
                });
            } else {
                const id = results[0].id;
                const token = jwt.sign({ id }, process.env.JWT_SECRET, {
                    expiresIn: process.env.JWT_EXPIRES_IN
                });
                //console.log("The token is: " + token);
                const cookieOptions = {
                    expires: new Date(Date.now() + process.env.JWT_COOKIE_EXPIRES * 24 * 60 * 60 * 1000), 
                    httpOnly: true
                }
                res.cookie('jwt', token, cookieOptions);
                res.status(200).redirect("/");
            }
        });
    } catch (error) {
        res.status(404).render('login', {
            message: 'Une erreur est survenue dans nos serveurs',
            type: 'danger',
            an: settings.appInfo.name
        }); 
        console.log(error);
    }
}

exports.register = (req, res) => {
    var { name, firstname, pseudo, email, password, passwordConfirm } = req.body;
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

    var acceptTypeEmail = ['yahoo', 'gmail', 'hotmail', 'protonmail', 'outlouk', 'icloud', 'rocketmail', 'webmail', 'cristaflix'];
    
    if (!functions.contains(email,acceptTypeEmail)) {
        res.render('register', {
            message: 'Votre email n\'est pas accepté',
            type: 'danger',
            an: settings.appInfo.name
        });
    } else {
        db.query('SELECT * FROM users WHERE ip = ?', [ip], async (error, results) => {
            if (error) {
                res.render('register', {
                    message: 'Une erreur est survenue',
                    type: 'danger',
                    an: settings.appInfo.name
                });
                console.log(error);
            } else if (results.length > 0) {
                return res.render('register', {
                    message1: 'Vous avez été bloqué par notre système de sécurité',
                    message2: 'Double compte potentiel détecté',
                    message3: 'Si le problème persiste contactez contact@cristaflix.com',
                    type: 'danger',
                    an: settings.appInfo.name
                });
            } else {
                db.query('SELECT * FROM users WHERE headers = ?', [JSON.stringify(req.headers)], async (error, results) => {
                    if (error) {
                        res.render('register', {
                            message: 'Une erreur est survenue',
                            type: 'danger',
                            an: settings.appInfo.name
                        });
                        console.log(error);
                    } else if (results.length > 0) {
                        return res.render('register', {
                            message1: 'Vous avez été bloqué par notre système de sécurité',
                            message2: 'Double compte potentiel détecté',
                            message3: 'Si le problème persiste contactez contact@cristaflix.com',
                            type: 'danger',
                            an: settings.appInfo.name
                        });
                    } else {
                        db.query('SELECT * FROM users WHERE geoip = ?', [JSON.stringify(geo)], async (error, results) => {
                            if (error) {
                                res.render('register', {
                                    message: 'Une erreur est survenue',
                                    type: 'danger',
                                    an: settings.appInfo.name
                                });
                                console.log(error);
                            } else if (results.length > 0) {
                                return res.render('register', {
                                    message1: 'Vous avez été bloqué par notre système de sécurité',
                                    message2: 'Double compte potentiel détecté',
                                    message3: 'Si le problème persiste contactez contact@cristaflix.com',
                                    type: 'danger',
                                    an: settings.appInfo.name
                                });
                            } else {
                                db.query('SELECT * FROM users WHERE pseudo = ?', [pseudo], async (error, results) => {
                                    if (error) {
                                        res.render('register', {
                                            message: 'Une erreur est survenue',
                                            type: 'danger',
                                            an: settings.appInfo.name
                                        });
                                        console.log(error);
                                    } else if (results.length > 0) {
                                        return res.render('register', {
                                            message: 'Pseudo déjà utilisé',
                                            type: 'danger',
                                            an: settings.appInfo.name
                                        });
                                    } else {
                                        db.query('SELECT * FROM users WHERE email = ?', [email], async (error, results) => {
                                            if (error) {
                                                res.render('register', {
                                                    message: 'Une erreur est survenue',
                                                    type: 'danger',
                                                    an: settings.appInfo.name
                                                });
                                                console.log(error);
                                            } else {
                                                if (results.length > 0) {
                                                    return res.render('register', {
                                                        message: 'E-mail déjà utilisé',
                                                        type: 'danger',
                                                        an: settings.appInfo.name
                                                    });
                                                } else if (password !== passwordConfirm) {
                                                    return res.render('register', {
                                                        message: 'Les mots de passe ne correspondent pas',
                                                        type: 'danger',
                                                        an: settings.appInfo.name
                                                    });
                                                } else {
                                                    console.log(`${email} | ${pseudo} | ${password} | ${platform}`);
                                                    let hashedPassword = await bcrypt.hash(password, 8);
                                                    db.query('INSERT INTO users SET ?', { pseudo: pseudo, email: email, password: hashedPassword, headers: JSON.stringify(req.headers), navigatorlangage: req.headers["accept-language"], geoip: JSON.stringify(geo), ip: ip, country: geo.country, city: geo.city, pictureprofile: "/avatar.png", vanityurl: pseudo, createdAt: new Date() }, (error, results) => {
                                                        if (error) {
                                                            res.render('register', {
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
    const {email} = req.body;
    
    db.query('SELECT * FROM users WHERE email = ?', [email], async (error, results) => {
        if (!results.length > 0) {
            return res.render('forgotpassword', {
                message: 'E-mail lié à aucun compte !',
                type: 'danger', 
                dn: 'none',
                db: 'block',
                an: settings.appInfo.name
            });
        } else {
            req.user = results[0];
            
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
                subject: `${random} – Votre code de vérification ${settings.appInfo.name}`,
                text: `Voici votre code de vérification ${settings.appInfo.name}. Il s'agit d'un e-mail automatique.`,
                html: `<h1>Votre code est <strong>${random}<strong>. Il expire dans ${t1} ${t1 > 1 ? "minutes" : "minute"}.<h1>`
            }//<br> <a href="https://www.orion-shop.xyz/auth/verification_code?text=${random}" style="text-decoration: none;">Cliquez ici</a>
            
            if (req.user.cooldown_email === 0) {
                transporter.sendMail(mailOptions, function(error, info) {
                    if(error) {
                        console.log(error);
                        res.render("forgotpassword", {
                            user: req.user,
                            message: 'Une erreur est survenue !',
                            type: 'danger', 
                            dn: 'none',
                            db: 'block',
                            an: settings.appInfo.name
                        });
                    } else {
                        db.query("UPDATE users SET cooldown_email = 0 WHERE id = ?", [req.user.id], async (error, result) => {
                            res.render("forgotpassword", {
                                user: req.user,
                                message: 'E-mail envoyé !',
                                type: 'success', 
                                dn: 'none',
                                db: 'block',
                                an: settings.appInfo.name
                            });
                        });
                        db.query(`UPDATE users SET verification_code = ${random} where id = ?`, [req.user.id], async(error, result) => {
                            if(error) return console.log(error)
                        });
                        /*db.query("UPDATE users SET cooldown_email = 0 WHERE id = ?", [req.user.id], async (error, result) => {
                            if(error) return console.log(error);
                        });*/
                        
                        res.render("updatepassword", {
                            user: req.user,
                            message: 'E-mail envoyé !',
                            type: 'success', 
                            dn: 'none',
                            db: 'block',
                            an: settings.appInfo.name
                        });
                    }
                });
            } else if (req.user.cooldown_email === 1)  {
                res.render("forgotpassword", {
                    user: req.user,
                    message: `Réessayer dans ${t1} ${t1 > 1 ? "minutes" : "minute"} !`,
                    type: 'danger',
                    dn: 'none',
                    db: 'block',
                    an: 'settings.appInfo.name'
                });
            }
        }
    });
}

exports.isLoggedIn = async (req, res, next) => {
  // console.log(req.cookies);
    if(req.cookies.jwt) {
        try {
            const decoded = await promisify(jwt.verify)(req.cookies.jwt,process.env.JWT_SECRET);
            db.query('SELECT * FROM users WHERE id = ?', [decoded.id], async (error, result) => {
                if(!result) {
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
    expires: new Date(Date.now() + 2*1000),
    httpOnly: true
  });
  res.status(200).redirect('/');
}