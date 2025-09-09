import React, { useState } from 'react';
import styles from './viewmore.module.css';

const ViewMore = ({onClick ,isViewMoreLoad}) => {
    return (
        <div className={styles.view_more}>
            {isViewMoreLoad ? (
                <div style={{pointerEvents:"none"}} className={styles.loading_circle}></div>
            ) : (
                <span  onClick={onClick}>+ View More</span>
            )}
        </div>
    );
};

export default ViewMore;
