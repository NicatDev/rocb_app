import styles from './adminDashboard.module.css'
import BarChart from '../../components/Barchart/Barchart'
import AdminPosts from '../../components/AdminPosts/AdminPosts'
import ViewMore from '../../components/ViewMore/ViewMore'
import Cookies from "js-cookie"
import { Link } from 'react-router-dom'
import { fetchData } from "../../services"
import { useState, useEffect } from "react"
import { toast } from "react-toastify"

const AdminDashboard = () => {
  const [token, setToken]=useState(Cookies.get("token"))
  const [barchartData, setBarchartData] = useState([])
  const [pendingPosts, setPendingPosts] = useState([])
  const [previousPosts, setPreviousPosts] = useState([])
  const [userPendingPost, setPendingPostCount] = useState(8)
  const [userPreviousPost, setPreviousPostCount] = useState(8)
  const [isPendingLoad, setIsPendingLoad] = useState(false)
  const [isPreviousLoad, setIsPreviousLoad] = useState(false)
  const [totalPreviousPosts, setPreviousTotalPosts] = useState(0)
  const [totalPendingPosts, setPendingTotalPosts] = useState(0)

  async function getBarchartData() {
    const resData = await fetchData("api/posts/postStatistics", "GET", "", token)
 
    if (!resData.error) {
      setBarchartData(resData?.postCounts)
    } else {
      toast.error(resData?.error)
    }
  }

  async function getPendingPosts() {
    const resData = await fetchData("api/posts/getPending?count=8", "GET", "", token)
 
    if (!resData.error) {
      setPendingPosts(resData.posts)
      setPendingTotalPosts(resData.count)
    } else {
      toast.error(resData?.error)
    }
  }

  async function getPreviousPosts() {
    const resData = await fetchData("api/posts/getNotPending?count=8", "GET", "", token)

    if (!resData.error) {
      setPreviousPosts(resData.posts)
      setPreviousTotalPosts(resData.count)
    } else {
      toast.error(resData?.error)
    }
  }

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

  const viewMore = async (url) => {
    if (url === 'getPending') {
      setIsPendingLoad(true)
    } else {
      setIsPreviousLoad(true)
    }    

    const resData = await fetchData(
      `api/posts/${url}?count=8&start=${url === 'getPending' ? userPendingPost : userPreviousPost}`,
      "GET",
      "",
      token
    )

    if (resData?.posts) {
      if (url === 'getPending') {
        setPendingPosts((prev) => [...prev, ...resData.posts])
        setPendingPostCount((prev) => prev + 8)
        setIsPendingLoad(false)
      } else {
        setPreviousPosts((prev) => [...prev, ...resData.posts])
        setPreviousPostCount((prev) => prev + 8)
        setIsPreviousLoad(false)
      }
    }
  }

  useEffect(() => {
    getPendingPosts()
    getPreviousPosts()
    getBarchartData()
  }, [])

  return (
    <div className={styles.admin_dashboard}>
        <div className={styles.upper_content}>
            <div className={styles.functional_cards}>
                <Link to='/add-post'>
                    <img src="/images/admin_addpost.svg" alt="" />
                    <p>Create Post</p>
                </Link>
                <Link to='/registration'>
                    <img src="/images/admin_adduser.svg" alt="" />
                    <p>Add / Delete People</p>
                </Link>
            </div>
            <div className={styles.barchart}>
                <BarChart barchartData={barchartData} />
            </div>
        </div>
        <div className={styles.new_posts_section}>
            <h2>New Posts</h2>
            <div className={styles.new_posts}>
                {
                    pendingPosts?.map((item, index) => (
                        <AdminPosts key={index} index={index+1} post={item} setStatusActive={setStatusActive} setStatusReject={setStatusReject} />
                    ))
                }
            </div>
            <div className={styles.view_more}>
              {totalPendingPosts > pendingPosts.length && (
                <ViewMore isViewMoreLoad={isPendingLoad} onClick={() => viewMore('getPending')} />
              )}
            </div>
        </div>
        <div className={styles.previous_posts_section}>
            <h2>Previous Posts</h2>
            <div className={styles.previous_posts}>
                {
                    previousPosts.map((item, index) => (
                        <AdminPosts key={index} index={index+1} post={item} />
                    ))
                }
            </div>
            <div className={styles.view_more}>
              {totalPreviousPosts > previousPosts.length && (
                <ViewMore isViewMoreLoad={isPreviousLoad} onClick={() => viewMore('getNotPending')} />
              )}
            </div>
        </div>
    </div>
  )
}

export default AdminDashboard