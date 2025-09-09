import { Link, useParams } from "react-router-dom"
import PostItemSlider from "../../components/PostItemSlider/PostItemSlider"
import styles from "./postdetail.module.css"
import { fetchData } from "../../services"
import Cookies from "js-cookie"
import { useState, useEffect, useRef } from "react"
import UserInfo from "../../components/UserInfo/UserInfo"
import { formatDistanceToNow } from "date-fns"
import LikeButton from "../../components/LikeButton/LikeButton"
import { GoComment, GoShareAndroid } from "react-icons/go"
import { BiSend } from "react-icons/bi"
import ViewMore from "../../components/ViewMore/ViewMore"
import { toast } from "react-toastify"

function AdminCheckDetail() {
  const { postId } = useParams()
  const [token, setToken] = useState(Cookies.get("token"))
  const [postDetail, setPostDetail] = useState(null)
  const [comment, setComment] = useState("")
  const [showComments, setShowComments] = useState(false)
  const [postComments, setPostComments] = useState([])
  const [visibleComments, setVisibleComments] = useState([])
  const [isViewMoreLoading, setIsViewMoreLoading] = useState(false)
  const [commentsPage, setCommentsPage] = useState(1)
  const commentsPerPage = 6
  const commentInputRef = useRef(null)
  const [user, setUser] = useState()
  const [isLiked, setIsLiked] = useState(false)
  const [likeCount, setLikeCount] = useState(0)

  async function setStatusActive(id) {
    const resData = await fetchData("api/posts/changeStatus", "PATCH", { "postId": id, "status": "active" }, token)
    
    if (!resData?.error) {
      toast.success(resData?.message)
      window.location.reload()
    } else {
      toast.error(resData?.error)
    }
  }

  async function setStatusReject(id) {
    const resData = await fetchData("api/posts/changeStatus", "PATCH", { "postId": id, "status": "rejected" }, token)
    
    if (!resData?.error) {
      toast.success(resData?.message)
      window.location.reload()
    } else {
      toast.error(resData?.error)
    }
  }

  const formatRelativeTime = (utcDate) => {
    try {
      const parsedDate = new Date(utcDate)
      const relativeTime = formatDistanceToNow(parsedDate, { addSuffix: true })
      return relativeTime.replace(/^about\s/, '')
    } catch (error) {
      console.error("Invalid date:", utcDate)
      return "Recently added"
    }
  }

  const getUser = async () => {
    const resData = await fetchData(
      "api/users/me",
      "GET",
      "",
      token
    )

    if (resData) {
      setUser(resData?.user)
    }
  }

  const getPostDetail = async () => {
    const resData = await fetchData(
      `api/posts/getPost/${postId}`,
      "GET",
      "",
      token
    )

    if (resData?.post) {
      setLikeCount(resData?.post?.likes?.length)
      setPostDetail(resData?.post)
      setPostComments(resData?.post?.comments || [])
      setVisibleComments((resData?.post?.comments || []).slice(0, commentsPerPage))
    }
  }

  const handleLikeToggle = async () => {
    const response = await fetchData("api/posts/likePost", "PATCH", { postId }, token)

    if (!response.error) {
      const newIsLiked = !isLiked
      setIsLiked(newIsLiked)
      setLikeCount(newIsLiked ? likeCount + 1 : likeCount - 1)

      const likesData = JSON.parse(localStorage.getItem("likesData")) || {}
      likesData[postId] = newIsLiked
      localStorage.setItem("likesData", JSON.stringify(likesData))
    }
  }

  useEffect(() => {
    const likesData = JSON.parse(localStorage.getItem("likesData")) || {}
    if (likesData[postId] !== undefined) {
      setIsLiked(likesData[postId])
    }
  }, [postId])


  useEffect(() => {
    getPostDetail()
    getUser()
  }, [])

  useEffect(() => {
    if (postDetail?.likes?.includes(user?._id)) {
      setIsLiked(true)
    }
  }, [user])

  const handleInputChange = (e) => {
    setComment(e.target.value)
  }

  const handleShareClick = () => {
    const postUrl = `${window.location.origin}/post/detail/${postId}`
    navigator.clipboard
      .writeText(postUrl)
      .then(() => {
        toast.success("Post URL copied to clipboard!")
      })
      .catch(() => {
        toast.error("Failed to copy URL. Please try again.")
      })
  }

  const handleCommentClick = () => {
    setShowComments(!showComments)
    setTimeout(() => commentInputRef.current?.focus(), 0)
  }

  const addComment = async () => {
    if (!comment.trim()) {
      toast.warning("Comment is empty. Please write something.")
      return
    }

    const resData = await fetchData(
      "api/posts/addComment",
      "POST",
      { postId, text: comment },
      token
    )

    if (resData?.message) {
      const newComment = {
        postId,
        text: comment,
        author: { name: user?.name, profileImg: user?.profileImg },
        createdAt: new Date().toISOString(),
      }

      setPostComments((prev) => [...prev, newComment])
      setVisibleComments((prev) => [...prev, newComment])
      setComment("")
    } else {
      toast.error("Failed to add comment")
    }
  }

  const handleViewMore = () => {
    if (isViewMoreLoading) return

    setIsViewMoreLoading(true)

    setTimeout(() => {
      const nextPage = commentsPage + 1
      const newVisibleComments = postComments.slice(
        0,
        nextPage * commentsPerPage
      )

      setVisibleComments(newVisibleComments)
      setCommentsPage(nextPage)
      setIsViewMoreLoading(false)
    }, 1000)
  }

  const hasMoreComments = visibleComments.length < postComments.length

  return (
    <div className={styles.post_detail_container}>
      {postDetail ? (
        postDetail.status === 'pending' ? (
          <div className={styles.admin_buttons}>
            <div className={styles.accept} onClick={() => setStatusActive(postId)}>Accept</div>
            <div className={styles.decline} onClick={() => setStatusReject(postId)}>Decline</div>
          </div>
        ) : (
          postDetail.status === 'rejected' ? (
            <div className={`${styles.decline} ${styles.previous_decline}`}>Decline</div>
          ) : (
            <div className={`${styles.accept} ${styles.previous_accept}`}>Accept</div>
          )
        )
      ) : (
        ""
      )}
      <div className={styles.post_details}>
          {
            (postDetail?.video === null && postDetail?.docs.length == 0 && postDetail?.images.length == 0) ? (
              ''
            ) : (
              <div className={styles.slider}>
                <PostItemSlider video={postDetail?.video} docs={postDetail?.docs} images={postDetail?.images} />
              </div>
            )
          }
        <div className={styles.post_details_right}>
          <div className={styles.post_detail_info}>
            {postDetail ? (
              <UserInfo
                author_img={postDetail?.author?.profileImg}
                author_name={postDetail?.author?.name}
                author_roles={postDetail?.author?.roles}
                createdAt={formatRelativeTime(postDetail?.createdAt)}
                title={postDetail?.title}
                author_id={postDetail?.author?._id}
              />
            ) : (
              <p>Loading...</p>
            )}
          </div>
          <div className={styles.actions}>
            {postDetail && (
              <>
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
                  <div className={styles.post_action_share} onClick={handleShareClick}>
                    <GoShareAndroid className={styles.icon} />
                    <span className={styles.span}>Share</span>
                  </div>
                </div>
                <div className={styles.post_write_comment}>
                  <div className={styles.post_user_img}>
                    <img
                      src={
                        user?.profileImg
                          ? `${import.meta.env.VITE_BASE_URL}${user?.profileImg}`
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
                              e.preventDefault()
                              addComment()
                            }
                          }}
                          onInput={(e) => {
                            e.target.style.height = "45px"
                            e.target.style.height = `${e.target.scrollHeight}px`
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
                        {/* {user?._id === comment?.author?._id && (
                          <MdDelete
                            className={styles.delete_icon}
                            onClick={() => deleteComment(postDetail?._id, comment?._id)}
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
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default AdminCheckDetail
