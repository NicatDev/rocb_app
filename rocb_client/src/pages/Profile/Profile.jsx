import Cookies from "js-cookie";
import styles from './profile.module.css';
import { useContext, useEffect, useRef, useState } from 'react';
import { fetchData } from '../../services';
import { toast } from "react-toastify";
import { Context } from "../../context/Context";
import ViewMore from "../../components/ViewMore/ViewMore";
import PostItem from "../../components/PostItem/PostItem";
import LoadingAnimation from "../../components/LoadingAnimation/LoadingAnimation";

const Profile = () => {
    const [token, setToken] = useState(Cookies.get("token"))
    const [userData, setUserData] = useState({});
    const [textareaValue, setTextareaValue] = useState("")
    const [isEdit, setIsEdit] = useState({ img: false, textarea: false });
    const textareaRef = useRef(null);
    const fileRef = useRef(null);
    const [selectedPhoto, setSelectedPhoto] = useState({});
    const { user, setUser } = useContext(Context);
    const [posts, setPosts] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isViewMoreLoad, setIsViewMoreLoad] = useState(false);
    const [userCount, setUserCount] = useState(6);
    const [totalPosts, setTotalPosts] = useState(0);

    async function getMe() {
        const resData = await fetchData("api/users/me", "GET", "", token);

        if (!resData.error) {
            setUserData(resData.user);
            setTextareaValue(resData?.user?.about)

        } else {
            toast.error(resData.error);
        }
    }
    async function updateAbout() {
        const resData = await fetchData("api/users/updateAbout", "PATCH", { about: textareaValue }, token);

        if (!resData.error) {
            toast.success(resData.message);
            setIsEdit({ textarea: false, img: false });
        } else {
            toast.error(resData.error);
        }
    }




    function cancelBtn() {
        setIsEdit({ textarea: false, img: false });
        setTextareaValue(userData?.about);
    }

    function triggerDoc() {
        fileRef.current.click();
    }
    function handlePhoto(e) {
        const file = e.target.files[0];
        setSelectedPhoto(file)
        setIsEdit({ textarea: false, img: true });


    }


    async function updatePhoto() {
        const formData = new FormData();

        formData.append("image", selectedPhoto);

        const resData = await fetchData("api/users/uploadProfilePhoto", "POST", formData, token, false);
        if (!resData.error) {
            setUserData(prev => ({ ...prev, profileImg: resData.profileImg }));
            setUser(prev => ({ ...prev, profileImg: resData.profileImg }));
            toast.success(resData.message);
            setIsEdit({ textarea: false, img: false });

        } else {
            toast.error(resData.error);
        }
    }

    function okBtn() {
        if (isEdit.textarea === true) {
            updateAbout();
        } else if (isEdit.img) {
            updatePhoto()
        } else {
            updateAbout();
            updatePhoto()
        }

    }
    async function getMyPosts() {
        const resData = await fetchData("api/posts/getMyPosts?count=6", "GET", "", token);

        if (!resData.error) {
            setPosts(resData?.posts);
            setTotalPosts(resData?.count);
            setIsLoading(false);
        } else {
            toast.error(resData.error);
        }
    }

    const viewMore = async () => {
        setIsViewMoreLoad(true);

        const resData = await fetchData(
            `api/posts/getMyPosts?count=4&start=${userCount}`,
            "GET",
            "",
            token
        );

        if (resData?.posts) {
            setPosts((prev) => [...prev, ...resData.posts]);
            setUserCount((prev) => prev + 4);
        }
        setIsViewMoreLoad(false);
    };

    useEffect(() => {
        getMe();
        getMyPosts()
    }, []);

    return (
        <div className={styles.profile_page} >
            <div className={styles.profile_container}>
                {(isEdit.img || isEdit.textarea) && <div className={styles.change_buttons}><button onClick={okBtn}>Ok</button> <button onClick={cancelBtn}>Cancel</button></div>}
                <div className={styles.profile_section}>
                    <div className={styles.profile_image_container}>
                        <img className={styles.profile_image} src={userData?.profileImg ? `${import.meta.env.VITE_BASE_URL}${userData?.profileImg}` : "/images/default.webp"
                        } alt="profile_photo" />
                        <img className={styles.edit_image_icon} onClick={triggerDoc} src="/images/edit_image_icon.svg" alt="camera_icon" />
                        <input onChange={handlePhoto} accept="image/*" ref={fileRef} type="file" style={{ display: "none" }} />
                    </div>
                    <div className={styles.profile_name}>
                        <h3>{`${userData?.name ?? "*****"} ${userData?.surname ?? "*****"}`}</h3>
                        <p>{`${userData?.roles ?? "***"} in ${userData?.rtc ?? "***"}`}</p>
                    </div>
                </div>
                <div className={styles.about_section}>
                    <div className={styles.about_top}><p>About</p> <div onClick={() => { setIsEdit({ textarea: true }); textareaRef.current?.focus(); }} className={styles.profile_edit_icon}><img src="/images/profile_edit_icon.svg" alt="profile_edit_icon" /></div></div>
                    <textarea ref={textareaRef} onChange={(e) => setTextareaValue(e.target.value)} readOnly={!isEdit.textarea} value={textareaValue} name="about" ></textarea>
                </div>
            </div>
            <div className={styles.previoust_posts}>
                <p className={styles.previous_post_text}>Previous Posts</p>
                {isLoading ? (
                    Array(6)
                        .fill()
                        .map((_, index) => <LoadingAnimation key={index} />)
                ) : posts.length === 0 ? (
                    <p>No posts available</p>
                ) : (
                    posts.map((post) => (
                        <PostItem
                            key={post?._id}
                            postId={post?._id}
                            author_img={post?.author?.profileImg}
                            author_name={post?.author?.name}
                            author_roles={post?.author?.roles}
                            title={post?.title}
                            images={post?.images}
                            video={post?.video}
                            docs={post?.docs}
                            likes={post?.likes}
                            comments={post?.comments}
                            createdAt={post?.createdAt}
                            userId={user?._id}
                            userName={user?.name}
                        />
                    ))
                )}
            </div>
            {totalPosts > posts.length && (
                <ViewMore isViewMoreLoad={isViewMoreLoad} onClick={viewMore} />
            )}

        </div>
    )
}

export default Profile