const User = require("../../models/userModel");
const Notification = require('../../models/notificationModel');
const { sendMail } = require("./mailer");
const { notifyAllTemplate, notifyOneTemplate, notifyAdminTemplate } = require('./templates');

const notifyAll = async (from, post) => {
    try {
        const user = await User.findById(from);
        if (!user) throw new Error('User not found!');

        const fullName = `${user.name} ${user.surname}`;

        const users = await User.find({ _id: { $ne: from } });

        const notifications = users.map(usr => ({
            userId: usr._id,
            type: 'post',
            title: `${fullName} shared new post`,
            from,
            post,
            isRead: false
        }));

        await Notification.insertMany(notifications);

        const emails = users.map(u => u.email);

        await sendMail(
            emails,
            `${fullName} shared new post!`,
            notifyAllTemplate(fullName, post.title, `${process.env.BASE_URL}/post/detail/${post._id}`)
        )


    } catch (error) {
        throw new Error('Error occurred while sending notifications!');
    }
};



const notifyOne = async (from, to, type, post) => {
    try {
        const user = await User.findById(from);
        const toUser = await User.findById(to);
        if (!user || !toUser) throw new Error('User not found!');

        const fullName = `${user.name} ${user.surname}`;
        const title = type === 'comment' ? `${fullName} added comment on your post` : `${fullName} liked your post`;

        await Notification.create({ userId: to, type, title, from, post });

    } catch (error) {
        throw new Error('Error occured while sending notifications!');
    }
}


const notifyAdmin = async (from, title) => {
    try {
        const user = await User.findById(from);
        if (!user) throw new Error('User not found!');

        const fullName = `${user.name} ${user.surname}`;

        const admins = await User.find({ type: 'admin' });
        const emails = admins.map(a => a.email);
        await sendMail(
            emails,
            `New Post Pending Approval by ${fullName}`,
            notifyAdminTemplate(fullName, `${process.env.BASE_URL}/admin-dashboard`, title)
        )
    } catch (error) {
        throw new Error(error.message)
    }
}



module.exports = { notifyAll, notifyOne, notifyAdmin }