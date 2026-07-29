const express = require('express');
const app = express();
const http = require('http').createServer(app);
const io = require('socket.io')(http);

app.use(express.static(__dirname));

const port = process.env.PORT || 3000;

io.on('connection', (socket) => {
    console.log('✅ کاربر جدید متصل شد:', socket.id);

    socket.on('sender-ready', () => {
        socket.broadcast.emit('sender-available', socket.id);
    });

    socket.on('receiver-request', (senderId) => {
        socket.to(senderId).emit('receiver-connected', socket.id);
    });

    socket.on('webrtc-signal', (data) => {
        socket.to(data.targetId).emit('webrtc-signal', {
            fromId: socket.id,
            signal: data.signal
        });
    });

    socket.on('disconnect', () => {
        console.log('❌ کاربر قطع شد:', socket.id);
    });
});

// ✅ این خط رو عوض کن - از http.listen استفاده کن
http.listen(port, () => {
    console.log(`🚀 سرور با موفقیت روی پورت ${port} اجرا شد!`);
    console.log(`📱 آدرس فرستنده: http://localhost:${port}/sender.html`);
    console.log(`👀 آدرس گیرنده: http://localhost:${port}/receiver.html`);
    console.log('✅ برای توقف سرور کلید Ctrl+C را بزنید.');
});
