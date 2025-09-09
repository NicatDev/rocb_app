import Cookies from "js-cookie";
import styles from './profile.module.css';
import { useEffect, useState } from 'react';
import { fetchData } from '../../services';
import { useParams } from 'react-router-dom';
import ViewMore from '../../components/ViewMore/ViewMore';
import LoadingAnimation from '../../components/LoadingAnimation/LoadingAnimation';
import PostItem from '../../components/PostItem/PostItem';

const UserProfile = () => {
  const [token, setToken] = useState(Cookies.get("token"))
  const [userData, setUserData] = useState({});
  const { id } = useParams();
  const [posts, setPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isViewMoreLoad, setIsViewMoreLoad] = useState(false);
  const [userCount, setUserCount] = useState(6);
  const [totalPosts, setTotalPosts] = useState(0);

  async function getuser() {
    const resData = await fetchData(`api/users/getUser/${id}`, "GET", "", token);

    if (!resData.error) {
      setUserData(resData);
    } else {
      toast.error(resData.error);
    }
  }

  async function updateView() {
    const resData = await fetchData(`api/users/updateProfileView`, "PATCH", {userId:id}, token);
  }

  async function getUserPosts() {
    const resData = await fetchData(`api/posts/getUserPosts/${id}?count=6`, "GET", "", token);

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
      `api/posts/getUserPosts/${id}?count=4&start=${userCount}`,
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
    getuser();
    getUserPosts();
    updateView()
  }, [id]);
  return (
    <div className={styles.profile_page} >
      <div className={styles.profile_container}>
        <div className={styles.profile_section}>
          <div className={styles.profile_image_container}>
            <img className={styles.profile_image} src={userData?.profileImg ? `${import.meta.env.VITE_BASE_URL}${userData?.profileImg}` : "/images/default.webp"} alt="profile_photo" />
          </div>
          <div className={styles.profile_name}>
            <h3>{`${userData?.name ?? "*****"} ${userData?.surname ?? "*****"}`}</h3>
            <p>{`${userData?.roles ?? "***"} in ${userData?.rtc ?? "***"}`}</p>
          </div>
        </div>
        <div className={styles.about_section}>
          <div className={styles.about_top}><p>About</p></div>
          <textarea readOnly value={userData?.about} name="about" ></textarea>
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
              docs={post?.docs}
              video={post?.video}
              likes={post?.likes}
              comments={post?.comments}
              createdAt={post?.createdAt}
              userId={userData?._id}
              userName={userData?.name}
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

export default UserProfile