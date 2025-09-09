import React from 'react';
import styles from './userinfo.module.css';
import { FaCircleChevronRight } from "react-icons/fa6";
import { Link, useLocation } from 'react-router-dom';

const UserInfo = ({ author_img, author_name, author_roles, createdAt, title, postId, author_id }) => {
    const location = useLocation();
    return (

        <>
            <div className={styles.post_user_info}>
                <Link to={`/profile/user/${author_id}`} className={styles.info}>
                    <div className={styles.post_user_img}>
                        <img
                            src={
                                author_img
                                    ? `${import.meta.env.VITE_BASE_URL}${author_img}`
                                    : "/images/default.webp"
                            }
                            alt="profile_image"
                        />
                    </div>
                    <div className={styles.post_author_info}>
                        <h4>{author_name}</h4>
                        <div className={styles.post_author_profession}>
                            <h6>{author_roles || "No Profession"} </h6>
                            <span>| {createdAt}</span>
                        </div>
                    </div>
                </Link>
                {(location.pathname === '/' || location.pathname === "/profile/my-profile" || location.pathname.startsWith("/profile/user/")) && (
                    <Link to={`/post/detail/${postId}`}>
                        <FaCircleChevronRight className={styles.right} />
                    </Link>
                )}
            </div>
            <hr />
            <div style={{ whiteSpace: "pre-wrap" }} className={styles.post_description}>
                <p>{title}</p>
            </div>
        </>
    );
};

export default UserInfo;
