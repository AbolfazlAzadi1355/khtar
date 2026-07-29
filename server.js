const express = require('express');
const app = express();
const http = require('http').createServer(app);
const io = require('socket.io')(http);

// این خط باعث میشه همه فایل‌های HTML از پوشه فعلی قابل دسترسی باشن
app.use(express.static(__dirname));

// وقتی کاربری به سرور متصل میشه
io.on('connection', (socket) => {
    console.log('✅ کاربر جدید متصل شد:', socket.id);

    // فرستنده آماده است
    socket.on('sender-ready', () => {
        console.log('📤 فرستنده آماده است:', socket.id);
        // به همه کاربران دیگه بگو که یک فرستنده آماده هست
        socket.broadcast.emit('sender-available', socket.id);
    });

    // گیرنده درخواست اتصال به فرستنده رو داد
    socket.on('receiver-request', (senderId) => {
        console.log('📥 گیرنده درخواست اتصال به فرستنده داد:', senderId);
        // به فرستنده بگو که یک گیرنده متصل شده
        socket.to(senderId).emit('receiver-connected', socket.id);
    });

    // انتقال سیگنال‌های WebRTC
    socket.on('webrtc-signal', (data) => {
        console.log('🔄 سیگنال WebRTC از:', socket.id, 'به:', data.targetId);
        socket.to(data.targetId).emit('webrtc-signal', {
            fromId: socket.id,
            signal: data.signal
        });
    });

    // وقتی کاربر قطع میشه
    socket.on('disconnect', () => {
        console.log('❌ کاربر قطع شد:', socket.id);
    });
});

// راه‌اندازی سرور روی پورت 3000
const PORT = 3000;
http.listen(PORT, () => {
    console.log(`🚀 سرور با موفقیت روی پورت ${PORT} اجرا شد!`);
    console.log(`📱 آدرس فرستنده: http://localhost:${PORT}/sender.html`);
    console.log(`👀 آدرس گیرنده: http://localhost:${PORT}/receiver.html`);
    console.log('✅ برای توقف سرور کلید Ctrl+C را بزنید.');
});