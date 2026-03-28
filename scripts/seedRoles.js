const mongoose = require('mongoose');
const roleModel = require('../schemas/roles');

async function seedRoles() {
    await mongoose.connect('mongodb://admin:1234@ac-syt8xyr-shard-00-00.lkgbkoq.mongodb.net:27017,ac-syt8xyr-shard-00-01.lkgbkoq.mongodb.net:27017,ac-syt8xyr-shard-00-02.lkgbkoq.mongodb.net:27017/NNPTUD-C4?ssl=true&replicaSet=atlas-tp22ne-shard-0&authSource=admin&appName=Cluster0');
    console.log('Connected to MongoDB');

    const roles = ['admin', 'user'];
    for (const name of roles) {
        const existing = await roleModel.findOne({ name });
        if (existing) {
            console.log(`[SKIP] role "${name}" đã tồn tại`);
        } else {
            await roleModel.create({ name });
            console.log(`[OK] Tạo role "${name}"`);
        }
    }

    await mongoose.disconnect();
}

seedRoles();
