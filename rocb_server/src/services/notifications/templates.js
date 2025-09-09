const notifyAllTemplate = (fullName, postTitle, postUrl) => `
<!DOCTYPE html>
<html>
<head>
    <style>
        body {
            font-family: Arial, sans-serif;
            margin: 0;
            padding: 0;
            background-color: #f4f4f9;
        }
        .container {
            max-width: 600px;
            margin: 20px auto;
            padding: 20px;
            background: #ffffff;
            border-radius: 8px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        .header {
            text-align: center;
            color: #5C6BC0;
            font-size: 24px;
        }
        .content {
            margin-top: 20px;
            color: #333333;
            line-height: 1.6;
        }
        .btn {
            display: inline-block;
            margin-top: 20px;
            padding: 10px 20px;
            background-color: #5C6BC0;
            color: white;
            text-decoration: none;
            border-radius: 5px;
        }
        .footer {
            margin-top: 30px;
            text-align: center;
            font-size: 12px;
            color: #999999;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">New Post Alert</div>
        <div class="content">
            <p><strong>${fullName}</strong> has shared a new post titled <strong>"${postTitle}"</strong>.</p>
            <p>Click the button below to view the post:</p>
            <a style="color: #fff;" href="${postUrl}" class="btn">View Post</a>
        </div>
        <div class="footer">Thank you for staying connected!</div>
    </div>
</body>
</html>
`;


const notifyOneTemplate = (fullName, action, postTitle, postUrl) => `
<!DOCTYPE html>
<html>
<head>
    <style>
        body {
            font-family: Arial, sans-serif;
            margin: 0;
            padding: 0;
            background-color: #f4f4f9;
        }
        .container {
            max-width: 600px;
            margin: 20px auto;
            padding: 20px;
            background: #ffffff;
            border-radius: 8px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        .header {
            text-align: center;
            color: #A5B9B7;
            font-size: 24px;
        }
        .content {
            margin-top: 20px;
            color: #333333;
            line-height: 1.6;
        }
        .btn {
            display: inline-block;
            margin-top: 20px;
            padding: 10px 20px;
            background-color: #A5B9B7;
            color: white;
            text-decoration: none;
            border-radius: 5px;
        }
        .footer {
            margin-top: 30px;
            text-align: center;
            font-size: 12px;
            color: #999999;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">${action === 'comment' ? 'New Comment' : 'Post Liked'}</div>
        <div class="content">
            <p><strong>${fullName}</strong> ${action === 'comment' ? 'added a comment' : 'liked'} your post titled <strong>"${postTitle}"</strong>.</p>
            <p>Click the button below to view your post:</p>
            <a style="color: #fff;" href="${postUrl}" class="btn">View Post</a>
        </div>
        <div class="footer">Thanks for being part of our community!</div>
    </div>
</body>
</html>
`;


const notifyAdminTemplate = (fullName, adminDashboardUrl, title) => `
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    body {
                        font-family: Arial, sans-serif;
                        margin: 0;
                        padding: 0;
                        background-color: #f4f4f9;
                    }
                    .container {
                        max-width: 600px;
                        margin: 20px auto;
                        padding: 20px;
                        background: #ffffff;
                        border-radius: 8px;
                        box-shadow: 0 2px 4px rgba(0,0,0,0.1);
                    }
                    .header {
                        text-align: center;
                        color: #FF5722;
                        font-size: 24px;
                    }
                    .content {
                        margin-top: 20px;
                        color: #333333;
                        line-height: 1.6;
                    }
                    .btn {
                        display: inline-block;
                        margin-top: 20px;
                        padding: 10px 20px;
                        background-color: #FF5722;
                        color: white;
                        text-decoration: none;
                        border-radius: 5px;
                    }
                    .footer {
                        margin-top: 30px;
                        text-align: center;
                        font-size: 12px;
                        color: #999999;
                    }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">New Post Approval Required</div>
                    <div class="content">
                        <p><strong>${fullName}</strong> has shared a new post titled <strong>"${title}"</strong>, which is currently in a pending state.</p>
                        <p>Click the button below to review and change its status:</p>
                        <a style="color: #fff;" href="${adminDashboardUrl}" class="btn">Go to Admin Dashboard</a>
                    </div>
                    <div class="footer">Thank you for managing our platform!</div>
                </div>
            </body>
            </html>
`;


module.exports = { notifyAllTemplate, notifyOneTemplate, notifyAdminTemplate }