import React, { useEffect, useState } from "react";
import NotificationItem from "../../components/NotificationItem/NotificationItem";
import LoadingAnimation from "../../components/LoadingAnimation/LoadingAnimation";
import ViewMore from "../../components/ViewMore/ViewMore";
import styles from "./notifications.module.css";
import { fetchData } from "../../services";
import Cookies from "js-cookie";

const Notifications = () => {
    const [isLoading, setIsLoading] = useState(true);
    const [isViewMoreLoad, setIsViewMoreLoad] = useState(false);
    const [notifications, setNotifications] = useState([]);
    const [userCount, setUserCount] = useState(6);
    const [totalNotification, setTotalNotification] = useState(0);

    const messages = {
        comment: "commented on your post",
        like: "liked your post",
        post: "shared a new post",
    };

    const [token,setToken]=useState(Cookies.get("token"))

    const getAllNotifications = async () => {
        const resData = await fetchData(
            "api/notifications/getUserNotifications?count=6",
            "GET",
            "",
            token
        );

        if (resData?.notifications) {
            setTotalNotification(resData.count);
            setNotifications(resData.notifications);
        }
        setIsLoading(false);
    };

    const viewMore = async () => {
        setIsViewMoreLoad(true);

        const resData = await fetchData(
            `api/notifications/getUserNotifications?count=6&start=${userCount}`,
            "GET",
            "",
            token
        );

        if (resData?.notifications) {
            setNotifications((prev) => [...prev, ...resData.notifications]);
            setUserCount((prev) => prev + 6);
        }
        setIsViewMoreLoad(false);
    };

    const updateNotificationStatus = async (notificationId) => {
        await fetchData(
            "api/notifications/changeNotificationStatus",
            "PATCH",
            { notificationId },
            token
        );

        setNotifications((prev) =>
            prev.map((notification) =>
                notification._id === notificationId
                    ? { ...notification, isRead: true }
                    : notification
            )
        );
    };

    useEffect(() => {
        getAllNotifications();
    }, []);

    const generateMessage = (notification) =>
        messages[notification.type] || undefined;

    return (
        <div className={styles.not_container}>
            <div className={styles.not_header}>
                <h1>Notifications</h1>
            </div>
            <div className={styles.not_items}>
                {isLoading ? (
                    Array(6)
                        .fill()
                        .map((_, index) => <LoadingAnimation key={index} />)
                ) : notifications.length === 0 ? (
                    <p className={styles.no_notifications}>No notifications</p>
                ) : (
                    notifications.map((notification) => (
                        <NotificationItem
                            key={notification?._id}
                            user={`${notification.from?.name} ${notification?.from?.surname}`}
                            title={generateMessage(notification)}
                            profilePicture={notification?.from?.profileImg}
                            post={notification?.post}
                            read={notification?.isRead}
                            id={notification?._id}
                            updateNotificationStatus={updateNotificationStatus}
                        />
                    ))
                )}
            </div>
            {totalNotification > notifications.length && (
                <ViewMore
                    isViewMoreLoad={isViewMoreLoad}
                    onClick={viewMore}
                />
            )}
        </div>
    );
};

export default Notifications;
