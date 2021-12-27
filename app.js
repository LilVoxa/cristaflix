const express = require("express");
const path = require('path');
const cookieParser = require('cookie-parser');
const app = express();
const functions = require('./util/functions.js');

functions.handleDisconnect();

const publicDirectory = path.join(__dirname, './public');

app.use(express.static(publicDirectory));
app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(cookieParser());
app.set('view engine', 'hbs');

app.use('/', require('./routes/pages'));
app.use('/auth', require('./routes/auth'));

const server = app.listen(process.env.PORT || 5001, () => {
    if (server.address().port) {
        console.log(`Express running → PORT ${server.address().port}`);
    } else {
        console.log('Express running...');
    }
});