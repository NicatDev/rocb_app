const Post = require('../models/postModel');
const { notifyAll, notifyOne, notifyAdmin } = require('../services/notifications/notify');


// const uploadPost = async (req, res) => {
//     try {
//         const { title, description } = req.body;
//         const userId = req.user.id;

//         const images = req.files['images'] ? req.files['images'].map(file => `/uploads/${file.filename}`) : [];
//         const docs = req.files['docs'] ? req.files['docs'].map(file => `/uploads/${file.filename}`) : [];
//         const video = req.files['video'] ? `/uploads/${req.files['video'][0].filename}` : null;

//         const post = new Post({
//             author: userId,
//             title,
//             description,
//             images,
//             docs,
//             video
//         });

//         await post.save();

//         await notifyAll(userId, post);
//         await notifyAdmin(userId, post.title);

//         return res.status(201).json({ message: 'Post uploaded successfully!' });

//     } catch (error) {
//         return res.status(500).json({ error: 'Internal server error!' })
//     }
// }

const uploadPost = async (req, res) => {
    try {
        const { title, description } = req.body;
        const userId = req.user.id;

        const images = req.files['images'] || [];
        const docs = req.files['docs'] || [];
        const video = req.files['video'] || [];

        if (
            (images.length > 0 && (docs.length > 0 || video.length > 0)) ||
            (docs.length > 0 && (images.length > 0 || video.length > 0)) ||
            (video.length > 0 && (images.length > 0 || docs.length > 0))
        ) {
            return res.status(400).json({
                error: 'You can only upload one type of media: images, docs, or video!'
            });
        }

        const imageMetadata = images.map(file => ({
            fileName: file.originalname,
            size: file.size,
            url: `/uploads/${file.filename}`
        }));

        const docMetadata = docs.map(file => ({
            fileName: file.originalname,
            size: file.size,
            url: `/uploads/${file.filename}`
        }));

        const videoMetadata = video.length > 0
            ? {
                fileName: video[0].originalname,
                size: video[0].size,
                url: `/uploads/${video[0].filename}`
            }
            : null;

        const post = new Post({
            author: userId,
            title,
            description,
            images: imageMetadata,
            docs: docMetadata,
            video: videoMetadata
        });

        await post.save();

        // await notifyAll(userId, post);

        res.status(201).json({ message: 'Post uploaded successfully!' });
        await notifyAdmin(userId, post.title);

    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Internal server error!' });
    }
};


// const editPost = async (req, res) => {
//     try {
//         const { postId, title, description } = req.body;
//         let editedData = {};

//         if (title) editedData.title = title;
//         if (description) editedData.description = description;
//         if (req.files['images']) editedData.images = req.files['images'].map(file => `/uploads/${file.filename}`);
//         if (req.files['docs']) editedData.docs = req.files['docs'].map(file => `/uploads/${file.filename}`);
//         if (req.files['video']) editedData.video = `/uploads/${req.files['video'][0].filename}`;

//         const post = await Post.findByIdAndUpdate(postId, editedData, { new: true });

//         return res.status(200).json(post);
//     } catch (error) {
//         return res.status(500).json({ error: 'Could not edit the post!' })
//     }
// }


const editPost = async (req, res) => {
    try {
        const { postId, title, description } = req.body;
        const editedData = {};

        if (title) editedData.title = title;
        if (description) editedData.description = description;

        const images = req.files['images'] || [];
        const docs = req.files['docs'] || [];
        const video = req.files['video'] || [];

        if (
            (images.length > 0 && (docs.length > 0 || video.length > 0)) ||
            (docs.length > 0 && (images.length > 0 || video.length > 0)) ||
            (video.length > 0 && (images.length > 0 || docs.length > 0))
        ) {
            return res.status(400).json({
                error: 'You can only edit one type of media: images, docs, or video!'
            });
        }

        if (images.length > 0) {
            editedData.images = images.map(file => ({
                fileName: file.originalname,
                size: file.size,
                url: `/uploads/${file.filename}`
            }));
            editedData.docs = [];
            editedData.video = null;
        } else if (docs.length > 0) {
            editedData.docs = docs.map(file => ({
                fileName: file.originalname,
                size: file.size,
                url: `/uploads/${file.filename}`
            }));
            editedData.images = [];
            editedData.video = null;
        } else if (video.length > 0) {
            editedData.video = {
                fileName: video[0].originalname,
                size: video[0].size,
                url: `/uploads/${video[0].filename}`
            };
            editedData.images = [];
            editedData.docs = [];
        }

        const post = await Post.findByIdAndUpdate(postId, editedData, { new: true });

        if (!post) {
            return res.status(404).json({ error: 'Post not found!' });
        }

        return res.status(200).json({ message: 'Post updated successfully!', post });

    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Could not edit the post!' });
    }
};


const deletePost = async (req, res) => {
    const { postId } = req.body;
    const { id, type } = req.user.id;

    try {
        if (type === 'admin') {
            await Post.deleteOne({ _id: postId });
        }

        else {
            await Post.deleteOne({ _id: postId, author: id });
        }

        return res.status(201).json({ message: "Post deleted successfully!" })

    } catch (error) {
        return res.status(500).json({ error: "Post is not deleted successfully!" });
    }
}



const changePostStatus = async (req, res) => {
    try {
        const { postId, status } = req.body;

        const post = await Post.findOneAndUpdate({ _id: postId }, { status }, { new: true })

        if (!post) return res.status(404).json({ error: 'Post not found!' });

        res.status(201).json({ message: "Post status is changed successfully!" })
        if (status === 'active') {
            await notifyAll(post.author, post);
        }

    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
}



const getFeedPosts = async (req, res) => {
    try {
        const start = req.query.start || 0;
        const count = req.query.count || 10;
        const allPosts = await Post.find({ status: 'active' })
            .skip(start)
            .limit(count)
            .populate('author', '-password')
            .populate({
                path: 'comments',
                populate: [
                    { path: 'author' },
                    {
                        path: 'replies',
                        populate: { path: 'author' }
                    }
                ]
            })
            .sort({ createdAt: -1 });

        const postCount = await Post.countDocuments({ status: 'active' });

        return res.status(200).json({ posts: allPosts, count: postCount });
    } catch (error) {
        return res.status(500).json({ error: 'Error occured while fetching posts!' })
    }
}


const getUserPosts = async (req, res) => {
    try {
        const start = req.query.start || 0;
        const count = req.query.count || 10;
        const { userId } = req.params;
        const userPosts = await Post.find({ status: 'active', author: userId })
            .skip(start)
            .limit(count)
            .populate('author', '-password')
            .populate({
                path: 'comments',
                populate: [
                    { path: 'author' },
                    {
                        path: 'replies',
                        populate: { path: 'author' }
                    }
                ]
            })
            .sort({ createdAt: -1 });

        const postCount = await Post.countDocuments({ status: 'active', author: userId });

        return res.status(200).json({ posts: userPosts, count: postCount });
    } catch (error) {
        return res.status(500).json({ error: 'Error occured while fetching posts!' })
    }
}


const getMyPosts = async (req, res) => {
    try {
        const start = req.query.start || 0;
        const count = req.query.count || 10;
        const userId = req.user.id;
        const myPosts = await Post.find({ author: userId })
            .skip(start)
            .limit(count)
            .populate('author', '-password')
            .populate({
                path: 'comments',
                populate: [
                    { path: 'author' },
                    {
                        path: 'replies',
                        populate: { path: 'author' }
                    }
                ]
            })
            .sort({ createdAt: -1 });

        const postCount = await Post.countDocuments({ author: userId });

        return res.status(200).json({ posts: myPosts, count: postCount });
    } catch (error) {
        return res.status(500).json({ error: 'Error occured while fetching posts!' })
    }
}



const getAllPosts = async (req, res) => {
    try {
        const start = req.query.start || 0;
        const count = req.query.count || 10;

        const allPosts = await Post.find()
            .skip(start)
            .limit(count)
            .populate('author', '-password')
            .populate({
                path: 'comments',
                populate: [
                    { path: 'author' },
                    {
                        path: 'replies',
                        populate: { path: 'author' }
                    }
                ]
            })
            .sort({ createdAt: -1 });

        const postCount = await Post.countDocuments();

        return res.status(200).json({ posts: allPosts, count: postCount });
    } catch (error) {
        return res.status(500).json({ error: 'Error occured while fetching posts!' })
    }
}


const getPendingPosts = async (req, res) => {
    try {
        const start = req.query.start || 0;
        const count = req.query.count || 10;
        const posts = await Post.find({ status: 'pending' })
            .skip(start)
            .limit(count)
            .populate('author', '-password')
            .populate({
                path: 'comments',
                populate: [
                    { path: 'author' },
                    {
                        path: 'replies',
                        populate: { path: 'author' }
                    }
                ]
            })
            .sort({ updatedAt: -1 });

        const postCount = await Post.countDocuments({ status: 'pending' });

        return res.status(200).json({ posts, count: postCount });
    } catch (error) {
        return res.status(500).json({ error: 'Intenal server error!' });
    }
}

const getNotPending = async (req, res) => {
    try {
        const start = req.query.start || 0;
        const count = req.query.count || 10;
        const posts = await Post.find({ status: { $ne: 'pending' } })
            .skip(start)
            .limit(count)
            .populate('author', '-password')
            .populate({
                path: 'comments',
                populate: [
                    { path: 'author' },
                    {
                        path: 'replies',
                        populate: { path: 'author' }
                    }
                ]
            })
            .sort({ updatedAt: -1 });

        const postCount = await Post.countDocuments({ status: { $ne: 'pending' } });

        return res.status(200).json({ posts, count: postCount });
    } catch (error) {
        return res.status(500).json({ error: 'Intenal server error!' });
    }
}

const getPost = async (req, res) => {
    try {
        const { id } = req.params;
        const post = await Post.findById(id)
            .populate('author', '-password')
            .populate({
                path: 'comments',
                populate: [
                    { path: 'author' },
                    {
                        path: 'replies',
                        populate: { path: 'author' }
                    }
                ]
            });

        if (!post) return res.status(404).json({ error: "Post not found!" });
        if ((post.status !== 'active' && req.user.type !== 'admin') && post.author._id !== req.user.id) {
            return res.status(405).json({ error: 'Not allowed!' });
        }

        return res.status(200).json({ post });
    }
    catch (err) {
        return res.status(404).json({ error: "Post not found!" })
    }
}


const likePost = async (req, res) => {
    try {
        const { postId } = req.body;
        const userId = req.user.id;

        const post = await Post.findById(postId);
        if (!post) return res.status(404).json({ error: 'Post not found!' });

        if (post.likes.includes(userId)) {
            post.likes = post.likes.filter((l) => l.toString() !== userId);
        }
        else {
            post.likes.push(userId);
        }

        await post.save();

        if (userId !== post.author) await notifyOne(userId, post.author, 'like', post);

        return res.status(200).json({ message: 'Post like status updated successfully!' });
    } catch (error) {
        return res.status(500).json({ error: 'Error occured while liking the post!' })
    }
}



const addComment = async (req, res) => {
    try {
        const userId = req.user.id;
        const { postId, text } = req.body;
        if (!text) return res.status(400).json({ error: 'Comment cannot be empty!' });

        const post = await Post.findById(postId);
        if (!post) return res.status(404).json({ error: 'Post not found!' });

        const newComment = {
            author: userId,
            text: text,
            likes: [],
            replies: []
        };

        post.comments.push(newComment);
        await post.save();

        if (userId !== post.author) await notifyOne(userId, post.author, 'comment', post);

        return res.status(201).json({ message: 'Comment added successfully!' });
    } catch (error) {
        return res.status(500).json({ error: 'Error occurred while adding the comment!' });
    }
}

const deleteComment = async (req, res) => {
    try {
        const { id, type } = req.user;
        const { postId, commentId } = req.body;

        const post = await Post.findById(postId);

        if (!post) {
            return res.status(404).json({ error: 'Post not found!' });
        }

        const comment = post.comments.find(c => c._id.toString() === commentId);

        if (!comment) {
            return res.status(404).json({ error: 'Comment not found!' });
        }

        if (type !== 'admin' && comment.author.toString() !== id) {
            return res.status(403).json({ error: 'Not allowed!' });
        }

        post.comments = post.comments.filter(c => c._id.toString() !== commentId);

        await post.save();

        return res.status(200).json({ message: 'Comment deleted successfully!' });
    } catch (error) {
        return res.status(500).json({ error: 'Internal server error!' });
    }
}


const editComment = async (req, res) => {
    try {
        const { id, type } = req.user;
        const { postId, commentId, newText } = req.body;

        if (!newText || newText.trim() === '') {
            return res.status(400).json({ error: 'Comment content cannot be empty!' });
        }

        const post = await Post.findById(postId);

        if (!post) {
            return res.status(404).json({ error: 'Post not found!' });
        }

        const comment = post.comments.find(c => c._id.toString() === commentId);

        if (!comment) {
            return res.status(404).json({ error: 'Comment not found!' });
        }

        if (type !== 'admin' && comment.author.toString() !== id) {
            return res.status(403).json({ error: 'Not allowed!' });
        }

        comment.text = newText.trim();

        await post.save();

        return res.status(200).json({ message: 'Comment updated successfully!', updatedComment: comment });
    } catch (error) {
        return res.status(500).json({ error: 'Internal server error!' });
    }
}



const replyComment = async (req, res) => {
    try {
        const userId = req.user.id;
        const { postId, commentId, text } = req.body;
        if (!text || !commentId) return res.status(400).json({ error: 'Reply cannot be empty!' });

        const post = await Post.findById(postId);
        if (!post) return res.status(404).json({ error: 'Post not found' });

        const comment = post.comments.id(commentId);
        if (!comment) return res.status(404).json({ error: 'Comment not found!' });

        const newReply = {
            author: userId,
            text: text,
            likes: []
        };

        comment.replies.push(newReply);

        await post.save();

        return res.status(201).json({ message: 'Reply added successfully!' });
    } catch (error) {
        return res.status(500).json({ error: 'Error occured while replying the comment!' })
    }
}



const likeComment = async (req, res) => {
    try {
        const userId = req.user.id;
        const { postId, commentId } = req.body;
        if (!postId || !commentId) return res.status(400).json({ error: 'Something went wrong!' });

        const post = await Post.findById(postId);
        if (!post) return res.status(404).json({ error: 'Post not found!' });

        const comment = post.comments.id(commentId);
        if (!comment) return res.status(404).json({ error: 'Comment not found!' });

        if (comment.likes.includes(userId)) {
            comment.likes = comment.likes.filter((c) => c.toString() !== userId);
        }
        else {
            comment.likes.push(userId);
        }

        await post.save();

        return res.status(200).json({ message: 'Comment liked/unliked successfully!' });
    } catch (error) {
        return res.status(500).json({ error: "Error occured while liking the comment!" });
    }
}



const likeReply = async (req, res) => {
    try {
        const userId = req.user.id;
        const { postId, commentId, replyId } = req.body;
        if (!postId || !commentId || !replyId) return res.status(400).json({ error: 'Something went wrong!' });

        const post = await Post.findById(postId);
        if (!post) return res.status(404).json({ error: 'Post not found!' });

        const comment = post.comments.id(commentId);
        if (!comment) return res.status(404).json({ error: 'Comment not found!' });

        const reply = comment.replies.id(replyId);
        if (!reply) return res.status(404).json({ error: 'Reply not found!' });

        if (reply.likes.includes(userId)) {
            reply.likes = reply.likes.filter((r) => r.toString() !== userId);
        }
        else {
            reply.likes.push(userId);
        }

        await post.save();

        return res.status(200).json({ message: 'Reply liked/unliked successfully!' });

    } catch (error) {
        return res.status(500).json({ error: "Error occured while liking the reply!" });
    }
}


const getMonthlyPostCounts = async (req, res) => {
    try {
        const year = req.query.year || new Date().getFullYear();

        const postCounts = await Post.aggregate([
            {
                $match: {
                    createdAt: {
                        $gte: new Date(`${year}-01-01`),
                        $lte: new Date(`${year}-12-31`),
                    },
                },
            },
            {
                $group: {
                    _id: { $month: '$createdAt' },
                    count: { $sum: 1 },
                },
            },
            {
                $sort: { '_id': 1 },
            },
        ]);

        const result = Array(12).fill(0);
        postCounts.forEach(({ _id, count }) => {
            result[_id - 1] = count;
        });

        return res.status(200).json({ year, postCounts: result });
    } catch (error) {
        return res.status(500).json({ error: 'Failed to fetch post counts!' });
    }
};



module.exports = {
    uploadPost,
    editPost,
    deletePost,
    changePostStatus,
    getFeedPosts,
    getAllPosts,
    getUserPosts,
    getMyPosts,
    getPendingPosts,
    getNotPending,
    getPost,
    likePost,
    addComment,
    deleteComment,
    editComment,
    replyComment,
    likeComment,
    likeReply,
    getMonthlyPostCounts
}