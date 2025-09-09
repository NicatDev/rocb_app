const { Schema, model, models } = require('mongoose');


const replySchema = new Schema({
    author: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    text: {
        type: String,
        required: true
    },
    likes: [
        {
            type: Schema.Types.ObjectId,
            ref: 'User'
        }
    ],
    createdAt: {
        type: Date,
        default: Date.now()
    }
});

const commentSchema = new Schema({
    author: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    text: {
        type: String,
        required: true
    },
    likes: [
        {
            type: Schema.Types.ObjectId,
            ref: 'User'
        }
    ],
    replies: [replySchema],
    createdAt: {
        type: Date,
        default: Date.now
    }
});

const postSchema = new Schema({
    author: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    title: {
        type: String,
        required: true
    },
    description: {
        type: String
    },
    images: [
        {
            fileName: { type: String },
            size: { type: Number }, 
            url: { type: String }
        }
    ],
    docs: [
        {
            fileName: { type: String },
            size: { type: Number }, 
            url: { type: String }
        }
    ],
    video: {
        fileName: { type: String },
        size: { type: Number }, 
        url: { type: String }
    },
    status: {
        type: String,
        enum: ['pending', 'active', 'rejected'],
        default: 'pending'
    },
    likes: [
        {
            type: Schema.Types.ObjectId,
            ref: 'User'
        }
    ],
    comments: [commentSchema]
}, { timestamps: true });


postSchema.methods.toJSON = function () {
    const post = this.toObject();
    post.commentCount = post.comments.length;
    return post;
};


const Post = models.Post || model('Post', postSchema);

module.exports = Post