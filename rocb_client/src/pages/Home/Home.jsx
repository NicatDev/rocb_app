import PostItem from '../../components/PostItem/PostItem';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import styles from './home.module.css';
import { fetchData } from '../../services';
import Cookies from "js-cookie";
import ViewMore from "../../components/ViewMore/ViewMore";
import LoadingAnimation from '../../components/LoadingAnimation/LoadingAnimation';
import { IoCameraOutline, IoVideocamOutline, IoDocumentText } from "react-icons/io5";

const Home = () => {
  const [token,setToken]=useState(Cookies.get("token"))
  const [posts, setPosts] = useState([]);
  const [user, setUser] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isViewMoreLoad, setIsViewMoreLoad] = useState(false);
  const [userCount, setUserCount] = useState(6);
  const [totalPosts, setTotalPosts] = useState(0);

  const getAllPosts = async () => {
    const resData = await fetchData(
      `api/posts/getFeedPosts?count=6`,
      "GET",
      "",
      token
    );

    if (resData?.posts) {
      setPosts(resData.posts);
      setTotalPosts(resData?.count);
    }
    setIsLoading(false);
  };

  const viewMore = async () => {
    setIsViewMoreLoad(true);

    const resData = await fetchData(
      `api/posts/getFeedPosts?count=6&start=${userCount}`,
      "GET",
      "",
      token
    );

    if (resData?.posts) {
      setPosts((prev) => [...prev, ...resData.posts]);
      setUserCount((prev) => prev + 6);
    }
    setIsViewMoreLoad(false);
  };


  const getUser = async () => {
    const resData = await fetchData(
      "api/users/me",
      "GET",
      "",
      token
    );

    if (resData) {
      setUser(resData?.user);
    }
  };

  useEffect(() => {
    getAllPosts();
    getUser();
  }, []);

  return (
    <div className={styles.home_page}>
      <Link to='/add-post'>
        <div className={styles.home_create_post}>
          <div className={styles.home_create_post_text}>
            <h3>Create post ...</h3>
          </div>
          <hr />
          <div className={styles.home_create_post_icons}>
            <div className={styles.home_create_post_icon}>
              <IoCameraOutline />
              <span>Photo</span>
            </div>
            <div className={styles.home_create_post_icon}>
              <IoVideocamOutline />
              <span>Video</span>
            </div>
            <div className={styles.home_create_post_icon}>
              <IoDocumentText />
              <span>DOCX / PDF</span>
            </div>
          </div>
        </div>
      </Link>
      <hr style={{ borderColor: '#fff' }} />
      <div className={styles.post_items_container}>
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
              author_id={post?.author?._id}
              author_img={post?.author?.profileImg}
              author_name={post?.author?.name}
              author_roles={post?.author?.roles}
              title={post?.title}
              images={post?.images}
              video={post?.video}
              docs={post?.docs}
              likes={post?.likes}
              comments={post?.comments}
              commentId={post?.comments.map((comment) => comment._id)}
              createdAt={post?.createdAt}
              userId={user?._id}
              userName={user?.name}
              userProfileImage={user?.profileImg}
            />
          ))
        )}
      </div>
      {totalPosts > posts.length && (
        <ViewMore isViewMoreLoad={isViewMoreLoad} onClick={viewMore} />
      )}
    </div>
  );
};

export default Home;
