import { Link } from 'react-router-dom';
import styles from './notification.module.css';

const NotificationItem = ({ 
    user, 
    title, 
    profilePicture, 
    read, 
    id, 
    post, 
    updateNotificationStatus 
}) => {
    const messages = {
        comment: "commented on your post",
        like: "liked your post",
        post: "shared a new post",
    };

    const handleNotificationClick = () => {
        if (!read) {
            updateNotificationStatus(id);
        }
    };

    return (
        <Link to={`/post/detail/${post?._id}`} onClick={handleNotificationClick}>
            <div className={`${styles.notification_item} ${read ? styles.read : styles.new}`}>
                <div className={styles.not_left_section}>
                    <div className={styles.profilePic_div}>
                        <img 
                            src={profilePicture ? `${import.meta.env.VITE_BASE_URL}${profilePicture}` : "/images/default.webp"} 
                            alt="profile_image" 
                        />
                    </div>
                    <div className={styles.user_content}>
                        <div className={styles.message}>
                            <strong className={styles.user}>{user}</strong> {title}
                            {(title === messages.like || title === messages.post) && (
                                <div className={styles.des_div}>
                                    <div className={styles.borderedTitle}>
                                        {post?.title}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </Link>
    );
};

export default NotificationItem;
