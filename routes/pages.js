const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth');
const functions = require('../util/functions.js');
const settings = require('../util/settings.js');

var { db } = require('../util/variables.js');

const fs = require('fs');
const path = require('path');
const util = require('util');
const translate = require('translate-google');

functions.handleDisconnect();

router.get(`/search`, authController.isLoggedIn, (req, res) => {
    var anime = req.query.anime;
    var movie = req.query.movie;
    var series = req.query.series;

    if (anime) {
        db.query('SELECT * FROM animes WHERE titleCristaflix = ?', [anime], (error, results) => {
            if (error) {
                console.log(error);
            } else if (!results.length > 0) {
                res.redirect('/');
            } else {
                req.anime = results[0];
                res.send(req.anime.title);
                db.query(`UPDATE animes SET view = ${req.anime.view + 1} WHERE titleCristaflix = ?`, [req.anime.titleCristaflix], (err, results) => {
                    if (error) console.log(error);
                });
            }
        });
    } else {
        res.redirect('/');
    }
});

router.get('/video', authController.isLoggedIn, (req, res) => {
    let video = req.query.path;

    /*if (!req.user) {
        return res.redirect('/auth/login');
    } else if (!video) {
        return res.redirect('//cristaflix.com');
    } else {
        if (!video.endsWith('.m4v')) {
            return res.redirect('https://www.youtube.com/watch?v=dQw4w9WgXcQ');
        }
    }
    
    if (req.user.type !== 0) {
        video = path.join('./video/premium/', video);
    } else {
        video = path.join('./video/free/', video);
    }*/

    let vid = path.join('./video/free/', video);

    if (!fs.existsSync(vid)) {
        res.sendStatus(404);
        console.log('fichier introuvable');
    }

    const stat = fs.statSync(vid);
    const videoSize = stat.size;
    const range = req.headers.range;
    if (!range) {
        res.sendStatus(416);
        console.log('no range');
    } else {
        const parts = range.replace(/bytes=/, '').split('-');
        const start = parseInt(parts[0], 10);
        const end = parts[1] ? parseInt(parts[1], 10) : videoSize - 1;
        const chunksize = (end - start) + 1;
        const file = fs.createReadStream(vid, { start, end });
        const head = {
            'Content-Range': `bytes ${start}-${end}/${videoSize}`,
            'Accept-Ranges': 'bytes',
            'Content-Length': chunksize,
            'Content-Type': 'video/mp4'
        };
        res.writeHead(206, head);
        console.log('yes range');

        return file.pipe(res);
    }
});

/*router.get('/', authController.isLoggedIn, (req, res) => {
    if (req.user) {
        var modeAdjust;
        var fr;
        var cC;
        var back;
        if (req.user.adjust_dlm === 0) {
            modeAdjust = "dark";
            fr = "Sombre";
            back = "#212529";
            cC = "white";
        } else if (req.user.adjust_dlm === 1) {
            modeAdjust = "light";
            fr = "Clair";
            back = "#f8f9fa";
            cC = "black";
        }

        db.query('SELECT * FROM animes', (error, results) => {
            if (error) {
                console.log(error);
                return res.send('Une erreur est survenue');
            } else if (results.length > 0) {
                req.animes = results;

                return res.render('index', {
                    user: req.user,
                    an: settings.appInfo.name,
                    //animes: req.animes
                });
            } else {
                return res.send('Temporary maintenance - Maintenance Temporaire');
            }
        });
    } else {
        return res.render('index', {
            an: settings.appInfo.name,
            onlyLogin: true
        });
    }
});*/

router.get('/', authController.isLoggedIn, (req, res) => {
    if (req.user) {
        var modeAdjust;
        var fr;
        var cC;
        var back;
        if (req.user.adjust_dlm === 0) {
            modeAdjust = "dark";
            fr = "Sombre";
            back = "#212529";
            cC = "white";
        } else if (req.user.adjust_dlm === 1) {
            modeAdjust = "light";
            fr = "Clair";
            back = "#f8f9fa";
            cC = "black";
        }

        return res.render('index', {
            user: req.user,
            an: settings.appInfo.name,
        });
    } else {
        return res.render('index', {
            an: settings.appInfo.name,
            onlyLogin: true
        });
    }
});
router.get('/settings', authController.isLoggedIn, (req, res) => {
    if (req.user) {
        return res.render('index', {
            an: settings.appInfo.name,
            onlySettings: true
        });
    } else {
        return res.render('index', {
            an: settings.appInfo.name,
            onlyLogin: true
        });
    }
});

router.get('/chat', authController.isLoggedIn, (req, res) => {
    return res.render('chat', {
        an: settings.appInfo.name
    });
});
router.get('/chatte', authController.isLoggedIn, (req, res) => {
    return res.render('chat', {
        an: settings.appInfo.name
    });
});

router.get('/auth/forgotpassword', authController.isLoggedIn, (req, res) => {
    var code = req.query.code;

    if (code) {
        db.query("SELECT * FROM users WHERE verification_code = ?", [code], async (error, results) => {
            if (error || results.length <= 0) {
                return res.render('login', {
                    an: settings.appInfo.name,
                    message: 'Le code est invalide ou a expiré routes/pages.js',
                    messageType: 'danger',
                    onlyForgotPassword: true
                });
            } else {
                req.user = results[0];
                return res.render('updatepassword', {
                    an: settings.appInfo.name,
                    user: req.user
                });
            }
        });
    } else if (req.url.includes('/auth/updatepassword')) {
        return;
    } else {
        return res.redirect('/');
    }
});

module.exports = router;