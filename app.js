const express = require("express");
const path = require('path');
const cookieParser = require('cookie-parser');
const app = express();
const functions = require('./util/functions.js');
const server = require("http").createServer(app);
const io = require("socket.io")(server);

functions.handleDisconnect();

const publicDirectory = path.join(__dirname, './public');

io.on("connection", function(socket){
    socket.on("newuser",function(username){
        socket.broadcast.emit("update", username + " a rejoint la conversation");
    });
    socket.on("exituser",function(username){
        socket.broadcast.emit("update", username + " a quitté la conversation");
    });
    socket.on("chat",function(message){
        socket.broadcast.emit("chat", message);
    });
});

app.use(express.static(publicDirectory));
app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(cookieParser());
app.set('view engine', 'hbs');

app.use('/', require('./routes/pages'));
app.use('/auth', require('./routes/auth'));

server.listen(process.env.PORT || 5001, () => {
    if (server.address().port) {
        console.log(`Express running → PORT ${server.address().port}`);
    } else {
        console.log('Express running...');
    }
});
