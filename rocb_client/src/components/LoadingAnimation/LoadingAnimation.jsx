import React from 'react';
import styles from './loadinganimation.module.css';

const LoadingAnimation = () => {
    return (
        <div className={styles.skeleton_item}>
            <div className={styles.skeleton_left}>
                <div className={styles.skeleton_profilePic}></div>
                <div className={styles.skeleton_text}>
                    <div className={styles.skeleton_line}></div>
                    <div className={styles.skeleton_line}></div>
                </div>
            </div>
        </div>
    );
};

export default LoadingAnimation;
