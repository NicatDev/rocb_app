import React from "react";
import styles from "./likebutton.module.css";

const LikeButton = ({isLiked, handleLikeToggle, likeCount }) => {
  return (
    <div
      className={styles.likeButton}
      onClick={handleLikeToggle}
    >
      {isLiked ? (
        <img src="/images/LikeSolid.svg" alt="likesolid" />
      ) : (
        <img src="/images/Like.svg" alt="like" />
      )}
      <span className={styles.span}>{likeCount}</span>
      <span className={styles.span}>Like</span>
    </div>
  );
};

export default LikeButton;
