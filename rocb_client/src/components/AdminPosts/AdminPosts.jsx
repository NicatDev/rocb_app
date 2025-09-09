import styles from './adminPosts.module.css'
import {Link} from 'react-router-dom'
import { formatDistanceToNow } from "date-fns";

const AdminPosts = ({post, index, setStatusActive, setStatusReject}) => {
    const formatRelativeTime = (utcDate) => {
        try {
          const parsedDate = new Date(utcDate);
          const relativeTime = formatDistanceToNow(parsedDate, { addSuffix: true });
          return relativeTime.replace(/^about\s/, '');
        } catch (error) {
          console.error("Invalid date:", utcDate);
          return "Recently added";
        }
    };

    return (
        <div className={styles.post}>
            <Link to={`/admin/post/detail/${post._id}`} className={styles.post_item}>
                <p>{index}</p>
                <div className={styles.item_img}>
                    <img src={
                              post?.author?.profileImg
                                ? `${import.meta.env.VITE_BASE_URL}${post?.author?.profileImg}`
                                : "/images/default.webp"
                            } 
                        alt="Profile Photo" 
                    />
                </div>
                <div className={styles.user_details}>
                    <p>{formatRelativeTime(post?.createdAt)}</p>
                    <p>{post?.author?.name + ' ' + post?.author?.surname}</p>
                </div>
                <p className={styles.post_desc}>{post?.title}</p>
            </Link>
            {post.status === "pending" ? (
                <div className={styles.post_action}>
                    <div onClick={()=> setStatusActive(post?._id)}>
                        <img src="/images/green_check.svg" alt="Approve Button" />
                    </div>
                    <div onClick={()=> setStatusReject(post?._id)}>
                        <img src="/images/red_x.svg" alt="Decline Button" />
                    </div>
                </div>
            ) : (
                <div className={`${styles.post_status} ${styles[post.status]}`}>
                    <p>{post.status.charAt(0).toUpperCase() + post.status.slice(1)}</p>
                </div> 
            )}
        </div>
    )
}

export default AdminPosts