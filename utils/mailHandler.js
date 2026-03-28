const nodemailer = require("nodemailer");


const transporter = nodemailer.createTransport({
    host: "sandbox.smtp.mailtrap.io",
    port: 25,
    secure: false, // Use true for port 465, false for port 587
    auth: {
        user: "101df542da006a",
        pass: "b5e37e60341d2a",
    },
});

module.exports = {
    sendMail: async (to, url) => {
        const info = await transporter.sendMail({
            from: 'admin@haha.com',
            to: to,
            subject: "RESET PASSWORD REQUEST",
            text: "lick vo day de doi pass",
            html: "lick vo <a href=" + url + ">day</a> de doi pass",
        });

        console.log("Message sent:", info.messageId);
    },
    sendPasswordMail: async (to, username, password) => {
        const info = await transporter.sendMail({
            from: 'admin@haha.com',
            to: to,
            subject: "Tài khoản của bạn đã được tạo",
            text: `Xin chào ${username},\n\nTài khoản của bạn đã được tạo thành công.\nMật khẩu: ${password}\n\nVui lòng đổi mật khẩu sau khi đăng nhập.`,
            html: `<p>Xin chào <b>${username}</b>,</p><p>Tài khoản của bạn đã được tạo thành công.</p><p>Mật khẩu: <b>${password}</b></p><p>Vui lòng đổi mật khẩu sau khi đăng nhập.</p>`,
        });

        console.log("Message sent:", info.messageId);
    }
}