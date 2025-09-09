import React, { useState, useRef, useEffect } from "react";
import { formatDistanceToNow } from "date-fns";
import styles from "./postitem.module.css";
import LikeButton from "../../components/LikeButton/LikeButton";
import { fetchData } from "../../services";
import Cookies from "js-cookie";
import { GoComment, GoShareAndroid } from "react-icons/go";
import { BiSend } from "react-icons/bi";
import { toast } from "react-toastify";
import PostItemSlider from '../PostItemSlider/PostItemSlider'
import ViewMore from "../ViewMore/ViewMore";
import { Link, useNavigate } from "react-router-dom";
import UserInfo from "../UserInfo/UserInfo";
import { MdDelete } from "react-icons/md";

const PostItem = ({
  postId,
  author_img,
  author_name,
  author_roles,
  title,
  images,
  video,
  docs,
  likes = [],
  comments = [],
  createdAt,
  userId,
  userName,
  userProfileImage,
  author_id
}) => {
  const navigate = useNavigate();
  const [comment, setComment] = useState("");
  const [showComments, setShowComments] = useState(false);
  const [postComments, setPostComments] = useState(comments);
  const [visibleComments, setVisibleComments] = useState([]);
  const [isViewMoreLoading, setIsViewMoreLoading] = useState(false);
  const [commentsPage, setCommentsPage] = useState(1);
  const commentsPerPage = 6;
  const commentInputRef = useRef(null);
  const hasMoreComments = visibleComments.length < postComments.length;
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0)
  const [token, setToken] = useState(Cookies.get("token"))

  useEffect(() => {
    setVisibleComments(postComments.slice(0, commentsPerPage));
  }, [postComments]);

  const handleInputChange = (e) => {
    setComment(e.target.value);
  };

  const handleShareClick = () => {
    const postUrl = `${window.location.origin}/post/detail/${postId}`;
    navigator.clipboard
      .writeText(postUrl)
      .then(() => {
        toast.success("Post URL copied to clipboard!");
      })
      .catch(() => {
        toast.error("Failed to copy URL. Please try again.");
      });
  };


  const handleCommentClick = () => {
    setShowComments(!showComments);
    setTimeout(() => commentInputRef.current?.focus(), 0);
  };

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

  const addComment = async () => {
    if (!comment.trim()) {
      toast.warning("Comment is empty. Please write something.");
      return;
    }

    const resData = await fetchData(
      "api/posts/addComment",
      "POST",
      { postId, text: comment },
      token
    );

    if (resData?.message) {
      const newComment = {
        postId,
        text: comment,
        author: { name: userName, profileImg: userProfileImage },
        createdAt: new Date().toISOString(),
      };

      setPostComments((prev) => [...prev, newComment]);
      setVisibleComments((prev) => [...prev, newComment]);
      setComment("");
    } else {
      toast.error("Failed to add comment");
    }
  };

  const handleViewMore = () => {
    if (isViewMoreLoading) return;

    setIsViewMoreLoading(true);

    setTimeout(() => {
      const nextPage = commentsPage + 1;
      const newVisibleComments = postComments.slice(
        0,
        nextPage * commentsPerPage
      );

      setVisibleComments(newVisibleComments);
      setCommentsPage(nextPage);
      setIsViewMoreLoading(false);
    }, 1000);
  };

  const handleLikeToggle = async () => {
    const response = await fetchData("api/posts/likePost", "PATCH", { postId }, token);

    if (!response.error) {
      const newIsLiked = !isLiked;
      setIsLiked(newIsLiked);
      setLikeCount(newIsLiked ? likeCount + 1 : likeCount - 1);

      const likesData = JSON.parse(localStorage.getItem("likesData")) || {};
      likesData[postId] = newIsLiked;
      localStorage.setItem("likesData", JSON.stringify(likesData));
    }
  };

  const deleteComment = async (postId, commentId) => {
    const resData = await fetchData(
      "api/posts/deleteComment",
      "DELETE",
      { postId, commentId },
      token
    );

    if (!resData.error) {
      setVisibleComments((prev) =>
        prev.filter((comment) => comment?._id !== commentId)
      );
      toast.success("Comment deleted successfully");
    } else {
      toast.error("Failed to delete comment");
    }
  };

  useEffect(() => {
    const likesData = JSON.parse(localStorage.getItem("likesData")) || {};
    if (likesData[postId]) {
      setIsLiked(likesData[postId]);
    }
  }, [postId]);



  useEffect(() => {
    setLikeCount(likes.length)
    if (likes.includes(userId)) {
      setIsLiked(true)
    }
  }, [])


  return (
    <div className={styles.post_container}>
      <div className={styles.post_container_inside}>
        <UserInfo author_id={author_id} author_img={author_img} author_name={author_name} author_roles={author_roles} createdAt={formatRelativeTime(createdAt)} title={title} postId={postId} />
        <PostItemSlider images={images} video={video} docs={docs} />
        <div className={styles.post_social_action_bar}>
          <LikeButton isLiked={isLiked} handleLikeToggle={handleLikeToggle} likeCount={likeCount} />
          <div
            className={styles.post_action_comment}
            onClick={handleCommentClick}
          >
            <GoComment className={styles.icon} />
            <span className={styles.span}>{postComments?.length}</span>
            <span className={styles.span}>Comment</span>
          </div>
          <div
            className={styles.post_action_share}
            onClick={handleShareClick}
          >
            <GoShareAndroid className={styles.icon} />
            <span className={styles.span}>Share</span>
          </div>
        </div>
        <div className={styles.post_write_comment}>
          <div className={styles.post_user_img}>
            <img
              src={
                userProfileImage
                  ? `${import.meta.env.VITE_BASE_URL}${userProfileImage}`
                  : "/images/default.webp"
              }
              alt="profile_image"
            />
          </div>
          <div className={styles.post_comment_input}>
            <div className={styles.input_container}>
              <div className={styles.textarea_outter}>
                <textarea
                  ref={commentInputRef}
                  maxLength={300}
                  placeholder="Write a comment"
                  value={comment}
                  onChange={handleInputChange}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      addComment();
                    }
                  }}
                  onInput={(e) => {
                    e.target.style.height = "45px";
                    e.target.style.height = `${e.target.scrollHeight}px`;
                  }}
                  className={styles.comment_textarea}
                ></textarea>
              </div>
              {comment && (
                <BiSend className={styles.send_icon} onClick={addComment} />
              )}
            </div>
          </div>
        </div>
        {showComments && (
          <div className={styles.comments_section}>
            {visibleComments.map((comment, index) => (
              <div className={styles.with_delete} key={comment._id || index}>       
                <div className={styles.comment_item}>
                  <Link
                    to={`/profile/user/${comment?.author?._id}`}
                    className={styles.post_user_info}
                  >
                    <div className={styles.comment_user_img}>
                      <img
                        src={
                          comment?.author?.profileImg
                            ? `${import.meta.env.VITE_BASE_URL}${comment?.author?.profileImg}`
                            : "/images/default.webp"
                        }
                        alt="profile_image"
                      />
                    </div>
                    <div className={styles.post_author_info}>
                      <h4>{comment?.author?.name}</h4>
                      <div className={styles.post_author_profession}>
                        <span>
                          {comment?.createdAt
                            ? formatRelativeTime(comment?.createdAt)
                            : "Recently added"}
                        </span>
                      </div>
                    </div>
                  </Link>
                  <div className={styles.comment_text}>
                    <p>{comment?.text}</p>
                  </div>
                </div>
                {/* {userId === comment?.author?._id && (
                  <MdDelete
                    className={styles.delete_icon}
                    onClick={() => deleteComment(postId, comment?._id)}
                  />
                )} */}
              </div>
            ))}
            {hasMoreComments && (
              <ViewMore
                onClick={handleViewMore}
                isViewMoreLoad={isViewMoreLoading}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default PostItem;