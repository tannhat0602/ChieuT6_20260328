const mongoose = require('mongoose');
const crypto = require('crypto');
const userModel = require('../schemas/users');
const roleModel = require('../schemas/roles');
const { sendPasswordMail } = require('../utils/mailHandler');

// Dữ liệu users từ file (user01 -> user99)
const usersData = Array.from({ length: 99 }, (_, i) => {
    const num = String(i + 1).padStart(2, '0');
    return {
        username: `user${num}`,
        email: `user${num}@haha.com`,
    };
});

function generatePassword() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%';
    let password = '';
    const bytes = crypto.randomBytes(16);
    for (let i = 0; i < 16; i++) {
        password += chars[bytes[i] % chars.length];
    }
    return password;
}

async function importUsers() {
    await mongoose.connect('mongodb://admin:1234@ac-syt8xyr-shard-00-00.lkgbkoq.mongodb.net:27017,ac-syt8xyr-shard-00-01.lkgbkoq.mongodb.net:27017,ac-syt8xyr-shard-00-02.lkgbkoq.mongodb.net:27017/NNPTUD-C4?ssl=true&replicaSet=atlas-tp22ne-shard-0&authSource=admin&appName=Cluster0');
    console.log('Connected to MongoDB');

    // Tìm role "user"
    const userRole = await roleModel.findOne({ name: 'user' });
    if (!userRole) {
        console.error('Không tìm thấy role "user" trong database. Hãy tạo role trước.');
        process.exit(1);
    }
    console.log(`Tìm thấy role "user" với id: ${userRole._id}`);

    let successCount = 0;
    let failCount = 0;

    for (const userData of usersData) {
        try {
            // Kiểm tra user đã tồn tại chưa
            const existing = await userModel.findOne({
                $or: [{ username: userData.username }, { email: userData.email }]
            });
            if (existing) {
                console.log(`[SKIP] ${userData.username} đã tồn tại`);
                continue;
            }

            const rawPassword = generatePassword();

            const newUser = new userModel({
                username: userData.username,
                email: userData.email,
                password: rawPassword,
                role: userRole._id,
                status: true,
            });
            await newUser.save();

            // Gửi email chứa password
            await sendPasswordMail(userData.email, userData.username, rawPassword);

            console.log(`[OK] Tạo và gửi mail cho ${userData.username} (${userData.email})`);
            successCount++;

            // Delay tránh rate limit Mailtrap (500ms mỗi email)
            await new Promise(resolve => setTimeout(resolve, 10000));
        } catch (err) {
            console.error(`[FAIL] ${userData.username}: ${err.message}`);
            failCount++;
        }
    }

    console.log(`\nHoàn thành: ${successCount} thành công, ${failCount} thất bại`);
    await mongoose.disconnect();
}

importUsers();
