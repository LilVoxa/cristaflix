const mysql = require("mysql");
const malScraper = require('mal-scraper');
const util = require('util');
const dotenv = require('dotenv');

dotenv.config({ path: './.env' });
const settings = require('./settings.js');
const functions = require('./functions.js');
const { db } = require('./variables.js');

module.exports = {
    contains: function (target, pattern) {
        var value = 0;
        pattern.forEach(function (word) {
            value = value + target.includes(word);
        });
        return (value === 1);
    },
    extension: function (file) {
        return (/[.]/.exec(file)) ? /[^.]+$/.exec(file) : undefined;
    },
    handleDisconnect: function () {
        var db = mysql.createConnection({
            host: process.env.DATABASE_HOST,
            user: process.env.DATABASE_USER,
            password: process.env.DATABASE_PASSWORD,
            database: process.env.DATABASE
        });
        db.connect(function (err) {
            if (err) {
                console.log('error when connecting to db:', err);
                setTimeout(functions.handleDisconnect(), 2000);
            } else {
                console.log(`MYSQL Connected... ${settings.appInfo.name} Database`);
            }
        });
        db.on('error', function (err) {
            console.log('db error', err);
            if (err.code === 'PROTOCOL_CONNECTION_LOST') {
                functions.handleDisconnect();
            } else {
                throw err;
            }
        });
    },
    searchAnime: function (query) {
        if (!query) {
            return console.log('Pas de query');
        } else {
            malScraper.getResultsFromSearch(query).then((data) => {
                var url = data[0].url;
                malScraper.getInfoFromURL(url).then((data) => {
                    if (data) {
                        translate(data.synopsis.replace('[Written by MAL Rewrite]', ''), { from: 'en', to: 'fr' }).then(res => {
                            db.query('SELECT * FROM animes WHERE titleCristaflix = ?', [query], (error, results) => {
                                if (error) {
                                    console.log(error);
                                } else if (results.length > 0) {
                                    return;
                                } else {
                                    db.query('INSERT INTO animes SET ?', {
                                        title: data.title.replace('(TV)', ''),
                                        titleCristaflix: query,
                                        englishTitle: data.englishTitle,
                                        synopsis: res,
                                        picture: data.picture,
                                        trailer: data.trailer,
                                        genres: data.genres.join(', '),
                                        category: 'anime'
                                    });
                                }
                            });
                        });
                    } else {
                        console.log('Pas de data trouvé pour cette recherche !');
                    }
                }).catch((err) => console.log(err));
            }).catch((err) => console.log(err));
        }
    },
    randomCode: function (size) {
        if (util.isNumber(size)) {
            return Math.floor((Math.random() * 1000) + Math.random() * ((9 * size) - size) + size);
        } else {
            return Math.floor(Math.random() * 1e6);
        }
    }
}